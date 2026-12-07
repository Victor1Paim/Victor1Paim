"""Monta um vídeo da Tia Rose: planos (com a voz já sincronizada) + legenda palavra a palavra + efeitos + trilha.
Uso: python3 montar.py <plano.json> <saida.mp4>
plano.json: {"planos":[{"arquivo":..,"ini":s,"fim":s}], "efeitos":[{"arquivo":..,"t":s,"db":-6}], "trilha":{"arquivo":..,"db":-26},
             "selo":{"texto":"demonstração ilustrativa","ini":0,"fim":4}, "fonte":"<pasta com Montserrat-ExtraBold.ttf>",
             "destaques":["SETE", ...]}
Legenda: tempos pelo faster-whisper na voz final; blocos de até 3 palavras; palavra falada em mostarda (#E8B030)."""
import sys, json, subprocess, os, tempfile, numpy as np
from faster_whisper import WhisperModel
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; tmp = tempfile.mkdtemp()
W_, H_ = 1080, 1920
# 1) cortar e padronizar os planos
partes = []
for i, p in enumerate(cfg["planos"]):
    f = f"{tmp}/p{i}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(p["ini"]), "-to", str(p["fim"]), "-i", p["arquivo"],
        "-vf", f"scale={W_}:{H_}:force_original_aspect_ratio=increase,crop={W_}:{H_},fps=30,setsar=1",
        "-af", "aresample=48000", "-ac", "2", "-c:v", "libx264", "-crf", "16", "-c:a", "pcm_s16le", f], check=True)
    partes.append(f)
open(f"{tmp}/l.txt", "w").write("".join(f"file '{x}'\n" for x in partes))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/l.txt", "-c", "copy", f"{tmp}/base.mkv"], check=True)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{tmp}/base.mkv"]))
# 2) palavras da voz final
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{tmp}/base.mkv", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
pal = [(w.word.strip(), w.start, w.end) for s in WhisperModel("small", device="cpu", compute_type="int8").transcribe(a, language="pt", word_timestamps=True)[0] for w in s.words]
json.dump(pal, open(out.rsplit(".", 1)[0] + "-palavras.json", "w"), ensure_ascii=False)
# 3) legenda ASS (blocos de até 3 palavras, quebra em pontuação)
def ts(t): t = max(0, t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
blocos, cur = [], []
for w in pal:
    cur.append(w)
    if len(cur) == 3 or w[0][-1:] in ".?!,": blocos.append(cur); cur = []
if cur: blocos.append(cur)
dest = [d.upper() for d in cfg.get("destaques", [])]
ev = []
for bi, b in enumerate(blocos):
    prox = blocos[bi + 1][0][1] if bi + 1 < len(blocos) else 1e9
    for k, (w, s, e) in enumerate(b):
        fim = b[k + 1][1] if k + 1 < len(b) else min(e + 0.25, prox)
        txt = " ".join(("{\\c&H30B0E8&}" + x.upper() + "{\\c&HFFFFFF&}") if j == k else x.upper() for j, (x, _, _) in enumerate(b))
        ev.append(f"Dialogue: 0,{ts(s)},{ts(fim)},Leg,,0,0,0,,{{\\fad(0,0)}}{txt}")
selo = cfg.get("selo")
if selo: ev.append(f"Dialogue: 1,{ts(selo['ini'])},{ts(selo['fim'])},Selo,,0,0,0,,{selo['texto']}")
ass = f"""[Script Info]
PlayResX: {W_}
PlayResY: {H_}
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Leg,Montserrat ExtraBold,78,&H00FFFFFF,&H00FFFFFF,&H00141217,&H64000000,0,0,0,0,100,100,0,0,1,7,3,2,80,80,640,1
Style: Selo,Montserrat ExtraBold,38,&H00FFFFFF,&H00FFFFFF,&H00141217,&H96000000,0,0,0,0,100,100,1,0,3,10,0,7,40,40,150,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n"
open(f"{tmp}/leg.ass", "w").write(ass)
# 4) mixagem: voz (áudio dos planos) + efeitos + trilha com ducking leve
ins = ["-i", f"{tmp}/base.mkv"]; fl = []; mix = ["[0:a]volume=1.0[v]"]; labs = ["[v]"]
for i, e in enumerate(cfg.get("efeitos", []), 1):
    ins += ["-i", e["arquivo"]]; d = int(e["t"] * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={e.get('db', -8)}dB,adelay={d}|{d}[e{i}]"); labs.append(f"[e{i}]")
if cfg.get("trilha"):
    n = len(cfg.get("efeitos", [])) + 1; t = cfg["trilha"]
    ins += ["-stream_loop", "-1", "-i", t["arquivo"]]
    fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},volume={t.get('db', -26)}dB,afade=t=in:d=0.4,afade=t=out:st={dur-0.8}:d=0.8[tr]"); labs.append("[tr]")
filt = ";".join(mix + fl + [f"{''.join(labs)}amix=inputs={len(labs)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]"])
fonte = cfg.get("fonte", ".")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", filt + f";[0:v]subtitles={tmp}/leg.ass:fontsdir={fonte}[vo]",
    "-map", "[vo]", "-map", "[a]", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
    "-movflags", "+faststart", "-t", str(dur), out], check=True)
print("ok", out, f"{dur:.1f}s", len(pal), "palavras")
