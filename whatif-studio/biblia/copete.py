"""Une dos limpiezas de la misma foto (hechas con SIN_RECORTE=1): la normal para el cuerpo y la «max» para el copete.
Del resultado «max» solo se toma lo que está en la parte de arriba de cada figura (cabeza) y cerca del dibujo normal,
así el rayado del pompadour se conserva sin traer manchas del resto de la hoja.

Uso: python3 -I copete.py normal.png max.png salida.png [fraccion_arriba=0.33] [cerca=181]
"""
import sys
import cv2
import numpy as np

a = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)
b = cv2.imread(sys.argv[2], cv2.IMREAD_UNCHANGED)
frac = float(sys.argv[4]) if len(sys.argv) > 4 else 0.33
near_px = int(sys.argv[5]) if len(sys.argv) > 5 else 181   # qué tan lejos del dibujo normal se toma el copete
A, B = a[..., 3].copy(), b[..., 3].copy()
# quitar orillas de la hoja (tiras largas y delgadas) en las dos limpiezas
for M in (A, B):
    nn, ll, ss, _ = cv2.connectedComponentsWithStats((M > 20).astype(np.uint8), 8)
    for j in range(1, nn):
        x, y, w, h, ar = ss[j]
        if (w > M.shape[1] * 0.35 and h < M.shape[0] * 0.12) or (h > M.shape[0] * 0.35 and w < M.shape[1] * 0.06 and ar < w * h * 0.5 and (x < 40 or x + w > M.shape[1] - 40)):
            M[ll == j] = 0
m = (A > 60).astype(np.uint8)
# cada figura grande por separado (en una hoja puede haber dos personajes)
n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((9, 9), np.uint8)), 8)
head = np.zeros(A.shape, bool)
for i in range(1, n):
    x, y, w, h, ar = st[i]
    if h < A.shape[0] * 0.25:
        continue
    head[max(0, y - int(h * 0.25)):y + int(h * frac), max(0, x - 20):x + w + 20] = True   # también arriba: el copete puede ir suelto
near = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (near_px, near_px))).astype(bool)   # cubre todo el interior del copete
take = (head & near).astype(np.float32)
wgt = cv2.GaussianBlur(take, (0, 0), 14)          # borde suave: sin cortes rectos donde termina la zona del copete
out = np.maximum(A.astype(np.float32), B.astype(np.float32) * wgt).astype(np.uint8)
ys, xs = np.nonzero(out > 20)
p = 20
y0, y1, x0, x1 = max(0, ys.min() - p), ys.max() + p, max(0, xs.min() - p), xs.max() + p
o = out[y0:y1, x0:x1]
cv2.imwrite(sys.argv[3], np.dstack([np.full_like(o, 245)] * 3 + [o]))
cv2.imwrite(sys.argv[3].replace('.png', '-prev.jpg'), (o.astype(np.float32) / 255 * 245).astype(np.uint8))
