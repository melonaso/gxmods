"""Pone las caras (y la cabeza que falta) a los dibujos del personaje.

Uso: python3 armar_caras.py   (desde cualquier carpeta)
Toma los cuerpos sin cara de dibujos/personaje/sin-cara/ y escribe los completos en dibujos/personaje/ con el mismo
nombre. Cada cara se escala al hueco de la cabeza y lleva un borde negro delgado (halo) para que no se encime con las
líneas que haya debajo.
- 03 manos en la cabeza → cara-sorpresa (la de frente, la del meme).
- 08 confundido → la cara que el dueño dibujó suelta a la izquierda del busto en la misma hoja (ceja arriba, ojo «^»).
- 12 explicando → cara-feliz (la completa de la foto caras-c).
- 13 leyendo → cuerpo redibujado por el dueño (sus líneas son los lados de la cabeza) + copete del 12 + cara feliz.
- 15 busto de otro ángulo → cara-sorpresa-otro-angulo exagerada (sale de la cabeza), un poco a la derecha.
- 04 asustado → la cara que el dueño le dibujó (cara-asustado, de fotos/04-asustado-cara.jpg).
"""
from pathlib import Path
import shutil
import numpy as np
import cv2
from PIL import Image

D = Path(__file__).resolve().parent / 'dibujos'
HAIR_Y, FACE13_W, FACE13_DX, FACE13_DY = 150, 250, 5, 105   # copete y cara del 13
CX04, CY04, W04 = 240, 418, 172     # cara del 04 (centro y ancho)
P, SIN = D / 'personaje', D / 'personaje' / 'sin-cara'
SIN.mkdir(exist_ok=True)


def base(name):
    """Cuerpo sin cara: se guarda una sola vez en sin-cara/ y de ahí se parte siempre."""
    src = SIN / name
    if not src.exists():
        shutil.copy(P / name, src)
    return Image.open(src).convert('RGBA')


def halo_mask(face, r, fill=False):
    a = (np.array(face)[:, :, 3] > 60).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m = cv2.dilate(a, k)
    if fill:   # también lo de adentro de ojos y boca (ahí no debe pasar ninguna línea del cuerpo)
        ff = np.pad(m, 1) * 255; fl = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8)
        cv2.floodFill(ff, fl, (0, 0), 128)
        m = m | (ff[1:-1, 1:-1] == 0)
    return m > 0


def paste(body, face, cx, cy, w=None, h=None, r=8, clear=None, fill=False):
    """Pega la cara centrada en (cx, cy) con ancho w (o alto h). clear=(rx, ry): además borra una elipse del cuerpo."""
    if w is None:
        w = round(h * face.width / face.height)
    h = round(w * face.height / face.width)
    f = face.resize((w, h), Image.LANCZOS)
    out = np.array(body)
    x0, y0 = cx - w // 2, cy - h // 2
    m = np.zeros(out.shape[:2], bool)
    hm = halo_mask(f, r, fill)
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


def crop_ink(im, pad=6):
    a = np.array(im)[:, :, 3]
    ys, xs = np.nonzero(a > 30)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), xs.max() + pad, ys.max() + pad))


def piece(sheet, box, drop=None):
    """Recorta una cara de una hoja limpia; drop(x, y, w, h) → True descarta ese trazo (rayas de la hoja)."""
    im = sheet.crop(box)
    a = np.array(im)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a[:, :, 3] > 40).astype(np.uint8), 8)
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < 60 or (drop and drop(x, y, w, h)):
            a[:, :, 3][lab == i] = 0
    return crop_ink(Image.fromarray(a))


cara_sorpresa = Image.open(P / 'cara-sorpresa.png').convert('RGBA')
hojac = Image.open(D / 'png' / 'caras-c.png').convert('RGBA')
# Corrección del dueño (18 dic): la volvió a dibujar suelta, sin líneas alrededor → fotos/cara-feliz.jpg.
cara_feliz = crop_ink(Image.open(D / 'png' / 'cara-feliz-nueva.png').convert('RGBA'))
cara_feliz.save(P / 'cara-feliz.png')
# Otra cara de la misma foto (cejas caídas, boca abierta hacia abajo): miedo / preocupación (dicho por el dueño).
piece(hojac, (560, 880, 1040, 1410)).save(P / 'cara-miedo.png')
# Cara de confundido: está en la hoja limpia del 08, a la izquierda del busto.
hoja08 = Image.open(D / 'png' / '08-confundido.png').convert('RGBA')
# (sin la raya suelta de la orilla izquierda: no es parte de la cara, dijo el dueño)
cara_conf = piece(hoja08, (0, 560, 520, 1000), drop=lambda x, y, w, h: x < 40 and h < 40)
cara_conf.save(P / 'cara-confundido.png')

