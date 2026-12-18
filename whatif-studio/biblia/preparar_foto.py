"""Prepara la foto de un dibujo antes de limpiarlo: gira, recorta a la hoja (quita mesa y orillas oscuras) y agrega
un margen de papel, para que lo que llega a la orilla (p. ej. el copete) no se tome como «borde» y se borre.

Uso: python3 -I preparar_foto.py foto.jpg salida.jpg [giro] [margen]
  giro: grados antihorario (como limpiar_dibujo.py); la salida ya va derecha (usar giro 0 al limpiar).
"""
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
rot = int(sys.argv[3]) if len(sys.argv) > 3 else 0
pad = int(sys.argv[4]) if len(sys.argv) > 4 else 80
im = cv2.imread(src)
if rot % 360:
    im = np.ascontiguousarray(np.rot90(im, (rot // 90) % 4))
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
paper = float(np.percentile(g, 70))
# La hoja = la mancha clara más grande; se recorta a su caja, metida unos píxeles para no llevar la orilla.
m = (cv2.GaussianBlur(g, (0, 0), 9) > 0.72 * paper).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
sheet = (lab == i).astype(np.uint8)
# rellenar huecos (rayado oscuro del copete, sombras dentro de la hoja): son parte de la hoja
ff = sheet.copy(); fm = np.zeros((sheet.shape[0] + 2, sheet.shape[1] + 2), np.uint8)
cv2.floodFill(ff, fm, (0, 0), 1)
sheet = (sheet > 0) | (ff == 0)
# Fuera de la hoja: color del papel (por si la caja deja esquinas de mesa).
col = np.median(im[sheet], axis=0)
im[~sheet & (g < 0.45 * paper)] = col   # solo la mesa (muy oscura); el lápiz que toca la orilla se queda
ys, xs = np.nonzero(sheet)
inset = 12
im = im[ys.min() + inset:ys.max() - inset, xs.min() + inset:xs.max() - inset]
im = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=[float(c) for c in col])
cv2.imwrite(out, im)
