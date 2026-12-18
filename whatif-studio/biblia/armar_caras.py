"""Pone las caras (y la cabeza que falta) a los dibujos del personaje.

Uso: python3 armar_caras.py   (desde cualquier carpeta)
Toma los cuerpos sin cara de dibujos/personaje/sin-cara/ y escribe los completos en dibujos/personaje/ con el mismo
nombre. Cada cara se escala al hueco de la cabeza y lleva un borde negro delgado (halo) para que no se encime con las
líneas que haya debajo.
- 03 manos en la cabeza → cara-sorpresa (la de frente, la del meme).
- 08 confundido → la cara que el dueño dibujó suelta a la izquierda del busto en la misma hoja (ceja arriba, ojo «^»).
- 12 explicando → cara-feliz (la completa de la foto caras-c).
- 13 leyendo (venía sin cabeza) → la cabeza del 12 ya con cara, un poco inclinada hacia el libro.
"""
from pathlib import Path
import shutil
import numpy as np
import cv2
from PIL import Image

D = Path(__file__).resolve().parent / 'dibujos'
P, SIN = D / 'personaje', D / 'personaje' / 'sin-cara'
SIN.mkdir(exist_ok=True)


def base(name):
    """Cuerpo sin cara: se guarda una sola vez en sin-cara/ y de ahí se parte siempre."""
    src = SIN / name
    if not src.exists():
        shutil.copy(P / name, src)
    return Image.open(src).convert('RGBA')


def halo_mask(face, r):
    a = (np.array(face)[:, :, 3] > 60).astype(np.uint8)
    # contorno dilatado + interior cerrado (ojos y boca quedan negros por dentro)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return cv2.dilate(a, k) > 0


def paste(body, face, cx, cy, w=None, h=None, r=8, clear=None):
    """Pega la cara centrada en (cx, cy) con ancho w (o alto h). clear=(rx, ry): además borra una elipse del cuerpo."""
    if w is None:
        w = round(h * face.width / face.height)
    h = round(w * face.height / face.width)
    f = face.resize((w, h), Image.LANCZOS)
    out = np.array(body)
    x0, y0 = cx - w // 2, cy - h // 2
    m = np.zeros(out.shape[:2], bool)
    hm = halo_mask(f, r)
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
# Cara feliz completa (dos ojos): de la foto caras-c (en la primera foto quedaba cortada en la orilla de la hoja).
hojac = Image.open(D / 'png' / 'caras-c.png').convert('RGBA')
cara_feliz = piece(hojac, (1110, 320, 1680, 850), drop=lambda x, y, w, h: x < 200 and y > 380 and w > 60)
cara_feliz.save(P / 'cara-feliz.png')
# Otra cara de la misma foto (cejas caídas, boca abierta hacia abajo): falta que el dueño diga qué emoción es.
piece(hojac, (560, 880, 1040, 1410)).save(P / 'cara-sin-nombre.png')
# Cara de confundido: está en la hoja limpia del 08, a la izquierda del busto.
hoja08 = Image.open(D / 'png' / '08-confundido.png').convert('RGBA')
cara_conf = crop_ink(hoja08.crop((0, 560, 520, 1000)))
cara_conf.save(P / 'cara-confundido.png')

# 03: hueco de la cara ≈ x 410–620, y 210–410 → centro (515, 315)
b03 = base('03-manos-en-la-cabeza.png')
paste(b03, cara_sorpresa, 515, 318, h=235, r=7).save(P / '03-manos-en-la-cabeza.png')

# 08: hueco ≈ x 350–700, y 330–660 (cabeza un poco girada) → centro (525, 490)
b08 = base('08-confundido-busto.png')
paste(b08, cara_conf, 525, 485, w=300, r=7).save(P / '08-confundido-busto.png')

# 12: hueco ≈ x 265–405, y 110–270 → centro (335, 195)
b12 = base('12-explicando.png')
c12 = paste(b12, cara_feliz, 336, 200, w=128, r=6)
c12.save(P / '12-explicando.png')

# 13: sin cabeza. Se usa la cabeza del 12 (con cara), inclinada 12° hacia el libro, con el mentón sobre el cuello en V.
b13 = base('13-leyendo.png')
head = c12.crop((215, 0, 440, 262))                      # cabeza + cuello del 12
s = 1.0
head = head.resize((round(head.width * s), round(head.height * s)), Image.LANCZOS).rotate(-12, expand=True, resample=Image.BICUBIC)
top = head.height - 70                                    # cuánto sube el lienzo
canvas = Image.new('RGBA', (b13.width, b13.height + top), (0, 0, 0, 0))
canvas.alpha_composite(b13, (0, top))
# el cuello de la cabeza debe caer en la V (x ≈ 258 del 13); la cabeza va detrás de los brazos y el libro
hx = 258 - head.width // 2 + 10
layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
layer.alpha_composite(head, (hx, 0))
# los trazos del cuerpo quedan encima de la cabeza (brazos levantados, libro)
layer.alpha_composite(canvas)
crop_ink(layer, 20).save(P / '13-leyendo.png')
print('listo')
