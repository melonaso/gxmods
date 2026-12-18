#!/usr/bin/env bash
# Uso: seam.sh <ep> → duración, volumen y diferencia media entre el último y el primer cuadro del mp4 final
EP=$1; S=$(cd "$(dirname "$0")/../.." && pwd)/out/qa; mkdir -p $S
cd "$(dirname "$0")/../.."
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$EP.mp4)
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 out/$EP.mp4)
ffmpeg -v error -y -i out/$EP.mp4 -vf "select=eq(n\,0)" -frames:v 1 $S/first_$EP.png
ffmpeg -v error -y -i out/$EP.mp4 -vf "select=eq(n\,$((N-1)))" -frames:v 1 $S/last_$EP.png
python3 - <<PY
from PIL import Image, ImageChops, ImageStat
a=Image.open('$S/first_$EP.png').convert('L'); b=Image.open('$S/last_$EP.png').convert('L')
print('$EP dur=%.2f frames=$N seam_diff=%.2f'%($D, ImageStat.Stat(ImageChops.difference(a,b)).mean[0]))
PY
ffmpeg -hide_banner -nostats -i out/$EP.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | tr '\n' ' '; echo
