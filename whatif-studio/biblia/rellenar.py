"""Siluetas con relleno: los dibujos del dueño son solo líneas blancas (por dentro transparentes), así que en el video
se ve el fondo a través del personaje (el mar le cruzaba la cara en el piloto de Jonás). Este script rellena por dentro
cada dibujo con el negro del fondo y deja las líneas tal cual.

Uso: python3 biblia/rellenar.py   → escribe dibujos/personaje/relleno/<nombre>.png
Cómo:
1. Máscara de tinta (alfa > 40) y un «cierre» morfológico (engordar y adelgazar) para tapar huecos chicos del trazo.
2. Tapas abajo: las piernas llegan al borde inferior abiertas; se une cada par de líneas (orilla externa e interna de
   cada pierna) con una raya invisible para que la pierna quede cerrada.
3. Relleno por inundación desde el borde: lo que no alcanza el agua es «adentro» → se pinta de negro opaco.
También pone la cara a las poses que venían sin cara (11, 15, 18 y 21; ver CARAS), con halo negro.
"""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

D = Path(__file__).resolve().parent / 'dibujos' / 'personaje'
OUT = D / 'relleno'
OUT.mkdir(exist_ok=True)
BG = (11, 11, 13)

POSES = ['01-neutral', '03-manos-en-la-cabeza', '04-asustado', '06-llorando-perfil', '07-preocupado-perfil',
         '08-confundido-busto', '10-senalando', '11-senalando-arriba', '12-explicando', '13-leyendo', '14-orando',
         '15-brazos-cruzados', '15-busto-otro-angulo', '15-busto-otro-angulo-sorpresa', '16-festejando', '17-cansado',
         '18-sentado', '20-de-espaldas', '21-busto-frente',
         # cuarta tanda (24 dic)
         '02-de-pie', '03-de-pie-sorpresa', '05-de-pie-triste', '06-de-pie-llorando', '09-pensando', '23-corriendo-a',
         '24-corriendo-b', '25-contando-dedos', 'jesus-ensenando-sentado', 'jesus-brazos-abiertos', 'jesus-partiendo-pan',
         'jesus-mano']


def paste(body, face, cx, cy, w, r=5, clear=None):
    """Igual que en armar_caras.py: cara escalada a ancho w, centrada en (cx, cy), con halo negro de r px."""
    h = round(w * face.height / face.width)
    f = face.resize((w, h), Image.LANCZOS)
    out = np.array(body)
    x0, y0 = cx - w // 2, cy - h // 2
    fa = (np.array(f)[:, :, 3] > 60).astype(np.uint8)
    hm = cv2.dilate(fa, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0
    m = np.zeros(out.shape[:2], bool)
    ys, xs = np.nonzero(hm)
    ok = (ys + y0 >= 0) & (ys + y0 < out.shape[0]) & (xs + x0 >= 0) & (xs + x0 < out.shape[1])
    m[ys[ok] + y0, xs[ok] + x0] = True
    if clear:
        yy, xx = np.ogrid[:out.shape[0], :out.shape[1]]
        m |= ((xx - cx) / clear[0]) ** 2 + ((yy - cy) / clear[1]) ** 2 <= 1
    out[:, :, 3] = np.where(m, 0, out[:, :, 3])
    res = Image.fromarray(out)
    res.alpha_composite(f, (x0, y0))
    return res


# Poses que el dueño dibujó sin cara: (cara, centro x, centro y, ancho, elipse que se limpia). El cuerpo original se
# guarda una vez en sin-cara/ y de ahí se parte siempre (se puede volver a correr sin encimar caras).
CARAS = {
    '03-manos-en-la-cabeza': ('cara-miedo', 526, 300, 180, None),     # hueco ≈ x 406–646, y 215–385
    '11-senalando-arriba': ('cara-feliz', 240, 238, 150, (70, 42)),    # hueco bajo el copete ≈ x 150–330, y 185–300
    '15-brazos-cruzados': ('cara-enojado', 392, 392, 190, None),       # hueco ≈ x 268–515, y 284–482 (para el enojo)
    '18-sentado': ('cara-triste', 277, 285, 122, None),                # hueco ≈ x 199–355, y 198–354
    '21-busto-frente': ('cara-feliz', 280, 318, 160, None),            # hueco ≈ x 181–379, y 209–423
    # 02 de pie (cuarta tanda): la cara dibujada se borra en armar_v4.py (venía sombreada); hueco ≈ x 215–405, y 200–336
    '02-de-pie': ('cara-feliz', 310, 270, 170, None),
    '03-de-pie-sorpresa': ('cara-o', 310, 270, 130, None),
    '05-de-pie-triste': ('cara-triste-2', 310, 268, 165, None),
    '06-de-pie-llorando': ('cara-llorando-2', 310, 270, 145, None),
}


def poner_caras():
    for name, (face, cx, cy, w, clear) in CARAS.items():
        sin = D / 'sin-cara' / f'{name}.png'
        if not sin.exists():
            Image.open(D / f'{name}.png').save(sin)
        body = Image.open(sin).convert('RGBA')
        cara = Image.open(D / f'{face}.png').convert('RGBA')
        paste(body, cara, cx, cy, w=w, r=5, clear=clear).save(D / f'{name}.png')


# Tapas abajo por dibujo: pares de líneas (índices, de izquierda a derecha) que tocan la franja inferior; -1 = la última.
# Cada par se une bajando cada línea hasta el borde y cruzando por abajo (raya invisible, solo para el relleno).
# Revisado a ojo (contacto en el scratchpad): piernas con línea compartida al centro → (0, -1); piernas abiertas → dos pares.
CAPS = {
    '06-llorando-perfil': (0.1, [(0, 1)]),
    '07-preocupado-perfil': (0.1, [(0, -1)]),
    '08-confundido-busto': 'busto',
    '10-senalando': (0.1, [(0, -1)]),
    '11-senalando-arriba': (0.1, [(0, -1)]),
    '12-explicando': (0.1, [(0, 1)]),
    '13-leyendo': (0.1, [(0, 1)]),
    '15-brazos-cruzados': (0.1, [(0, -1)]),
    '15-busto-otro-angulo': (0.1, [(0, -1)]),
    '15-busto-otro-angulo-sorpresa': (0.1, [(0, -1)]),
    '16-festejando': (0.1, [(0, 1), (2, 3)]),
    '20-de-espaldas': (0.1, [(0, -1)]),
    '21-busto-frente': 'busto',
    '09-pensando': 'casco',
    '25-contando-dedos': 'casco',
    'jesus-partiendo-pan': 'casco',
}
# Rayas invisibles que cierran huecos grandes del trazo (solo para el relleno), en px de la pieza (cuarta tanda).
PARCHES = {
    'jesus-brazos-abiertos': [((705, 430), (723, 612)), ((848, 1190), (812, 1222))],   # axila derecha → túnica; pie
    'jesus-mano': [((45, 458), (28, 537)), ((258, 497), (262, 538))],                   # boca de la manga
}
# Huecos más grandes en el trazo (líneas suaves a lápiz): radio del cierre en px para esas poses.
RADIO = {'jesus-brazos-abiertos': 70, 'jesus-ensenando-sentado': 45, 'jesus-mano': 40, '24-corriendo-b': 45,
         '09-pensando': 50, '25-contando-dedos': 55, 'jesus-partiendo-pan': 45, '23-corriendo-a': 30}


def busto(ink):
    """Bustos (el torso sale por abajo y por los lados de la hoja): todo lo que queda debajo de la línea más alta de
    cada columna es cuerpo. Solo cuentan los trazos grandes (los «??» sueltos no)."""
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink, 8)
    big = st[1:, cv2.CC_STAT_AREA].max()
    body = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= big * 0.05])
    has = body.any(axis=0)
    top = np.where(has, body.argmax(axis=0), ink.shape[0])
    yy = np.arange(ink.shape[0])[:, None]
    return (yy >= top[None, :]).astype(np.uint8)


