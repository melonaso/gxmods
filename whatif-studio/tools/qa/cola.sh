#!/usr/bin/env bash
# cola.sh <ep…>: rehace SOLO el último tramo del video (arreglos en el final) y conserva la mezcla de audio ya hecha. 3 a la vez.
cd "$(dirname "$0")/../.."
uno() { local e=$1 P=episodes/$1/build/parts
  mv $P/part03.mp4 $P/viejo03.mp4 && bash tools/render_parts.sh $e 4 1 --page engine2d --w 1080 --h 1920 > out/qa/cola-$e.log 2>&1 \
  && ffmpeg -y -v error -i out/$e-video.mp4 -i out/$e.mp4 -map 0:v -map 1:a -c copy -movflags +faststart out/$e.tmp.mp4 && mv out/$e.tmp.mp4 out/$e.mp4 && rm $P/viejo03.mp4
  echo "$e $?" >> out/qa/cola.txt; }
export -f uno; rm -f out/qa/cola.txt; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'uno {}'
