#!/usr/bin/env bash
# Fila: espera os blocos do 002, faz o último bloco com o CTA novo, monta o 002 e renderiza o 003 em blocos.
cd "$(dirname "$0")/.."
until grep -q "^fim" out/v002/blocos.log 2>/dev/null; do sleep 30; done
bash scripts/render-blocos.sh Indiana002 out/v002 "0-499 500-999 1000-1499 1500-1826 1827-1997"
bash scripts/montar-blocos.sh out/v002 public/indiana/voz.wav public/indiana/sfx/cues.json out/v002/indiana-002-final.mp4 "0-499 500-999 1000-1499 1500-1826 1827-1997"
mkdir -p out/v003
bash scripts/render-blocos.sh Sonda003 out/v003 "0-499 500-999 1000-1499 1500-1997"
bash scripts/montar-blocos.sh out/v003 public/sonda/voz.wav public/sonda/sfx/cues.json out/v003/sonda-003-final.mp4 "0-499 500-999 1000-1499 1500-1997"
echo "fila fim $(date -u)" >> out/v003/blocos.log
