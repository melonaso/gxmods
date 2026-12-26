"""textos.py <n1> <n2> <salida.md> [«n+m = fecha» ...]: junta en un archivo los textos de los Shorts short<n1>…short<n2> tomados de brand/VIDEOS.md."""
import re, sys
a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; fechas = {}
for f in sys.argv[4:]:
    k, v = f.split('='); fechas.update({int(x): v.strip() for x in k.split('+')})
S = re.split(r'(?m)^(?=## )', open('brand/VIDEOS.md').read()); D = {}
for s in S:
    m = re.search(r'`out/short(\d+)-', s.split('\n')[0])
    if m: D[int(m[1])] = s
R = ['# Textos para publicar\n\nCopie cada bloque en YouTube Studio. El comentario fijado se publica en cuanto el Short salga al aire.\n']
for i, n in enumerate(range(a, b + 1), 1):
    s = D[n]; q = lambda t: re.search(r'\*\*' + t + r'[^\n]*\n```\n(.*?)\n```', s, re.S)[1]
    arch = re.search(r'`out/subir/([^`]+)`', s); T = q('Título')
    assert '#' in q('Descripción') and ',' in q('Etiquetas'), n
    R.append(f'\n---\n\n## {i} de {b - a + 1} · {T}\n\n' + (f'**Publicar:** {fechas[n]}\n\n' if n in fechas else '') + (f'**Archivo:** `{arch[1]}`\n\n' if arch else '') + f'**Título**\n```\n{T}\n```\n\n**Descripción**\n```\n{q("Descripción")}\n```\n\n**Etiquetas**\n```\n{q("Etiquetas")}\n```\n\n**Comentario fijado**\n```\n{q("Comentario fijado")}\n```\n')
open(out, 'w').write(''.join(R)); print(len(R) - 1, 'Shorts')
