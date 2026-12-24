"""Cuarta tanda (24 dic): de pie con caras sueltas, corriendo, Jesús (4 poses), pensando y contando con los dedos.
Arma los PNG finales en dibujos/personaje/ desde dibujos/png/v4/.

Limpieza de cada hoja (como en la tercera tanda): preparar_foto.py → limpiar_dibujo.py normal y max con SIN_RECORTE=1
→ copete.py. Umbral 150 en las hojas del personaje de pie y de corriendo; 180 en las de Jesús y pensando/contando
(líneas más suaves: con 150 la túnica de los brazos abiertos salía cortada). En la hoja de Jesús se usa solo la limpieza
normal (sin copete.py): el pelo y la barba rellenos a lápiz salían como manchas blancas sólidas con el método «max».

Uso: python3 armar_v4.py
"""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

D = Path(__file__).resolve().parent / 'dibujos'
P, V4 = D / 'personaje', D / 'png' / 'v4'


def pieza(hoja, rect, erase=(), polys=(), minarea=80, pad=20):
    """Los trazos cuyo centro cae dentro de rect (x0, y0, x1, y1); antes se borran rectángulos y polígonos."""
    a = np.array(Image.open(V4 / f'{hoja}.png').convert('RGBA'))
    H, W = a.shape[:2]
    for x0, y0, x1, y1 in erase:
        a[y0:y1, x0:x1, 3] = 0
    for poly in polys:
        m = np.zeros((H, W), np.uint8)
        cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
        a[m > 0, 3] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats((a[:, :, 3] > 40).astype(np.uint8), 8)
    keep = np.zeros((H, W), bool)
    x0, y0, x1, y1 = rect
    for i in range(1, n):
        cx, cy = cen[i]
        if st[i][4] >= minarea and x0 <= cx < x1 and y0 <= cy < y1:
            keep |= lab == i
    keep = cv2.dilate(keep.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0   # conserva el borde suave del trazo
    a[~keep, 3] = 0
    ys, xs = np.nonzero(a[:, :, 3] > 30)
    return Image.fromarray(a).crop((max(0, xs.min() - pad), max(0, ys.min() - pad),
                                    min(W, xs.max() + pad), min(H, ys.max() + pad)))


# La orilla del cuaderno (raya inclinada) cruza la mano derecha de los brazos abiertos: se borra arriba y abajo de la mano.
ORILLA = [[(2110, 30), (2160, 30), (2172, 275), (2122, 275)], [(2135, 410), (2185, 410), (2235, 830), (2185, 830)]]

sal = {
    # hoja 1: cuerpo entero de frente (con su cara sonriente) y tres caras sueltas para cambiarle la expresión
    '02-de-pie': pieza('02-de-pie-caras', (470, 290, 1130, 2129)),
    'cara-llorando-ojos': pieza('02-de-pie-caras', (180, 340, 540, 600), minarea=40),
    'cara-triste-2': pieza('02-de-pie-caras', (1140, 460, 1380, 650), minarea=20),
    'cara-o': pieza('02-de-pie-caras', (1130, 1390, 1540, 1830), minarea=40),
    'boca-o': pieza('02-de-pie-caras', (1200, 1650, 1460, 1830), minarea=40),
    # hoja 2: corriendo, dos cuadros
    '23-corriendo-a': pieza('23-24-corriendo', (430, 290, 1120, 1610)),
    '24-corriendo-b': pieza('23-24-corriendo', (1410, 350, 2020, 1450)),
    # hoja 3 (Jesús)
    'jesus-ensenando-sentado': pieza('jesus-sentado-brazos-pan', (630, 280, 1140, 970)),
    'jesus-brazos-abiertos': pieza('jesus-sentado-brazos-pan', (1070, 50, 2250, 1330), erase=[(1550, 1500, 1850, 1560)],
                                   polys=ORILLA),
    # la orilla de la hoja (raya en L a la izquierda y arriba) tiene su centro dentro del rectángulo: se borra antes
    'jesus-partiendo-pan': pieza('jesus-sentado-brazos-pan', (260, 880, 1090, 1560),
                                 erase=[(0, 0, 178, 1618), (0, 0, 2298, 240), (178, 1495, 345, 1618)]),
    # hoja 4
    'jesus-mano': pieza('jesus-mano-09-pensando-contando', (580, 80, 1120, 720)),
    '09-pensando': pieza('jesus-mano-09-pensando-contando', (320, 830, 1040, 1676)),
    '25-contando-dedos': pieza('jesus-mano-09-pensando-contando', (1290, 190, 2090, 1090)),
}


def sin_cara(im, cx=310, cy=268, rx=95, ry=68):
    """02 de pie: la cara venía sombreada a lápiz (en blanco sobre negro salía manchada). Se borra el interior de la
    cara y rellenar.py le pone las caras que el dueño dibujó aparte (CARAS: feliz, triste, llorando, sorpresa)."""
    a = np.array(im)
    yy, xx = np.ogrid[:a.shape[0], :a.shape[1]]
    a[((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1, 3] = 0
    return Image.fromarray(a)


def apilar(arriba, abajo, w_abajo, sep=10):
    """Cara nueva = ojos (arriba) + boca (abajo, escalada a w_abajo y centrada)."""
    b = abajo.resize((w_abajo, round(abajo.height * w_abajo / abajo.width)), Image.LANCZOS)
    out = Image.new('RGBA', (arriba.width, arriba.height + sep + b.height), (0, 0, 0, 0))
    out.alpha_composite(arriba, (0, 0))
    out.alpha_composite(b, ((arriba.width - b.width) // 2, arriba.height + sep))
    return out


if __name__ == '__main__':
    for k, im in sal.items():
        im.save(P / f'{k}.png')
        print(k, im.size)
    # llorando de frente: los ojos con lágrimas de esta tanda + la boca en «o» (llanto a gritos)
    apilar(sal['cara-llorando-ojos'], sal['boca-o'], 110).save(P / 'cara-llorando-2.png')
    base = sin_cara(sal['02-de-pie'])
    (P / 'sin-cara').mkdir(exist_ok=True)
    for k in ('02-de-pie', '03-de-pie-sorpresa', '05-de-pie-triste', '06-de-pie-llorando'):
        base.save(P / 'sin-cara' / f'{k}.png')   # rellenar.py parte de aquí y le pone su cara
        base.save(P / f'{k}.png')
