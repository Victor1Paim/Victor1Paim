#!/usr/bin/env bash
# Render completo do Vasa 001 sem concorrência (evita mosaico), conferência e pacote final.
set -u
cd "$(dirname "$0")/.."
O=out/v001; LOG=$O/noite.log
echo "início $(date)" > $LOG
npx remotion render src/index.ts Vasa001 $O/vasa-001-v2.mp4 --codec=h264 --crf=18 --gl=angle --browser-executable=/opt/pw-browsers/chromium --concurrency=1 --timeout=600000 > $O/render-v2.log 2>&1
echo "render fim $(date) código $?" >> $LOG
echo "mosaico: $(python3 scripts/detectar-mosaico.py $O/vasa-001-v2.mp4 2>&1 | tail -1)" >> $LOG
ffmpeg -v error -y -i $O/vasa-001-v2.mp4 -c:v copy -af "volume=1.0dB,alimiter=limit=0.84:attack=5:release=50:level=false" -c:a aac -b:a 192k -ar 48000 -movflags +faststart $O/vasa-001-final-v2.mp4
ffmpeg -i $O/vasa-001-final-v2.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 >> $LOG
npx remotion still src/index.ts Vasa001 public/capas/vasa-880.png --frame=880 --gl=angle --browser-executable=/opt/pw-browsers/chromium --log=error --props='{"mudo":true,"limpo":true}' >> $LOG 2>&1
npx remotion still src/index.ts capa-cena ../posts/001-vasa-capa.png --browser-executable=/opt/pw-browsers/chromium --log=error >> $LOG 2>&1
ffmpeg -v error -y -i $O/vasa-001-final-v2.mp4 -vf "fps=0.5,scale=150:-1,tile=11x3" $O/folha-v2.jpg
echo "fim $(date)" >> $LOG
