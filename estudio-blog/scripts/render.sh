#!/usr/bin/env bash
# Renderiza os cortes de um projeto e entrega prontos para postar.
# Uso: scripts/render.sh <projeto> [corte]
#   saida/<projeto>-<corte>.mp4       versão final (−14 LUFS, faststart) — para postar
#   saida/<projeto>-<corte>.leve.mp4  ≤ 9 MB (para mandar por Drive/WhatsApp)
#   saida/<projeto>-<corte>.jpg       folha de contato (2 quadros/s) para revisar
set -euo pipefail
cd "$(dirname "$0")/.."
proj="$1"; corte="${2:-}"
mkdir -p saida
ids=$(npx remotion compositions src/index.ts -q 2>&1 | tail -1 | tr ' ' '\n' | grep -E "^${proj}-${corte}" || true)
[ -z "$ids" ] && { echo "nenhuma composição para '${proj}-${corte}'"; exit 1; }
for id in $ids; do
  echo "▶ $id"
  npx remotion render src/index.ts "$id" "saida/$id.bruto.mp4" --concurrency=4 --log=error --crf=18
  ffmpeg -v error -y -i "saida/$id.bruto.mp4" -c:v libx264 -crf 20 -preset medium \
    -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:a aac -b:a 160k -movflags +faststart "saida/$id.mp4"
  rm "saida/$id.bruto.mp4"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "saida/$id.mp4")
  kbps=$(python3 -c "print(max(600, int(9*8*1000/$dur) - 140))")
  ffmpeg -v error -y -i "saida/$id.mp4" -c:v libx264 -b:v ${kbps}k -maxrate ${kbps}k -bufsize $((kbps*2))k -preset medium \
    -c:a aac -b:a 128k -movflags +faststart "saida/$id.leve.mp4"
  ffmpeg -v error -y -i "saida/$id.mp4" -vf "fps=2,scale=180:-2,tile=10x8" -frames:v 1 "saida/$id.jpg"
  cong=$(ffmpeg -i "saida/$id.mp4" -vf freezedetect=n=0.003:d=2 -an -f null - 2>&1 | grep -c freeze_start || true)
  printf "  ✓ %.1f s · %s · leve %s · trechos congelados: %s\n" "$dur" "$(du -h "saida/$id.mp4" | cut -f1)" "$(du -h "saida/$id.leve.mp4" | cut -f1)" "$cong"
done
