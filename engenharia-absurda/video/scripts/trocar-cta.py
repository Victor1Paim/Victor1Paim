"""Troca a fala do CTA no fim de uma voz pronta: corta a voz em <corte> s (fade 50 ms), normaliza o take novo como a voz
(−14,3 LUFS, pico −1,5 dBTP) e o põe em <inicio> s; 0,9 s de respiro no fim. Depois realinha as palavras do trecho novo.
Uso: python3 scripts/trocar-cta.py <voz.wav> <take.wav> <corte> <inicio> <palavras.json>"""
import sys, subprocess, json, re, numpy as np, tempfile, os
from faster_whisper import WhisperModel
voz, take, corte, inicio, pal = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
SR = 48000
rd = lambda f, extra=[]: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, *extra, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout, np.float32).copy()
t = rd(take); e = np.sqrt(np.convolve(t**2, np.ones(480) / 480, "same")); th = e.max() * 10 ** (-40 / 20)
on = np.argmax(e > th) / SR; off = (len(e) - np.argmax(e[::-1] > th)) / SR
tmp = tempfile.mktemp(suffix=".wav"); d = off - on + 0.05
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, on - 0.005):.3f}", "-t", f"{d:.3f}", "-i", take, "-af",
    f"highpass=f=70,lowpass=f=15000,afade=t=in:d=0.012,afade=t=out:st={d - 0.1:.3f}:d=0.09,apad=pad_dur=1,loudnorm=I=-14.3:TP=-1.5:LRA=7,aresample={SR}", "-ac", "1", tmp], check=True)
seg = rd(tmp)[: int(d * SR)]; os.remove(tmp)
old = rd(voz); cut = int(corte * SR); f3 = int(0.05 * SR); head = old[:cut].copy(); head[-f3:] *= np.linspace(1, 0, f3)
st = int(inicio * SR); out = np.zeros(st + len(seg) + int(0.9 * SR), np.float32); out[:cut] = head; out[st:st + len(seg)] = seg
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", voz], input=out.tobytes(), check=True)
print(f"voz: {len(out) / SR:.3f} s · pico {20 * np.log10(np.abs(out).max()):.2f} dBFS")
a = rd(voz, ["-ss", f"{inicio - 0.15:.2f}"])[::3]
m = WhisperModel("small", compute_type="int8")
ws = [w for s in m.transcribe(a, language="pt", word_timestamps=True)[0] for w in s.words]
novo = [{"w": w.word.strip(), "a": round(inicio - 0.15 + w.start, 2), "b": round(inicio - 0.15 + w.end, 2)} for w in ws]
novo[0]["a"] = max(novo[0]["a"], inicio)
velho = [x for x in json.load(open(pal)) if x["a"] < corte]
json.dump(velho + novo, open(pal, "w"), ensure_ascii=False, indent=0)
print(" ".join(f"{x['w']}@{x['a']}" for x in novo))
