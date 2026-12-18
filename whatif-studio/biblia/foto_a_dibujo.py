"""Convierte una foto (de un banco de imágenes libre) al estilo del canal: relleno negro, línea blanca, sin fondo.

Uso: python3 foto_a_dibujo.py foto.jpg salida.png [opciones]
  --fondo oscuro|claro|alfa|ninguno   cómo se separa el objeto del fondo (default: oscuro)
        oscuro: el objeto es más claro que el fondo (piezas de museo sobre tela negra)
        claro:  el objeto es más oscuro que el fondo (objeto sobre papel o pared blanca)
        alfa:   la imagen ya trae transparencia (PNG/SVG)
        ninguno: se usa todo el recorte (texturas); con --circulo queda en un círculo
  --lineas bordes|tinta|valles   bordes: contornos de lo que hay dentro (Canny); tinta: lo oscuro se vuelve línea
                          blanca (escritura de un manuscrito, líneas de una ilustración); valles: solo las sombras
                          angostas entre piezas (escamas de armadura, piedras), sin el ruido de la textura. Default: bordes
  --valle N               ancho máximo de esas sombras, en píxeles (default 15; con --lineas valles)
  --sens F                umbral de las sombras × F (default 1; 0.6–0.8 = más líneas)
  --recorte x0,y0,x1,y1   recorte en fracciones (0–1) antes de todo
  --ancho N               ancho final en píxeles (default 900)
  --circulo               recorta en círculo (para insertos)
  --grosor N              grosor del contorno exterior (default 7)
  --minimo N              trazos de adentro más chicos que N píxeles se quitan (default 12)
  --suave N               pasadas de suavizado antes de buscar bordes (texturas con brillos: 4–6)
El contorno exterior se dibuja blanco y grueso; las líneas de adentro, más delgadas, para que se lea como dibujo.
"""
import argparse
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--fondo', default='oscuro'); ap.add_argument('--lineas', default='bordes')
ap.add_argument('--recorte', default=None); ap.add_argument('--ancho', type=int, default=900)
ap.add_argument('--circulo', action='store_true'); ap.add_argument('--grosor', type=int, default=7)
ap.add_argument('--minimo', type=int, default=12); ap.add_argument('--suave', type=int, default=1)
ap.add_argument('--valle', type=int, default=15); ap.add_argument('--sens', type=float, default=1.0)
a = ap.parse_args()

img = cv2.imread(a.src, cv2.IMREAD_UNCHANGED)
if img.ndim == 2:
    img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGRA)
elif img.shape[2] == 3:
    img = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
if a.recorte:
    x0, y0, x1, y1 = [float(v) for v in a.recorte.split(',')]
    H, W = img.shape[:2]
    img = img[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]
k = a.ancho / img.shape[1]
img = cv2.resize(img, (a.ancho, round(img.shape[0] * k)), interpolation=cv2.INTER_AREA)
H, W = img.shape[:2]
alpha0 = img[:, :, 3]
g = cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY)
if a.fondo == 'alfa':
    g = np.where(alpha0 > 0, g, 255).astype(np.uint8)

# 1) Silueta del objeto
if a.fondo in ('oscuro', 'claro'):
    b = cv2.GaussianBlur(g, (0, 0), 3)
    t, m = cv2.threshold(b, 0, 255, (cv2.THRESH_BINARY if a.fondo == 'oscuro' else cv2.THRESH_BINARY_INV) + cv2.THRESH_OTSU)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    # la pieza más grande que toca a lo más una orilla (el fondo suele tocar varias)
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8), 8)
    best, area = 0, 0
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        edges = (x <= 1) + (y <= 1) + (x + w >= W - 1) + (y + h >= H - 1)   # cuántas orillas toca
        if edges <= 1 and ar > area:
            best, area = i, ar
    mask = lab == best
elif a.fondo == 'alfa':
    mask = alpha0 > 20
else:
    mask = np.ones((H, W), bool)
# rellenar huecos (ojos de la honda, agujeros del pergamino): todo lo que el fondo no alcanza desde la orilla
mm = mask.astype(np.uint8) * 255
ff = mm.copy(); fl = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(ff, fl, (0, 0), 255) if not mm[0, 0] else None
holes = (ff == 0)
solid = mask | holes if a.fondo != 'ninguno' else mask
if a.circulo:
    yy, xx = np.ogrid[:H, :W]
    r = min(H, W) / 2 - a.grosor
    solid = solid & (((xx - W / 2) ** 2 + (yy - H / 2) ** 2) <= r * r)

# 2) Líneas de adentro
if a.lineas == 'tinta':
    loc = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 25, 12)
    inner = (loc > 0) & solid
elif a.lineas == 'valles':
    # sombras angostas entre piezas (escamas, ladrillos): «black-hat» = lo que es más oscuro que su vecindario
    b = cv2.GaussianBlur(g, (0, 0), 2)
    bh = cv2.morphologyEx(b, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (a.valle, a.valle)))
    t, _ = cv2.threshold(bh, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    m = ((bh > t * a.sens) * 255).astype(np.uint8)   # sens < 1 = más líneas
    inner = cv2.erode(m, np.ones((2, 2), np.uint8)) > 0
    inner &= solid
else:
    b = g
    for _ in range(a.suave):
        b = cv2.bilateralFilter(b, 9, 40, 9)
    v = np.median(b[solid]) if solid.any() else 128
    e = cv2.Canny(b, int(max(10, 0.5 * v)), int(min(255, 1.2 * v)))
    inner = cv2.dilate(e, np.ones((2, 2), np.uint8)) > 0
    inner &= solid
# quitar puntitos sueltos
n, lab, st, _ = cv2.connectedComponentsWithStats(inner.astype(np.uint8), 8)
keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= a.minimo
inner = keep[lab]

# 3) Contorno exterior grueso
sm = solid.astype(np.uint8)
er = cv2.erode(sm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * a.grosor + 1,) * 2))
outline = (sm > 0) & (er == 0)

lines = outline | inner
lines = cv2.GaussianBlur(lines.astype(np.float32), (3, 3), 0)
out = np.zeros((H, W, 4), np.uint8)
out[:, :, :3] = np.where(lines[..., None] > 0.05, 245, 11).astype(np.uint8)   # blanco o negro del fondo
out[:, :, 3] = np.where(solid, 255, np.clip(lines * 255, 0, 255)).astype(np.uint8)
ys, xs = np.nonzero(out[:, :, 3] > 10)
out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
cv2.imwrite(a.out, out)
prev = out[:, :, :3].astype(np.float32) * (out[:, :, 3:] / 255) + np.array([40, 40, 40]) * (1 - out[:, :, 3:] / 255)
cv2.imwrite(a.out.replace('.png', '-prev.jpg'), prev.astype(np.uint8))
print(a.out, out.shape[1], 'x', out.shape[0])
