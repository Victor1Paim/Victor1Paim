#!/usr/bin/env python3
"""Monta o Reel do Seu Tião: clipes do Muse (sem áudio) + falas do Gemini no tempo da boca + legenda palavra a palavra
+ palavra gigante + selo da palavra-chave + efeitos + trilha, -14 LUFS, 1080x1920.

  python3 scripts/montar.py posts/<post>          -> posts/<post>/final.mp4 (+ final-palavras.json, capa.jpg)

Por clipe no post.json:
  "corte": 1.0      segundos cortados do início (o respiro pedido ao Muse)
  "usar": 5.2       quanto usar depois do corte (padrão: fala + 0,5 s; sem fala: dur - 1,5)
  "atraso": 0.0     ajuste fino da voz contra a boca (±0,2 s)
  "tela": [{"texto": "CIRCULAÇÃO", "em": 0.3, "dur": 1.6, "tipo": "gigante"|"cta"|"selo"}]
Efeitos: "sfx": [{"nome", "clipe", "em", "db"}] (arquivos em sfx/, gerados pelo sfx.py). Trilha: "trilha": {"nome","db"}.
Fonte: Montserrat ExtraBold em assets/fontes/ (o preparar.sh baixa)."""
import json, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, duracao  # noqa: E402

W, H = 1080, 1920
AMARELO, VERMELHO = "&H0030C2F2&", "&H002E26B3&"   # #F2C230 e #B3262E em BGR do ASS


