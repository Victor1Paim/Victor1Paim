#!/usr/bin/env bash
# Gera as fichas da biblioteca visual em ../biblioteca/
set -e
cd "$(dirname "$0")"
for id in elenco expressoes transicoes ciclos paletas curvas; do
  npx remotion still src/index.ts bib-$id ../biblioteca/$id.png --browser-executable=${CHROMIUM:-/opt/pw-browsers/chromium} --log=error
done
