"""Folha de conferência quadro × som: para cada efeito marcado com "_" no cues.json, o quadro do vídeo naquele instante
(+50 ms) e a forma de onda SÓ dos efeitos de −1 s a +1,5 s (linha vermelha = início do efeito).
Uso: python3 scripts/folha-sincronia.py <cues.json> <video_sem_efeitos.mp4> <saida.png> [máx=24]"""
import sys, json, subprocess, io, tempfile, os, numpy as np
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from PIL import Image
cues, vid, out = sys.argv[1], sys.argv[2], sys.argv[3]; maxn = int(sys.argv[4]) if len(sys.argv) > 4 else 24
d = tempfile.mkdtemp(); mudo, leito = f"{d}/mudo.mp4", f"{d}/leito.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", mudo], check=True)
subprocess.run(["python3", os.path.join(os.path.dirname(__file__), "mix-sfx.py"), cues, mudo, leito], check=True, capture_output=True)
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", leito, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
ev = [(c["_"][:28], c["t"]) for c in json.load(open(cues))["cues"] if c.get("_") and c.get("fim") is None][:maxn]
cols = 4; rows = (len(ev) + cols - 1) // cols
fig, axs = plt.subplots(rows, cols, figsize=(16, 4.4 * rows))
for ax in axs.flat: ax.axis("off")
for ax, (n, t) in zip(axs.flat, ev):
    png = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t + 0.05:.2f}", "-i", vid, "-frames:v", "1", "-vf", "scale=270:-1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    ax.imshow(np.array(Image.open(io.BytesIO(png))), extent=[0, 1, 0.28, 1.0], aspect="auto")
    seg = a[max(0, int((t - 1) * 8000)):int((t + 1.5) * 8000)]; x = np.linspace(0, 1, len(seg))
    ax.fill_between(x, 0.14 - seg * 0.3, 0.14 + seg * 0.3, color="#1d4f91", lw=0); ax.axvline(0.4, color="#e33", lw=2)
    ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_title(f"{n}  {t:.2f}s", fontsize=11)
plt.tight_layout(); plt.savefig(out, dpi=70); print("ok", out, len(ev), "eventos")
