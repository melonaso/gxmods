#!/usr/bin/env bash
# tramos.sh <ep> <n…>: rehace solo los tramos indicados (0–3) a la vez y conserva la mezcla de audio ya hecha. Espera su turno en la cola.
cd "$(dirname "$0")/../.."; e=$1; shift; P=episodes/$e/build/parts; exec 9>out/qa/b.lock; flock 9
for n in "$@"; do mv $P/part0$n.mp4 $P/viejo0$n.mp4 || exit 1; done
bash tools/render_parts.sh $e 4 $# --page engine2d --w 1080 --h 1920 > out/qa/tramos-$e.log 2>&1 \
 && ffmpeg -y -v error -i out/$e-video.mp4 -i out/$e.mp4 -map 0:v -map 1:a -c copy -movflags +faststart out/$e.tmp.mp4 && mv out/$e.tmp.mp4 out/$e.mp4 && for n in "$@"; do rm $P/viejo0$n.mp4; done
echo "$e tramos $* $?" >> out/qa/tramos.txt
