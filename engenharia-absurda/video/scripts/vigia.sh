#!/usr/bin/env bash
# Espera o próximo bloco terminar (ou a montagem/fim/morte da fila). Uso: scripts/vigia.sh <pasta-out>
cd "$(dirname "$0")/../$1" || exit 1
n0=$(grep -c fim blocos.log 2>/dev/null); m0=$(grep -c montado montagem.log 2>/dev/null)
while true; do
  n=$(grep -c fim blocos.log 2>/dev/null); m=$(grep -c montado montagem.log 2>/dev/null)
  [ "$n" != "$n0" ] && { grep fim blocos.log | tail -1; exit 0; }
  [ "$m" != "$m0" ] && { echo MONTADO; exit 0; }
  grep -q FILA_FIM fila.log 2>/dev/null && { echo FILA_FIM; exit 0; }
  pgrep -f fila-video.sh >/dev/null || { echo FILA_MORREU; exit 0; }
  sleep 20
done