# 03: hueco de la cara ≈ x 410–620, y 210–410 → centro (515, 315)
b03 = base('03-manos-en-la-cabeza.png')
paste(b03, cara_sorpresa, 515, 318, h=235, r=7).save(P / '03-manos-en-la-cabeza.png')

# 08: hueco ≈ x 350–700, y 330–660 (cabeza un poco girada) → centro (525, 490)
b08 = base('08-confundido-busto.png')
paste(b08, cara_conf, 492, 490, w=370, r=7).save(P / '08-confundido-busto.png')

# 12: hueco ≈ x 265–405, y 110–270 → centro (335, 195)
b12 = base('12-explicando.png')
c12 = paste(b12, cara_feliz, 336, 200, w=128, r=6)
c12.save(P / '12-explicando.png')

# 13: el dueño redibujó el cuerpo con cuello (fotos/13-leyendo-cuello.jpg → png/13-leyendo-cuello.png, umbral 180
# para no perder la línea derecha). Sus dos líneas de arriba son los lados de la cabeza: no se pega otra cabeza.
b13 = Image.open(D / 'png' / '13-leyendo-cuello.png').convert('RGBA')
_a = np.array(b13)                              # con umbral 180 el trazo sale granulado: se alisa
_m = cv2.medianBlur(cv2.morphologyEx(_a[:, :, 3], cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), 7)
_a[:, :, 3] = _m; _a[:, :, :3] = 245
b13 = Image.fromarray(_a)
NECK_L, NECK_R, NECK_Y = 452, 780, 45          # arriba de las dos líneas que dibujó el dueño (son los lados de la cabeza)
# Solo el copete (del 12 sin cara, hasta el fleco) y la cara feliz; los lados de la cabeza son las líneas del dueño.
hair = base('12-explicando.png').crop((205, 0, 455, HAIR_Y))
k = (NECK_R - NECK_L + 70) / hair.width
hair = hair.resize((round(hair.width * k), round(hair.height * k)), Image.LANCZOS)
hx = round((NECK_L + NECK_R) / 2 - hair.width / 2)
hy = NECK_Y + 40 - hair.height                  # el fleco tapa la punta de las líneas
top = max(0, -hy)
canvas = Image.new('RGBA', (b13.width, b13.height + top), (0, 0, 0, 0))
canvas.alpha_composite(b13, (0, top))
canvas.alpha_composite(hair, (hx, hy + top))
c13 = paste(canvas, cara_feliz, (NECK_L + NECK_R) // 2 + FACE13_DX, NECK_Y + 40 + FACE13_DY + top, w=FACE13_W, r=6)
crop_ink(c13, 20).save(P / '13-leyendo.png')

# 04: asustado. El dueño le dibujó su propia cara en la hoja (fotos/04-asustado-cara.jpg → png/04-asustado-cara.png):
# ojo entrecerrado, el otro muy abierto, boca abierta. Se toma solo lo de adentro de la cabeza (elipse) y se pega
# sobre la cabeza del 04; se borra la rayita que traía.
hoja04 = np.array(Image.open(D / 'png' / '04-asustado-cara.png').convert('RGBA'))
yy, xx = np.ogrid[:hoja04.shape[0], :hoja04.shape[1]]
hoja04[:, :, 3] = np.where((((xx - 258) / 125) ** 2 + ((yy - 228) / 112) ** 2 <= 1) & (hoja04[:, :, 3] > 40), hoja04[:, :, 3], 0)
cara_asustado = piece(Image.fromarray(hoja04), (0, 0, hoja04.shape[1], hoja04.shape[0]), drop=lambda x, y, w, h: w * h < 400)
cara_asustado.save(P / 'cara-asustado.png')
b04 = base('04-asustado.png')
paste(b04, cara_asustado, CX04, CY04, w=W04, r=5, clear=(45, 40)).save(P / '04-asustado.png')
# 15: busto de otro ángulo con la cara de asombro exagerada (sale de la cabeza), un poco cargada a la derecha.
b15 = Image.open(P / '15-busto-otro-angulo.png').convert('RGBA')
cara_sorp2 = Image.open(P / 'cara-sorpresa-otro-angulo.png').convert('RGBA')
paste(b15, cara_sorp2, 565, 560, w=430, r=14, fill=True).save(P / '15-busto-otro-angulo-sorpresa.png')
print('listo')
