#!/usr/bin/env bash
# Render do 002 (concurrency 1: sem mosaico) + checagem de mosaico.
cd "$(dirname "$0")/.."
O=out/v002; LOG=$O/render.log
echo "início $(date)" > $LOG
npx remotion render src/index.ts Indiana002 $O/indiana-002.mp4 --concurrency=1 --gl=angle --browser-executable=/opt/pw-browsers/chromium --timeout=600000 --log=error >> $LOG 2>&1
echo "render fim $(date) código $?" >> $LOG
python3 scripts/detectar-mosaico.py $O/indiana-002.mp4 >> $LOG 2>&1
