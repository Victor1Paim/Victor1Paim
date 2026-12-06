#!/usr/bin/env bash
# Render em blocos que se retomam: pula blocos já prontos. Uso: render-blocos.sh <Composição> <pasta> "a-b a-b ..." [escala]
# Cada bloco sai mudo (o áudio entra depois, com voz + efeitos). Log em <pasta>/blocos.log
cd "$(dirname "$0")/.."
COMP=$1; O=$2; BLOCOS=$3; ESCALA=${4:-1}; LOG=$O/blocos.log; mkdir -p $O/partes  # ESCALA 1.3333333333333333 (16 casas: dá 1440×2560 exatos) → 1440×2560
echo "início $(date -u)" >> $LOG
for b in $BLOCOS; do
  P=$O/partes/$b.mp4
  [ -s $P ] && { echo "pula $b" >> $LOG; continue; }
  echo "bloco $b início $(date -u +%H:%M)" >> $LOG
  npx remotion render src/index.ts $COMP $P.tmp.mp4 --frames=$b --concurrency=1 --scale=$ESCALA --muted --gl=angle --browser-executable=${CHROMIUM:-/opt/pw-browsers/chromium} --timeout=600000 --log=error >> $LOG 2>&1 && mv $P.tmp.mp4 $P
  echo "bloco $b fim $(date -u +%H:%M) $( [ -s $P ] && echo ok || echo FALHOU )" >> $LOG
done
echo "fim $(date -u)" >> $LOG
