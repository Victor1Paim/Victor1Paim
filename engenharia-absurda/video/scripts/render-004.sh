#!/usr/bin/env bash
# Render do 004 em blocos (retoma de onde parou) + montagem com voz e efeitos.
cd "$(dirname "$0")/.."
bash scripts/render-blocos.sh Gimli004 out/v004 "0-499 500-999 1000-1499 1500-1856"
bash scripts/montar-blocos.sh out/v004 public/gimli/voz.wav public/gimli/sfx/cues.json out/v004/gimli-004-final.mp4 "0-499 500-999 1000-1499 1500-1856"
echo "fila fim $(date -u)" >> out/v004/blocos.log
