"""Segunda tanda (18 dic, siluetas marcadas con el copete rayado): arma los dibujos finales del personaje.

Uso: python3 armar_v2.py
Parte de dibujos/png/v2/*.png (salida de preparar_foto.py → limpiar_dibujo.py → copete.py), separa cada pieza,
quita orillas de la hoja y pone las caras. Los anteriores quedan en dibujos/personaje/v1/.
- 01 neutral: ya trae su cara.
- 03 manos en la cabeza: cuerpo sin cara (en el video se le pone encima la cara de sorpresa exagerada) y la cara nueva
  de la misma hoja pasa a ser cara-sorpresa.
- 08 confundido: cara de la misma hoja (ceja arriba).
- 12 explicando y 13 leyendo: cara feliz.
"""
from pathlib import Path
import subprocess, sys, tempfile
import numpy as np
import cv2
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
D = Path(__file__).resolve().parent / 'dibujos'
P, V2 = D / 'personaje', D / 'png' / 'v2'
exec(compile((Path(__file__).resolve().parent / 'armar_caras.py').read_text().split('cara_sorpresa = ')[0], 'armar_caras', 'exec'))

tmp = Path(tempfile.mkdtemp())
for f in ['01-neutral-v2', '03-sorprendido-v2', '08-confundido-v2', '12-explicando-v2', '13-leyendo-v2']:
    subprocess.run([sys.executable, '-I', str(Path(__file__).resolve().parent / 'separar.py'), str(V2 / f'{f}.png'), str(tmp), '60'], check=True, capture_output=True)


def pieza(name, erase=()):
    """Abre la pieza, borra rectángulos (x0, y0, x1, y1) y los trazos largos y delgados (orillas de la hoja)."""
    a = np.array(Image.open(tmp / f'{name}.png').convert('RGBA'))
    for x0, y0, x1, y1 in erase:
        a[y0:y1, x0:x1, 3] = 0
    H, W = a.shape[:2]
    n, lab, st, _ = cv2.connectedComponentsWithStats((a[:, :, 3] > 40).astype(np.uint8), 8)
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if (w > 0.3 * W and h < 0.06 * H) or (h > 0.2 * H and w < 0.07 * W) or ar < 80:
            a[:, :, 3][lab == i] = 0
    return Image.fromarray(a)


cara_feliz = Image.open(P / 'cara-feliz.png').convert('RGBA')
cara_sorpresa = crop_ink(pieza('03-sorprendido-v2-03'))
cara_sorpresa.save(P / 'cara-sorpresa.png')
cara_conf = crop_ink(pieza('08-confundido-v2-02'))
cara_conf.save(P / 'cara-confundido.png')

crop_ink(pieza('01-neutral-v2-01', erase=[(0, 1900, 120, 2099), (0, 0, 45, 2099)]), 20).save(P / '01-neutral.png')
crop_ink(pieza('03-sorprendido-v2-01'), 20).save(P / '03-manos-en-la-cabeza.png')
# 08: hueco de la cara ≈ x 400–780, y 800–1150; se quita la orilla de la hoja de arriba a la derecha.
b08 = pieza('08-confundido-v2-01', erase=[(1090, 0, 1483, 390)])
crop_ink(paste(b08, cara_conf, 590, 965, w=330, r=7), 20).save(P / '08-confundido-busto.png')
# 12: hueco ≈ x 495–720, y 220–450.
b12 = pieza('12-explicando-v2-02')
crop_ink(paste(b12, cara_feliz, 607, 335, w=185, r=6), 20).save(P / '12-explicando.png')
# 13: hueco ≈ x 430–650, y 210–440; se borra la boquita en «o» que traía (la cara feliz pone la suya).
b13 = pieza('13-leyendo-v2-01', erase=[(1000, 1625, 1345, 1676)])   # orilla de la hoja abajo a la derecha
# cara más grande y más abajo (dueño, 19 dic)
crop_ink(paste(b13, cara_feliz, 540, 352, w=222, r=6, clear=(30, 45)), 20).save(P / '13-leyendo.png')
# Llorando (19 dic, el dueño): en la hoja de los dos de perfil, el de la derecha (mano en la cara) es «llorando» y las
# «rayas» de arriba son su cara: ojos con lágrimas, nariz y boca triste. La cara se limpió de un recorte de la foto
# (fotos/cara-llorando-recorte.jpg, umbral 170). El de la izquierda (mirando abajo, ceño fruncido) queda como enojado.
subprocess.run([sys.executable, '-I', str(Path(__file__).resolve().parent / 'limpiar_dibujo.py'), str(D / 'fotos' / 'cara-llorando-recorte.jpg'),
                str(tmp / 'cara-llorando.png'), '0', '170', '5'], check=True, capture_output=True)
a = np.array(Image.open(tmp / 'cara-llorando.png').convert('RGBA'))
n, lab, st, _ = cv2.connectedComponentsWithStats((a[:, :, 3] > 40).astype(np.uint8), 8)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] < 600:
        a[:, :, 3][lab == i] = 0
crop_ink(Image.fromarray(a)).save(P / 'cara-llorando.png')
subprocess.run([sys.executable, '-I', str(Path(__file__).resolve().parent / 'separar.py'), str(V2 / '07-enojado-05-triste-perfil.png'), str(tmp), '40'], check=True, capture_output=True)
crop_ink(Image.open(tmp / '07-enojado-05-triste-perfil-02.png').convert('RGBA'), 20).save(P / '07-preocupado-perfil.png')
crop_ink(Image.open(tmp / '07-enojado-05-triste-perfil-03.png').convert('RGBA'), 20).save(P / '06-llorando-perfil.png')
print('listo')
