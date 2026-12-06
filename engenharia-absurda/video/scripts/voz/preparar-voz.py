"""Trata o take escolhido e gera os tempos das palavras para a legenda.
Uso: python3 scripts/voz/preparar-voz.py <take.wav> <pasta-public-do-video>   (ex.: public/torres2)
Saídas: <pasta>/voz.wav (48 kHz, ~−14 LUFS, 0,3 s de respiro, 0,9 s de folga no fim) e <pasta>/palavras.json
([{w, a, b}] em segundos). Confira a 1ª palavra à mão (o alinhador tende a pô-la em 0,00 s)."""
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
take, pasta = sys.argv[1], sys.argv[2].rstrip("/")
tmp = f"{pasta}/_limpo.wav"
# corta silêncio do começo/fim, limpa e nivela
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", take, "-af",
  "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
  "highpass=f=70,lowpass=f=15000,afade=t=in:d=0.012,adelay=300:all=1,apad=pad_dur=0.9,loudnorm=I=-14.3:TP=-1.5:LRA=7,aresample=48000",
  tmp], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "pcm_s16le", f"{pasta}/voz.wav"], check=True)
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{pasta}/voz.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
W = WhisperModel("small", device="cpu", compute_type="int8")   # baixa do Hugging Face na 1ª vez
seg, _ = W.transcribe(a, language="pt", word_timestamps=True, beam_size=5)
pal = [{"w": w.word.strip(), "a": round(w.start, 2), "b": round(w.end, 2)} for s in seg for w in s.words]
json.dump(pal, open(f"{pasta}/palavras.json", "w"), ensure_ascii=False, indent=0)
subprocess.run(["rm", "-f", tmp])
print(f"{pasta}/voz.wav {len(a)/16000:.1f}s · {len(pal)} palavras · confira: {pal[:3]}")
