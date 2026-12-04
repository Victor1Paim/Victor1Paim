"""Mixa efeitos sonoros por baixo da narração de um vídeo pronto (vídeo copiado, só o áudio muda).
Uso: python3 scripts/mix-sfx.py <cues.json> <entrada.mp4> <saida.mp4>
cues: {"dir": "public/vasa/sfx", "cues": [{"s": nome, "t": início, "fim": fim?, "alvo": LUFS, "fi": fade-in, "fo": fade-out, "ss": início no arquivo}]}
Cada efeito é nivelado ao seu alvo (LUFS) e o leito inteiro abaixa sozinho quando a voz fala (sidechain).
Efeito de DESTAQUE ("destaque": true; opcional "baixa": dB, padrão −9; "segura": s depois do pico, padrão 0,5):
não passa pelo sidechain e, em vez disso, a VOZ abaixa (rampa de 80 ms antes do pico), o estrondo passa inteiro e a
voz volta em 250 ms. Usar em pausas ou no fim de frase, 1–3 por vídeo (explosão, estrondo, impacto da virada)."""
import json, subprocess, sys, re
import numpy as np
cfg = json.load(open(sys.argv[1])); src, out = sys.argv[2], sys.argv[3]
def lufs(f):
    r = subprocess.run(["ffmpeg", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
def pico(f):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    e = np.sqrt(np.mean(a[: len(a) // 80 * 80].reshape(-1, 80) ** 2, axis=1)); return float(e.argmax()) / 100
ins, fl, labels, destaques, janelas = ["-i", src], [], [], [], []
cache = {}
for i, c in enumerate(cfg["cues"], 1):
    f = f'{cfg["dir"]}/{c["s"]}.mp3'
    if f not in cache: cache[f] = (lufs(f), dur(f))
    L, D = cache[f]
    fim = c.get("fim"); ss = c.get("ss", 0)
    length = (fim - c["t"]) if fim else D - ss
    ins += (["-stream_loop", "-1"] if fim and length > D - ss else []) + ["-i", f]
    g = c["alvo"] - L
    fo = c.get("fo", 0.4)
    fl.append(f'[{i}:a]atrim={ss}:{ss+length},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,'
              f'volume={g:.2f}dB,afade=t=in:d={max(0.005, c.get("fi", 0.15))},afade=t=out:st={max(0,length-fo):.2f}:d={max(0.005, fo)},'
              f'adelay={int(c["t"]*1000)}:all=1[c{i}]')
    if c.get("destaque"):
        destaques.append(f"[c{i}]")
        pk = c["t"] + max(0.0, pico(f) - ss)
        janelas.append((pk - 0.15, pk + c.get("segura", 0.5), 10 ** (c.get("baixa", -9) / 20)))
    else:
        labels.append(f"[c{i}]")
n = len(labels)
if n == 0:  # só destaques: um leito mudo para manter a mesma cadeia
    fl.append("anullsrc=r=48000:cl=stereo,atrim=0:1[bed]")
else:
    fl.append(f'{"".join(labels)}amix=inputs={n}:normalize=0:duration=longest[bed]')
# envelope da voz: em cada destaque, desce até g (rampa 80 ms) e volta (250 ms)
env = "1"
for a, b, g in janelas:
    r = f"clip((t-{a - 0.08:.3f})/0.08,0,1)*clip(({b + 0.25:.3f}-t)/0.25,0,1)"
    env = f"min({env},1-{1 - g:.3f}*{r})"
fl.append(f"[0:a]aresample=48000,volume=1.0dB,volume='{env}':eval=frame,asplit=2[voz][key]")
fl.append('[bed][key]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=350:makeup=1[duck]')
if destaques:
    fl.append(f'{"".join(destaques)}amix=inputs={len(destaques)}:normalize=0:duration=longest[hi]')
    fl.append('[voz][duck][hi]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.84:attack=5:release=50:level=false[a]')
else:
    fl.append('[voz][duck]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:attack=5:release=50:level=false[a]')
cmd = ["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[a]",
       "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True); print("ok", out)
