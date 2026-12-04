#!/usr/bin/env bash
# Junta os blocos mudos (em ordem), põe a voz, mixa os efeitos e confere. Uso: montar-blocos.sh <pasta> <voz.wav> <cues.json> <saida.mp4> "a-b a-b ..."
cd "$(dirname "$0")/.."
O=$1; VOZ=$2; CUES=$3; OUT=$4; BLOCOS=$5; LOG=$O/montagem.log
: > $O/_lista.txt; for b in $BLOCOS; do echo "file 'partes/$b.mp4'" >> $O/_lista.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $O/_lista.txt -i $VOZ -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest $O/_voz.mp4 > $LOG 2>&1
python3 scripts/mix-sfx.py $CUES $O/_voz.mp4 $OUT >> $LOG 2>&1
echo "quadros: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $OUT)" >> $LOG
ffmpeg -i $OUT -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" >> $LOG
python3 scripts/detectar-mosaico.py $OUT >> $LOG 2>&1
echo "montado $(date -u)" >> $LOG
