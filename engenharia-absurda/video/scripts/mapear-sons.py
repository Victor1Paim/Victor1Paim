"""Mapeia eventos sonoros (transientes/whooshes) de um vídeo de referência. Uso: eventos.py <wav> <saida.json>"""
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1], sys.argv[2]
a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",wav,"-ac","1","-ar","22050","-f","f32le","-"],capture_output=True).stdout, np.float32)
sr, hop, n = 22050, 256, 2048
win = np.hanning(n); fr = np.lib.stride_tricks.sliding_window_view(a, n)[::hop] * win
S = np.abs(np.fft.rfft(fr, axis=1)); fq = np.fft.rfftfreq(n, 1/sr); t = np.arange(len(S)) * hop / sr
lS = np.log1p(S * 10)
flux = np.maximum(0, np.diff(lS, axis=0)).sum(1); flux = np.r_[0, flux]
k = int(0.5 * sr / hop); base = np.convolve(flux, np.ones(k)/k, "same")
nov = flux - 1.5 * base
# voz: palavras do whisper
W = WhisperModel("small", device="cpu", compute_type="int8")
a16 = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",wav,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
pal = [(w.start, w.end, w.word) for s in W.transcribe(a16, language="pt", word_timestamps=True)[0] for w in s.words]
voz = np.zeros(len(t), bool)
for s0, s1, _ in pal: voz[(t >= s0) & (t <= s1)] = True
ev = []; ult = -1
thr = np.percentile(nov, 97)
for i in np.argsort(-nov):
    if nov[i] < thr: break
    if any(abs(t[i] - e["t"]) < 0.25 for e in ev): continue
    j = slice(i, min(len(S), i + int(0.6 * sr / hop)))
    spec = S[j].mean(0); E = (S[j]**2).sum(1)
    cen = float((spec * fq).sum() / spec.sum())
    low = float(spec[fq < 200].sum() / spec.sum()); high = float(spec[fq > 4000].sum() / spec.sum())
    dur = float((E > E.max() * 0.1).sum() * hop / sr)
    tipo = "impacto/boom" if low > 0.35 else "whoosh/ar" if high > 0.25 and dur > 0.25 else "estalo/clique" if dur < 0.12 else "pop/tonal" if cen < 2500 else "brilho/chime"
    ev.append({"t": round(float(t[i]), 2), "forca": round(float(nov[i]), 1), "centroide": round(cen), "graves": round(low, 2), "agudos": round(high, 2), "dur": round(dur, 2), "sob_voz": bool(voz[i]), "tipo": tipo})
ev.sort(key=lambda e: e["t"])
json.dump({"duracao": round(len(a)/sr, 1), "eventos": ev, "palavras": [[round(x, 2), round(y, 2), w] for x, y, w in pal]}, open(out, "w"), ensure_ascii=False, indent=0)
dd = len(a)/sr
print(out, len(ev), "eventos", f"{10*len(ev)/dd:.1f}/10s", {k: sum(e["tipo"] == k for e in ev) for k in set(e["tipo"] for e in ev)})
