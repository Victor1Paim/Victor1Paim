#!/usr/bin/env bash
# Gera as peças da marca em ../marca/
set -e
cd "$(dirname "$0")"
mkdir -p ../marca
for id in avatar logo capa youtube; do
  npx remotion still src/index.ts marca-$id ../marca/$id.png --browser-executable=${CHROMIUM:-/opt/pw-browsers/chromium} --log=error
done
