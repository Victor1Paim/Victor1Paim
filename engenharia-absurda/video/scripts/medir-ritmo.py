"""Mede a energia de quadro de um vídeo (comparação com a referência 6 da bíblia).

Uso: python3 scripts/medir-ritmo.py <video.mp4> [outro.mp4 ...]
Saída por vídeo: movimento médio por quadro, % de quadros quase parados (<3), eventos de movimento forte (>20) por
10 s e quadros de corte/impacto (>35). Metas da bíblia (montagem.md): parados ≤ 40 %, ≥ 5 eventos fortes por 10 s.
"""
import subprocess
import sys

import numpy as np

W, H = 90, 160


def fps_de(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", p],
                       capture_output=True, text=True).stdout.strip()
    a, b = r.split("/") if "/" in r else (r, "1")
    return float(a) / float(b)


def medir(p):
    fps = fps_de(p)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    dur = len(fr) / fps
    eventos, antes = 0, False
    for x in d:
        on = x > 20
        if on and not antes:
            eventos += 1
        antes = on
    parados = 100 * float((d < 3).mean())
    taxa = eventos / dur * 10
    ok = "OK" if parados <= 40 and taxa >= 5 else "ABAIXO DA META"
    return (f"{p}: {dur:.1f} s · movimento médio {d.mean():.1f} · parados {parados:.0f} % · "
            f"eventos fortes {taxa:.1f}/10 s · cortes {int((d > 35).sum())} → {ok}")


if __name__ == "__main__":
    for arq in sys.argv[1:]:
        print(medir(arq))
