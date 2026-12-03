#!/usr/bin/env python3
"""Lista os quadros de um MP4 que saíram em "mosaico" (falha do WebGL por software com renders concorrentes).
O quadro defeituoso repete a mesma faixa 5 vezes na vertical: a correlação da imagem com ela mesma deslocada 1/5 da
altura passa de 0,9. Uso: python3 scripts/detectar-mosaico.py out/<v>/video.mp4  -> imprime "53,58,60,..."
"""
import subprocess, sys
import numpy as np

W, H = 90, 160
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
ruins, n = [], 0
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H:
        break
    img = np.frombuffer(b, np.uint8).astype(float).reshape(H, W)
    if np.corrcoef(img[:-H // 5].ravel(), img[H // 5:].ravel())[0, 1] > 0.9:
        ruins.append(n)
    n += 1
print(",".join(map(str, ruins)))
print(f"{len(ruins)} de {n} quadros em mosaico", file=sys.stderr)
