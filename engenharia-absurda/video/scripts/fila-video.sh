#!/usr/bin/env bash
# Render final completo e retomável (blocos de 150 quadros, 1440×2560) + montagem com voz e efeitos.
# Uso: setsid nohup scripts/fila-video.sh <Composição> <pasta-out> <pasta-public> <arquivo-final.mp4> <total-de-quadros> > <pasta-out>/fila.log 2>&1 &
# Ex.: scripts/fila-video.sh Torres007b out/v007b public/torres2 out/v007b/torres-007-parte2-final.mp4 2070
# Acompanhar: scripts/vigia.sh <pasta-out> (sai quando um bloco termina, quando monta ou se a fila morrer).
cd "$(dirname "$0")/.."
COMP=$1; O=$2; PUB=$3; FINAL=$4; TOTAL=$5; mkdir -p $O
B=$(python3 -c "print(' '.join(f'{a}-{min(a+149,$TOTAL-1)}' for a in range(0,$TOTAL,150)))")
scripts/render-blocos.sh $COMP $O "$B" 1.3333333333333333
grep -q montado $O/montagem.log 2>/dev/null || scripts/montar-blocos.sh $O $PUB/voz.wav $PUB/sfx/cues.json $FINAL "$B"
echo FILA_FIM >> $O/fila.log
