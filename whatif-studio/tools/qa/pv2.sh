#!/usr/bin/env bash
# pv2.sh <ep> <out.jpg> t1,t2,.. t3,t4,.. : cada grupo se dibuja a la vez (en paralelo) y sale una sola hoja en orden.
cd "$(dirname "$0")/../.."; EP=$1; OUT=$2; shift 2; rm -f out/preview/${EP}_t*
for g in "$@"; do node tools/render.mjs --ep $EP --page engine2d --w 1080 --h 1920 --preview $g 2>&1 | grep -E "Error|    at " | head -4 & done; wait
python3 - "$EP" "$OUT" <<'PY'
import sys, glob, re, subprocess
ep, out = sys.argv[1:3]
fs = sorted(glob.glob(f'out/preview/{ep}_t*.jpg'), key=lambda f: float(re.search(r'_t([\d.]+)\.jpg', f)[1])); n = len(fs); c = min(8, n) if n <= 8 else (n + 1) // 2
print(' '.join(str(float(re.search(r'_t([\d.]+)\.jpg', f)[1])) for f in fs))
a = []; [a.extend(['-i', f]) for f in fs]
f = ''.join(f'[{i}]scale=300:-2[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n)) + (f'xstack=inputs={n}:fill=black:layout=' + '|'.join(f'{(i%c)*300}_{(i//c)*534}' for i in range(n)) if n > 1 else 'null')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *a, '-filter_complex', f, out], check=True)
PY
