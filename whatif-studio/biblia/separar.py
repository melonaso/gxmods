"""Separa cada dibujo de una hoja ya limpia (PNG blanco sobre transparente) en piezas sueltas.
Agrupa trazos cercanos (cabello, ojos y ropa del mismo personaje quedan juntos) y descarta rayas sueltas
que quedan lejos del personaje. Uso: python3 separar.py hoja.png carpeta_salida [distancia]
"""
import sys, os, cv2, numpy as np
src, outd = sys.argv[1], sys.argv[2]
dist = int(sys.argv[3]) if len(sys.argv) > 3 else 45
im = cv2.imread(src, cv2.IMREAD_UNCHANGED); a = im[:, :, 3]
m = (a > 60).astype(np.uint8)
big = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (dist, dist)))
num, lab, st, _ = cv2.connectedComponentsWithStats(big, 8)
ink = [(lab == i) & (m > 0) for i in range(num)]
areas = [int(x.sum()) for x in ink]
top = max(areas[1:]) if num > 1 else 0
os.makedirs(outd, exist_ok=True)
base = os.path.splitext(os.path.basename(src))[0]
n = 0
for i in range(1, num):
    if areas[i] < top * 0.04:  # rayas sueltas y manchas: fuera
        continue
    x, y, w, h = st[i, :4]; p = 15
    y0, y1, x0, x1 = max(0, y - p), min(a.shape[0], y + h + p), max(0, x - p), min(a.shape[1], x + w + p)
    keepm = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8))[y0:y1, x0:x1]
    piece = im[y0:y1, x0:x1].copy(); piece[:, :, 3] = piece[:, :, 3] * keepm
    n += 1
    cv2.imwrite(f"{outd}/{base}-{n:02d}.png", piece)
    cv2.imwrite(f"{outd}/{base}-{n:02d}-prev.jpg", piece[:, :, 3])
print(base, n)