def run(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def palavras(wav, idioma="pt"):
    try:
        from faster_whisper import WhisperModel
        segs = WhisperModel("small", device="cpu", compute_type="int8").transcribe(str(wav), language=idioma, word_timestamps=True)[0]
        return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    except ImportError:
        import whisper
        r = whisper.load_model("small").transcribe(str(wav), language=idioma, word_timestamps=True, fp16=False)
        return [(w["word"].strip(), w["start"], w["end"]) for s in r["segments"] for w in s.get("words", [])]


def ts(t):
    t = max(0, t); return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def main(post):
    post = Path(post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    durs = json.loads((post / "audio" / "duracoes.json").read_text()) if (post / "audio" / "duracoes.json").exists() else {}
    # conferência obrigatória ANTES de montar: toda fala sem tique/corte e com as palavras certas
    import conferir_audio as ca
    ruins = []
    for c in p["clipes"]:
        if c.get("fala"):
            ok, probs, pct, _ = ca.conferir(post / "audio" / f"{c['fala']['id']}.wav", c["fala"]["texto"], p.get("idioma", "pt"))
            if not ok:
                ruins.append(f"{c['fala']['id']}: " + "; ".join(probs))
    if ruins and "--forcar" not in sys.argv:
        sys.exit("Falas reprovadas (regere com voz.py gerar --so <id>):\n  " + "\n  ".join(ruins))
    tmp = Path(tempfile.mkdtemp())
    partes, inicio, t = [], {}, 0.0
    vozes, telas = [], []
    for i, c in enumerate(p["clipes"]):
        arq = post / "cenas" / f"{c['id']}.mp4"
        if not arq.exists():
            sys.exit(f"falta {arq.relative_to(PROJ)} (gere no Muse)")
        corte = c.get("corte", 1.0)
        fala = c.get("fala"); fd = durs.get(fala["id"]) if fala else None
        usar = c.get("usar") or ((fd + 0.5) if fd else max(1.5, c.get("dur", 6) - 1.5))
        usar = min(usar, duracao(arq) - corte)
        out = tmp / f"c{i}.mp4"
        run("-ss", str(corte), "-t", f"{usar:.3f}", "-i", str(arq), "-an", "-vf",
            f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps=30,setsar=1",
            "-c:v", "libx264", "-crf", "16", str(out))
        partes.append(out); inicio[c["id"]] = t
        if fala and fd:
            vozes.append((post / "audio" / f"{fala['id']}.wav", t + c.get("atraso", 0.0)))
        for x in c.get("tela", []):
            telas.append({**x, "t": t + x.get("em", 0)})
        t += usar
    total = t
    (tmp / "l.txt").write_text("".join(f"file '{x}'\n" for x in partes))
    run("-f", "concat", "-safe", "0", "-i", str(tmp / "l.txt"), "-c", "copy", str(tmp / "base.mp4"))
    # trilha de voz
    ins, fl = [], []
    for k, (wav, em) in enumerate(vozes):
        ins += ["-i", str(wav)]; d = int(em * 1000)
        fl.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{k}]")
    run(*ins, "-filter_complex", ";".join(fl) + ";" + "".join(f"[v{k}]" for k in range(len(vozes))) +
        f"amix=inputs={len(vozes)}:normalize=0,apad,atrim=0:{total:.3f}[a]", "-map", "[a]", str(tmp / "voz.wav"))
    pal = palavras(tmp / "voz.wav", p.get("idioma", "pt"))
    (post / "final-palavras.json").write_text(json.dumps(pal, ensure_ascii=False))
    # legenda ASS
    blocos, cur = [], []
    for w in pal:
        cur.append(w)
        if len(cur) == 3 or w[0][-1:] in ".?!,": blocos.append(cur); cur = []
    if cur: blocos.append(cur)
    ev = []
    for bi, b in enumerate(blocos):
        prox = blocos[bi + 1][0][1] if bi + 1 < len(blocos) else 1e9
        for k, (w, s, e) in enumerate(b):
            fim = b[k + 1][1] if k + 1 < len(b) else min(e + 0.25, prox)
            txt = " ".join((f"{{\\c{AMARELO}}}" + x.upper() + "{\\c&HFFFFFF&}") if j == k else x.upper() for j, (x, _, _) in enumerate(b))
            ev.append(f"Dialogue: 0,{ts(s)},{ts(fim)},Leg,,0,0,0,,{txt}")
    for x in telas:
        fim = ts(x["t"] + x.get("dur", 1.5))
        if x.get("tipo") == "cta":
            ev.append(f"Dialogue: 2,{ts(x['t'])},{fim},Cta,,0,0,0,,{{\\t(0,250,\\fscx112\\fscy112)\\t(250,500,\\fscx100\\fscy100)}}{x['texto']}")
        elif x.get("tipo") == "selo":
            ev.append(f"Dialogue: 2,{ts(x['t'])},{fim},Selo,,0,0,0,,{x['texto']}")
        else:
            ev.append(f"Dialogue: 2,{ts(x['t'])},{fim},Big,,0,0,0,,{{\\fscx60\\fscy60\\t(0,160,\\fscx106\\fscy106)\\t(160,260,\\fscx100\\fscy100)}}{x['texto']}")
    ass = f"""[Script Info]
PlayResX: {W}
PlayResY: {H}
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Leg,Montserrat ExtraBold,76,&H00FFFFFF,&H00FFFFFF,&H00141217,&H64000000,0,0,0,0,100,100,0,0,1,7,3,2,80,80,640,1
Style: Big,Montserrat ExtraBold,170,{AMARELO},&H00FFFFFF,&H00141217,&H64000000,0,0,0,0,100,100,0,0,1,10,4,5,40,40,0,1
Style: Cta,Montserrat ExtraBold,120,&H00CFE7F3&,&H00FFFFFF,{VERMELHO},&H00000000,0,0,0,0,100,100,2,0,3,22,0,5,60,60,0,1
Style: Selo,Montserrat ExtraBold,34,&H00FFFFFF,&H00FFFFFF,&H00141217,&H96000000,0,0,0,0,100,100,1,0,3,10,0,7,40,40,150,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n"
    (tmp / "leg.ass").write_text(ass, encoding="utf-8")
    # mixagem final
    ins = ["-i", str(tmp / "base.mp4"), "-i", str(tmp / "voz.wav")]; fl = ["[1:a]volume=1.0[v]"]; labs = ["[v]"]
    n = 2
    for e in p.get("sfx", []):
        if e.get("clipe") not in inicio:
            continue
        arq = post / "sfx" / f"{e['nome']}.mp3"
        if not arq.exists():
            print("aviso: falta sfx", arq.name); continue
        d = int((inicio[e["clipe"]] + e.get("em", 0)) * 1000)
        ins += ["-i", str(arq)]
        fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={e.get('db', -10)}dB,adelay={d}|{d}[e{n}]"); labs.append(f"[e{n}]"); n += 1
    tr = p.get("trilha")
    if tr and (post / "sfx" / f"{tr.get('nome', 'trilha')}.mp3").exists():
        ins += ["-stream_loop", "-1", "-i", str(post / "sfx" / f"{tr.get('nome', 'trilha')}.mp3")]
        fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total:.3f},volume={tr.get('db', -27)}dB,"
                  f"afade=t=in:d=0.4,afade=t=out:st={max(0, total - 0.8):.3f}:d=0.8[tr]"); labs.append("[tr]")
    fontes = PROJ / "assets" / "fontes"
    filt = ";".join(fl + [f"{''.join(labs)}amix=inputs={len(labs)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.84:level=false[a]",
                          f"[0:v]subtitles={tmp / 'leg.ass'}:fontsdir={fontes}[vo]"])
    final = post / "final.mp4"
    run(*ins, "-filter_complex", filt, "-map", "[vo]", "-map", "[a]", "-c:v", "libx264", "-crf", "17", "-preset", "slow",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-t", f"{total:.3f}", str(final))
    run("-ss", str(min(1.0, total / 3)), "-i", str(final), "-frames:v", "1", "-q:v", "2", str(post / "capa.jpg"))
    ok, probs, _, _ = ca.conferir(final, final=True)
    print(f"ok {final} {total:.1f}s, {len(pal)} palavras")
    print("Conferência do vídeo final:", "APROVADO (sem tique/corte)" if ok else "REPROVADO: " + "; ".join(probs))


if __name__ == "__main__":
    main(sys.argv[1])  # --forcar monta mesmo com fala reprovada (só para teste)
