"""Tercera tanda (19 dic): poses que faltaban. Arma los PNG finales en dibujos/personaje/ desde dibujos/png/v3/
(salida de preparar_foto.py → limpiar_dibujo.py normal y max → copete.py).

Uso: python3 armar_v3.py
Cada pieza se elige por los trazos cuyo centro cae dentro de un rectángulo de la hoja (x0, y0, x1, y1); antes se
borran zonas (mantel, orilla de la hoja, la cabeza de otro dibujo que se asoma).
"""
from pathlib import Path
import shutil
import numpy as np
import cv2
from PIL import Image

D = Path(__file__).resolve().parent / 'dibujos'
P, V3 = D / 'personaje', D / 'png' / 'v3'


def pieza(hoja, rect, erase=(), poly=None, borde=False, minarea=80, pad=20):
    a = np.array(Image.open(V3 / f'{hoja}.png').convert('RGBA'))
    H, W = a.shape[:2]
    for x0, y0, x1, y1 in erase:
        a[y0:y1, x0:x1, 3] = 0
    if poly is not None:   # borrar todo lo que quede dentro del polígono
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(poly, np.int32)], 1); a[m > 0, 3] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats((a[:, :, 3] > 40).astype(np.uint8), 8)
    keep = np.zeros((H, W), bool)
    x0, y0, x1, y1 = rect
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        cx, cy = cen[i]
        if ar < minarea or not (x0 <= cx < x1 and y0 <= cy < y1):
            continue
        if borde and (x <= 22 or y <= 22):   # orilla de arriba o de la izquierda de la hoja
            continue
        keep |= lab == i
    keep = cv2.dilate(keep.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0   # conserva el borde suave del trazo
    a[~keep, 3] = 0
    ys, xs = np.nonzero(a[:, :, 3] > 30)
    return Image.fromarray(a).crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(W, xs.max() + pad), min(H, ys.max() + pad)))


# la cara de enojado de la primera tanda se guarda en v1/ (la nueva es del mismo estilo que las demás)
if not (P / 'v1' / 'cara-enojado.png').exists():
    shutil.copy(P / 'cara-enojado.png', P / 'v1' / 'cara-enojado.png')

sal = {
    # busto con la cara dibujada, señalando a un lado (arriba: mantel; abajo: se asoma la cabeza de otro dibujo)
    '10-senalando': pieza('10-senalando-v3', (400, 392, 2229, 1500), erase=[(0, 0, 2229, 392), (1050, 1508, 1560, 1676)]),
    # cuerpo entero, dedo índice arriba
    '11-senalando-arriba': pieza('busto-14-orando-11-senalando-arriba', (1450, 100, 2217, 1661), borde=True),
    '14-orando': pieza('busto-14-orando-11-senalando-arriba', (700, 1100, 1450, 1661), borde=True),
    '21-busto-frente': pieza('busto-14-orando-11-senalando-arriba', (500, 100, 1100, 1100), borde=True),
    '15-brazos-cruzados': pieza('15-cruzados-caras-enojado-triste', (0, 0, 800, 1676)),
    'cara-enojado': pieza('15-cruzados-caras-enojado-triste', (990, 680, 1400, 1110), minarea=150),
    'cara-triste': pieza('15-cruzados-caras-enojado-triste', (1070, 1140, 1430, 1470), minarea=150),
    '16-festejando': pieza('16-festejando', (250, 250, 1675, 2229)),
    # cansado («huff»): abajo el mantel y la orilla de la hoja (inclinada), arriba el pantalón de otro dibujo
    '17-cansado': pieza('17-cansado', (300, 130, 2228, 1430), erase=[(0, 0, 2228, 130)],
                        poly=[(0, 1432), (2228, 1392), (2228, 1675), (0, 1675)]),
    '18-sentado': pieza('18-sentado-20-espaldas', (500, 0, 1300, 1563)),
    '20-de-espaldas': pieza('18-sentado-20-espaldas', (1450, 0, 2071, 1563)),
    'boca-cerrada': pieza('bocas', (850, 850, 1250, 1000), minarea=150),
    'boca-abierta': pieza('bocas', (1480, 780, 1860, 1080), minarea=150),
}
# 11: alrededor del dedo quedó el gris de lo borrado en el papel: fuera lo tenue en esa esquina
a = np.array(sal['11-senalando-arriba']); H, W = a.shape[:2]
z = a[:int(H * 0.36), int(W * 0.55):, 3]; z[z < 225] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats((z > 0).astype(np.uint8), 8)
for i in range(1, n):
    if st[i][4] < 400:
        z[lab == i] = 0
sal['11-senalando-arriba'] = Image.fromarray(a)
for k, im in sal.items():
    im.save(P / f'{k}.png')
    print(k, im.size)
