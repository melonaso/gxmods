#!/usr/bin/env bash
# Uso: finalsheet.sh <ep> → tres cuadros por escena (15 %, 55 %, 92 %) del mp4 final, 6 por fila
set -e
EP=$1; S=$(cd "$(dirname "$0")/../.." && pwd)/out/qa; mkdir -p $S
cd "$(dirname "$0")/../.."
TS=$(python3 -c "
import json;d=json.load(open('episodes/$EP/build/starts.json'))
st=d['starts']+[{'id':'end','start':d['duration']}]
print(' '.join(str(round(a['start']+(b['start']-a['start'])*f,2)) for a,b in zip(st,st[1:]) for f in (0.15,0.55,0.92)))")
D=$S/fs_$EP; rm -rf $D; mkdir -p $D; i=0
for t in $TS; do ffmpeg -v error -y -ss $t -i out/$EP.mp4 -frames:v 1 -vf scale=240:427 $D/f_$(printf %02d $i).png; i=$((i+1)); done
ffmpeg -v error -y -i $D/f_%02d.png -vf tile=6x$(( (i+5)/6 )) -frames:v 1 $S/final_$EP.jpg
