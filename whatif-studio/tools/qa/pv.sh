#!/usr/bin/env bash
# pv.sh <ep> <t1,t2,...> <out.jpg>: cuadros a 1080×1920 en fila (360×640 cada uno).
set -e; cd "$(dirname "$0")/../.."; EP=$1; TS=$2; OUT=$3
rm -f out/preview/${EP}_t*
node tools/render.mjs --ep $EP --page engine2d --w 1080 --h 1920 --preview $TS 2>&1 | grep -iE "error|exception" | head -5 || true
python3 - "$EP" "$TS" "$OUT" <<'PY'
import sys, subprocess
ep, ts, out = sys.argv[1:4]
def name(t):
    v=float(t); s=str(int(v)) if v==int(v) else str(v)
    return f'out/preview/{ep}_t'+s.rjust(4,'0')+'.jpg'
fs=[name(t) for t in ts.split(',')]
import os
fs=[f if os.path.exists(f) else sorted(x for x in os.listdir('out/preview') if x.startswith(ep))[0] for f in fs]
args=[]; [args.extend(['-i',f]) for f in fs]
n=len(fs); flt=''.join(f'[{i}]scale=360:640[v{i}];' for i in range(n))+''.join(f'[v{i}]' for i in range(n))+f'hstack=inputs={n}' if n>1 else '[0]scale=360:640'
subprocess.run(['ffmpeg','-v','error','-y',*args,'-filter_complex',flt,out],check=True)
PY
