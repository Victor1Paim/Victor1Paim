#!/usr/bin/env bash
# Stills de conferência (escala 0,5). Uso: scripts/stills.sh <Composição> <pasta> <quadro> [quadro...]
cd "$(dirname "$0")/.."
C=$1; O=$2; shift 2
for fr in "$@"; do timeout 600 npx remotion still src/index.ts $C $O/f$fr.jpg --frame=$fr --scale=0.5 --gl=angle --browser-executable=${CHROMIUM:-/opt/pw-browsers/chromium} --timeout=600000 --log=error 2>&1 | tail -2; done
