#!/usr/bin/env bash
# preparar.sh: deja lista una máquina nueva para construir Shorts. Se puede correr las veces que haga falta.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ -d node_modules/three ]] || npm ci --no-audit --no-fund --silent
python3 -c "import numpy, scipy, PIL" 2>/dev/null || python3 -m pip install -q --break-system-packages numpy scipy pillow
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
mkdir -p out/qa out/subir
echo "Listo: node $(node -v), $(ffmpeg -version | head -1 | cut -d' ' -f1-3)"
