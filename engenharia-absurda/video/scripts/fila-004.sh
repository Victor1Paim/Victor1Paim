#!/usr/bin/env bash
# Espera a fila 002→003 terminar e renderiza o 004 em blocos, depois monta.
cd "$(dirname "$0")/.."
until grep -q "fila fim" out/v003/blocos.log 2>/dev/null; do sleep 30; done
mkdir -p out/v004
bash scripts/render-blocos.sh Gimli004 out/v004 "0-499 500-999 1000-1499 1500-1856"
bash scripts/montar-blocos.sh out/v004 public/gimli/voz.wav public/gimli/sfx/cues.json out/v004/gimli-004-final.mp4 "0-499 500-999 1000-1499 1500-1856"
echo "fila fim $(date -u)" >> out/v004/blocos.log
