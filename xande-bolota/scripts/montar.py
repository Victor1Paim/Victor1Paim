#!/usr/bin/env python3
"""Monta a base de uma história do Xande e Bolota (vídeo + áudio, sem legenda) e gera legendas.json.

Uso (de dentro de xande-bolota/):
  python3 scripts/montar.py historias/01-dragao-pum-estrela XANDE_DIR
XANDE_DIR = pasta com as gravações do Xande já cortadas (<id>.wav). Fica FORA do git (voz real de criança).

Saídas (fora do git): <hist>/video/base.mp4 e <hist>/video/legendas.json
Cada cena dura o tempo das falas; o clipe do Higgsfield é desacelerado (até 1,35x) e, se ainda faltar,
congela o último quadro. Transição: dissolve de 0,6 s. Música com ducking sob as vozes.
"""
import json, subprocess, sys, re
from pathlib import Path

H = Path(sys.argv[1]); XD = Path(sys.argv[2])
OUT = H / "video"; TMP = OUT / "tmp"; TMP.mkdir(parents=True, exist_ok=True)
X = 0.6          # dissolve entre cenas
LEAD = 0.35      # respiro antes da 1ª fala da cena
TAIL = 0.45      # respiro depois da última fala (antes do dissolve)
W, Hh, FPS = 1920, 1080, 30
SFX_VOL = {"vento": 0.35, "toc": 0.9, "estrelas": 0.55, "puf": 0.7, "piscadas": 0.6}

# Legendas: o que o Xande diz nas gravações (None = sem legenda)
XANDE_TXT = {"11": "Aaaah!", "02": "Um dragão? De verdade? Então... você cospe fogo?", "12": "Aaaaaah!",
             "10r": None, "06": "Você é um dragão que solta pum de estrela!", "07": "Desculpa, dona Lua!",
             "08": "Eu sou especial e muito engraçado!", "09": "Você volta amanhã?"}


def sh(*a):
    subprocess.run(a, check=True)


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                                capture_output=True, text=True).stdout)


def fala_wav(src, dst, vol=1.0, aparar=True):
    """Converte para wav 44.1k mono, apara silêncio das pontas (falas)."""
    ap = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse," if aparar else ""
    sh("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-af", f"{ap}volume={vol}",
       "-ac", "1", "-ar", "44100", str(dst))
    return dst


def grupos(txt, maxw=6):
    """Quebra o texto em grupos de até maxw palavras, preferindo pontuação."""
    ws = txt.split(); out, cur = [], []
    for w in ws:
        cur.append(w)
        if len(cur) >= maxw or (re.search(r"[.!?…:]$", w) and len(cur) >= 2) or (w.endswith(",") and len(cur) >= 4):
            out.append(" ".join(cur)); cur = []
    if cur:
        if out and len(cur) <= 2 and len(out[-1].split()) + len(cur) <= maxw + 1: out[-1] += " " + " ".join(cur)
        else: out.append(" ".join(cur))
    return out


falas = json.load(open(H / "falas.json"))
quadros = [q for q in falas if not q.startswith("_")]
cenas, legendas = [], []
t0 = 0.0
for k, q in enumerate(quadros):
    # 1) áudio da cena: segmentos em sequência
    pos = LEAD; itens = []
    for i, (who, ref, pausa) in enumerate(falas[q]):
        if who == "sfx":
            src = H / f"audio/sfx/{ref}.mp3"
            w = fala_wav(src, TMP / f"{q}_{i}.wav", SFX_VOL.get(ref, 0.6), aparar=False); d = dur(w)
            # efeitos não empurram a fala inteira: o vento fica por baixo
            itens.append((w, pos)); pos += (0 if ref == "vento" else d * 0.8) + pausa
            continue
        src = XD / f"{ref}.wav" if who == "xande" else H / f"audio/falas/{q}_{i}.mp3"
        w = fala_wav(src, TMP / f"{q}_{i}.wav", 1.15 if who == "xande" else 1.0); d = dur(w)
        itens.append((w, pos))
        txt = XANDE_TXT.get(ref) if who == "xande" else ref
        if txt:
            gs = grupos(txt); tot = sum(len(g) for g in gs); s = pos
            for g in gs:
                e = s + d * len(g) / tot
                legendas.append({"start": round(t0 + s, 2), "end": round(t0 + e, 2), "text": g, "who": who}); s = e
        pos += d + pausa
    D = max(pos + TAIL + X, 4.0)
    if k == len(quadros) - 1: D += 2.0  # final mais longo
    cenas.append((q, D, itens, t0))
    t0 += D - X

total = t0 + X
print("duração total", round(total, 1), "s")

# 2) vídeo de cada cena com duração exata D
for q, D, _, _ in cenas:
    c = H / f"clipes/{q}.mp4"; C = dur(c)
    f = min(max(D / C, 1.0), 1.35)
    vf = (f"setpts={f:.4f}*PTS,fps={FPS},scale={W}:-2:flags=lanczos,crop={W}:{Hh},"
          f"tpad=stop_mode=clone:stop_duration={max(D - C * f, 0) + 0.2:.2f},trim=duration={D:.3f},setpts=PTS-STARTPTS,format=yuv420p")
    sh("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(c), "-an", "-vf", vf, "-c:v", "libx264", "-preset", "fast", "-crf", "16",
       str(TMP / f"v{q}.mp4"))

# 3) dissolves encadeados
ins, fc, last, off = [], [], "0:v", 0.0
for k, (q, D, _, _) in enumerate(cenas):
    ins += ["-i", str(TMP / f"v{q}.mp4")]
for k in range(1, len(cenas)):
    off += cenas[k - 1][1] - X
    fc.append(f"[{last}][{k}:v]xfade=transition=fade:duration={X}:offset={off:.3f}[x{k}]"); last = f"x{k}"
fc.append(f"[{last}]fade=t=in:st=0:d=1.2,fade=t=out:st={total - 2.5:.2f}:d=2.5[vout]")
sh("ffmpeg", "-nostdin", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fc), "-map", "[vout]",
   "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", str(TMP / "video.mp4"))

# 4) áudio: vozes/efeitos no tempo + música com ducking
ains, af, labs = [], [], []
n = 0
for q, D, itens, ts in cenas:
    for w, p in itens:
        ains += ["-i", str(w)]; ms = int((ts + p) * 1000)
        af.append(f"[{n}:a]adelay={ms}|{ms},apad=whole_dur={total:.2f}[a{n}]"); labs.append(f"[a{n}]"); n += 1
af.append(f"{''.join(labs)}amix=inputs={n}:normalize=0:duration=longest,atrim=0:{total:.2f}[voz]")
ains += ["-i", str(H / "audio/musica.mp3")]
af.append(f"[{n}:a]aloop=loop=-1:size=2e9,atrim=0:{total:.2f},volume=0.22,afade=t=in:d=2,afade=t=out:st={total - 6:.2f}:d=6[mus]")
af.append("[voz]asplit=2[voz1][sc]")
af.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[musd]")
af.append("[voz1][musd]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]")
sh("ffmpeg", "-nostdin", "-v", "error", "-y", *ains, "-filter_complex", ";".join(af), "-map", "[aout]",
   "-ar", "48000", "-ac", "2", str(TMP / "audio.wav"))

sh("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(TMP / "video.mp4"), "-i", str(TMP / "audio.wav"),
   "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(OUT / "base.mp4"))
json.dump({"duracao": round(total, 2), "legendas": legendas}, open(OUT / "legendas.json", "w"), ensure_ascii=False, indent=1)
print("ok", OUT / "base.mp4", len(legendas), "legendas")
