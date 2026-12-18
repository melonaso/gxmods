"""Limpia la foto de un dibujo a lápiz: tinta BLANCA sobre transparente (para fondo negro).

Uso: python3 limpiar_dibujo.py foto.jpg salida.png [giro] [umbral] [hueco] [fondo]
  Completa contornos (sigue el trazo y cierra huecos de hasta [hueco] px, 9 por defecto) excepto en zonas densas
  como cabello y ojos, que se dejan tal cual.
  giro: grados en sentido antihorario (90 = la cabeza estaba a la derecha; -90 = estaba a la izquierda).
  umbral: qué tan oscura debe ser una línea para quedarse (0–255, menor = solo las más marcadas; por defecto 150).
  fondo: «max» cuando el copete es muy grande en la foto (de cerca): el papel se calcula con el punto más claro de
  alrededor y así el rayado oscuro no se confunde con sombra (con el método normal el copete sale casi vacío).
Quita las líneas claras de boceto y las manchas sueltas; guarda también salida-prev.jpg sobre negro.
"""
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
rot = int(sys.argv[3]) if len(sys.argv) > 3 else 0
thr = int(sys.argv[4]) if len(sys.argv) > 4 else 150

g = cv2.imread(src, cv2.IMREAD_GRAYSCALE).astype(np.float32)
if rot % 360:
    k = (rot // 90) % 4  # np.rot90 gira en sentido antihorario
    g = np.ascontiguousarray(np.rot90(g, k))
# 1) Aplanar la luz: dividir entre el fondo (el papel con sus sombras) estimado con un desenfoque grande.
if len(sys.argv) > 6 and sys.argv[6] == 'max':
    bg = cv2.GaussianBlur(cv2.dilate(g, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), (0, 0), 25)
else:
    bg = cv2.GaussianBlur(g, (0, 0), 35)
n = np.clip(g / np.maximum(bg, 1) * 255, 0, 255)
# 2) Oscuridad de cada punto (0 = papel, 255 = tinta).
d = 255 - n
d = np.clip((d - 10) * 255 / max(1, 255 - thr - 10), 0, 255)
# 3) Quedarse solo con trazos fuertes: máscara dura + quitar manchas chicas.
hard = (d > 128).astype(np.uint8)
num, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
minarea = max(40, int(hard.size * 0.00004))
keep = np.zeros(num, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= minarea
# Quitar lo que toca el borde de la foto (orillas de la hoja, mesa, sombras).
H, W = hard.shape
x, y, w, h = st[:, 0], st[:, 1], st[:, 2], st[:, 3]
edge = (x <= 2) | (y <= 2) | (x + w >= W - 2) | (y + h >= H - 2)
# y manchas enormes y rellenas (sombras): más de 45 % de su caja llena y más de 4 % de la foto
fill = st[:, cv2.CC_STAT_AREA] / np.maximum(w * h, 1)
blob = (fill > 0.45) & (st[:, cv2.CC_STAT_AREA] > hard.size * 0.04)
keep &= ~edge & ~blob
mask = keep[lab].astype(np.uint8)
orig = mask.copy()
# Zonas con mucho trazo junto (cabello rizado, ojos, rayado): ahí NO se completa nada, se deja tal cual el original.
dens = cv2.blur(orig.astype(np.float32), (25, 25))
protect = cv2.dilate((dens > 0.28).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
# 3b) Completar contornos: (a) seguir un trazo fuerte por donde continúa más claro (hasta ~20 px), sin traer
#     líneas de boceto sueltas; (b) cerrar huecos chicos entre trazos (hasta ~9 px).
weak = (d > 55).astype(np.uint8)
k3 = np.ones((3, 3), np.uint8)
for _ in range(20):
    mask = cv2.dilate(mask, k3) & weak | mask
gap = int(sys.argv[5]) if len(sys.argv) > 5 else 9
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (gap, gap)))
mask = np.where(protect, orig, mask).astype(bool)
# 3c) Rayado denso (el copete/pompadour, sombreado): se conserva COMPLETO, también lo claro, tal como está en la hoja.
#     Se reconoce porque en un cuadro de ~45 px hay mucho trazo (aunque sea claro) y además toca el dibujo.
wk = (d > 30).astype(np.uint8)
wd = cv2.blur(wk.astype(np.float32), (45, 45))
scrib = (wd > 0.30).astype(np.uint8)
n2, l2, s2, _ = cv2.connectedComponentsWithStats(scrib, 8)
ok = np.zeros(n2, bool)
for i in range(1, n2):
    x2, y2, w2, h2, ar = s2[i]
    touches_edge = x2 <= 2 or y2 <= 2 or x2 + w2 >= W - 2 or y2 + h2 >= H - 2
    ok[i] = (not touches_edge) and ar < hard.size * 0.06 and mask[l2 == i].any()
zone = cv2.dilate(ok[l2].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))).astype(bool)
# dentro del copete, umbral local: toma cada vuelta de lápiz aunque sea tenue (más oscura que el papel de alrededor)
loc = cv2.adaptiveThreshold(np.clip(n, 0, 255).astype(np.uint8), 1, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 31, 7)
loc = cv2.morphologyEx(loc, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
hair = zone & ((loc > 0) | (wk > 0))
mask = mask | hair
# 4) Borde suave alrededor del trazo; lo completado se pinta con fuerza para que no quede gris.
grow = cv2.dilate(mask.astype(np.uint8), k3).astype(bool)
alpha = np.where(grow, np.clip(np.maximum(d * 1.4, mask * 225.0), 0, 255), 0).astype(np.uint8)
alpha = np.where(hair, np.clip(np.maximum(d * 2.5, 200), 0, 255), alpha).astype(np.uint8)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
ys, xs = np.nonzero(alpha > 20)
pad = 20
y0, y1 = max(0, ys.min() - pad), min(alpha.shape[0], ys.max() + pad)
x0, x1 = max(0, xs.min() - pad), min(alpha.shape[1], xs.max() + pad)
import os
if os.environ.get('SIN_RECORTE'):   # para combinar dos limpiezas de la misma foto (copete.py)
    y0, y1, x0, x1 = 0, alpha.shape[0], 0, alpha.shape[1]
a = alpha[y0:y1, x0:x1]
rgba = np.dstack([np.full_like(a, 245)] * 3 + [a])
cv2.imwrite(out, rgba)
prev = (a.astype(np.float32) / 255 * 245).astype(np.uint8)
cv2.imwrite(out.replace('.png', '-prev.jpg'), prev)
