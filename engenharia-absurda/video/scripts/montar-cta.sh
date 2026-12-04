#!/usr/bin/env bash
# Emenda o trecho re-renderizado do CTA (q 1670–1896) no vídeo v2 (q 0–1669), põe a voz nova e mixa os efeitos.
set -e
cd "$(dirname "$0")/.."
O=out/v001
ffmpeg -v error -y -i $O/vasa-001-v2.mp4 -frames:v 1670 -an -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -r 30 $O/_a.mp4
ffmpeg -v error -y -i $O/cta-trecho.mp4 -an -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -r 30 $O/_b.mp4
printf "file '_a.mp4'\nfile '_b.mp4'\n" > $O/_lista.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/_lista.txt -i public/vasa/voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest $O/vasa-001-v5-voz.mp4
python3 scripts/mix-sfx.py public/vasa/sfx/cues.json $O/vasa-001-v5-voz.mp4 $O/vasa-001-final-v5.mp4
rm -f $O/_a.mp4 $O/_b.mp4 $O/_lista.txt
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $O/vasa-001-final-v5.mp4
ffmpeg -i $O/vasa-001-final-v5.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
