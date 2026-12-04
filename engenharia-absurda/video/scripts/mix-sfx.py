"""Mixa efeitos sonoros por baixo da narração de um vídeo pronto (vídeo copiado, só o áudio muda).
Uso: python3 scripts/mix-sfx.py <cues.json> <entrada.mp4> <saida.mp4>
cues: {"dir": "public/vasa/sfx", "cues": [{"s": nome, "t": início, "fim": fim?, "alvo": LUFS, "fi": fade-in, "fo": fade-out, "ss": início no arquivo}]}
Cada efeito é nivelado ao seu alvo (LUFS) e o leito inteiro abaixa sozinho quando a voz fala (sidechain)."""
import json, subprocess, sys, re
cfg = json.load(open(sys.argv[1])); src, out = sys.argv[2], sys.argv[3]
def lufs(f):
    r = subprocess.run(["ffmpeg", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
ins, fl, labels = ["-i", src], [], []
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
    labels.append(f"[c{i}]")
n = len(labels)
fl.append(f'{"".join(labels)}amix=inputs={n}:normalize=0:duration=longest[bed]')
fl.append('[0:a]aresample=48000,volume=1.0dB,asplit=2[voz][key]')
fl.append('[bed][key]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=350:makeup=1[duck]')
fl.append('[voz][duck]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:attack=5:release=50:level=false[a]')
cmd = ["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[a]",
       "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True); print("ok", out)