def tapas(ink, name):
    caps = np.zeros_like(ink)
    if name not in CAPS:
        return caps
    if CAPS[name] == 'busto':
        return busto(ink)
    if CAPS[name] == 'casco':   # la envolvente se aplica en rellenar()
        return caps
    frac, pairs = CAPS[name]
    h, w = ink.shape
    cols = ink[int(h * (1 - frac)):].any(axis=0)
    runs, x = [], 0
    while x < w:
        if cols[x]:
            x0 = x
            while x < w and cols[x]:
                x += 1
            runs.append((x0, x - 1))
        x += 1
    pts = []
    for x0, x1 in runs:
        sub = ink[:, x0:x1 + 1]
        ys = np.nonzero(sub.any(axis=1))[0]
        y = int(ys.max())
        xs = np.nonzero(sub[y])[0]
        pts.append((x0 + int(xs.mean()), y))
    th = max(6, w // 120)
    for i, j in pairs:
        (xa, ya), (xb, yb) = pts[i], pts[j]
        cv2.polylines(caps, [np.array([(xa, ya), (xa, h - 1), (xb, h - 1), (xb, yb)], np.int32)], False, 1, th)
    return caps


def rellenar(name):
    im = Image.open(D / f'{name}.png').convert('RGBA')
    a = np.array(im)
    ink = (a[:, :, 3] > 40).astype(np.uint8)
    h, w = ink.shape
    r = RADIO.get(name, max(7, round(max(h, w) / 75)))   # ≈ 15–28 px en estos dibujos
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    closed = cv2.morphologyEx(np.pad(ink, r * 2), cv2.MORPH_CLOSE, k)[r * 2:-r * 2, r * 2:-r * 2]
    closed |= tapas(ink, name)
    for p0, p1 in PARCHES.get(name, []):
        cv2.line(closed, p0, p1, 1, 12)
    if CAPS.get(name) == 'casco':   # bustos de boceto (trazo con muchos huecos): todo lo que cubre la envolvente
        hull = cv2.convexHull(np.argwhere(ink > 0)[:, ::-1].astype(np.int32))   # convexa de la tinta
        cv2.fillPoly(closed, [hull], 1)
    ff = np.pad(closed, 1) * 255
    mask = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 128)
    inside = (ff[1:-1, 1:-1] == 0) | (closed > 0)
    # el relleno se encoge 2 px para que no asome fuera de la línea
    inside = cv2.erode(inside.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    out = a.copy()
    fillm = inside & (a[:, :, 3] < 250)
    # línea encima del negro: se mezcla el blanco de la línea (según su alfa) sobre el negro
    al = a[:, :, 3:4].astype(np.float32) / 255
    mixed = (a[:, :, :3].astype(np.float32) * al + np.array(BG, np.float32) * (1 - al)).astype(np.uint8)
    out[:, :, :3] = np.where(fillm[:, :, None], mixed, a[:, :, :3])
    out[:, :, 3] = np.where(fillm, 255, a[:, :, 3])
    Image.fromarray(out).save(OUT / f'{name}.png')
    return inside.mean()


if __name__ == '__main__':
    poner_caras()
    for n in POSES:
        if (D / f'{n}.png').exists():
            print(f'{n}: {rellenar(n) * 100:.0f} % relleno')
