#!/usr/bin/env python3
"""Vídeo "LOUSA" (16/12): quadro negro com giz animado (texto escrito, círculos, setas, riscos) sincronizado com a voz.
Uso: python3 scripts/montar_lousa.py posts/<post>
lousa.json: {"passos": [{"fala": "p1", "el": [{"t":"texto","x":120,"y":400,"s":90,"c":"a","txt":"..."}, {"t":"circulo",...}], "apaga": false}], "respiro": 0.35}
Cada passo: a fala toca e os elementos do passo são escritos um após o outro ao longo da fala (giz ~0,7 s cada).
"apaga": true limpa a lousa antes do passo. Cores: b branco, a amarelo, r rosa, z azul, v verde.
"""
import json, os, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_quiz import SR, FPS, sh, dur  # noqa: E402

PROJ = Path(__file__).resolve().parents[1]
W, H = 1080, 1920


def main(pasta):
    post = (PROJ / pasta).resolve(); cfg = json.loads((post / "lousa.json").read_text())
    v = post / "video"; v.mkdir(exist_ok=True); q = v / "quadros"; q.mkdir(exist_ok=True)
    aud = lambda i: post / "audio" / f"{i}.wav"
    # cada elemento: (tela, índice na tela, início, fim da escrita)
    telas, eventos, sons, t = [[]], [], [], 0.4
    for ps in cfg["passos"]:
        if ps.get("apaga") and telas[-1]:
            eventos.append(("apaga", t)); telas.append([])
        d = dur(aud(ps["fala"])); sons.append((aud(ps["fala"]), t))
        n = len(ps["el"]); giz = min(0.8, max(0.35, d / max(n, 1) * 0.6))
        for j, e in enumerate(ps["el"]):
            ini = t + (d * j / n if n > 1 else 0) * 0.85
            telas[-1].append(e); eventos.append(("el", len(telas) - 1, len(telas[-1]) - 1, ini, ini + giz))
        t += d + cfg.get("respiro", 0.35)
    total = t + 0.8
    print(f"  duração: {total:.1f} s")

    def estado(x):
        tela, k, p = 0, 0, 1.0
        for ev in eventos:
            if ev[0] == "apaga":
                if x >= ev[1]:
                    tela, k, p = tela + 1, 0, 1.0
                continue
            _, ti, i, a, b = ev
            if ti != tela:
                continue
            if x >= b:
                k, p = i + 1, 0.0
            elif x >= a:
                k, p = i, round((x - a) / (b - a) * 10) / 10
        return {"tela": tela, "k": k, "p": p}
    passo = 1 / 15; segs = []
    for i in range(int(total / passo) + 1):
        e = estado(i * passo); key = json.dumps(e, sort_keys=True)
        if segs and segs[-1][0] == key:
            segs[-1][2] += passo
        else:
            segs.append([key, e, passo])
    unicos = {}
    for key, _, _ in segs:
        unicos.setdefault(key, f"c{len(unicos):04d}")
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/opt/pw-browsers/chromium"))
        pg = nav.new_page(viewport={"width": W, "height": H})
        pg.goto((PROJ / "templates" / cfg.get("template", "lousa.html")).as_uri()); pg.wait_for_function("window.fontesOk === true")
        for key, nome in unicos.items():
            e = json.loads(key)
            pg.evaluate("d => window.DADOS = d", {"elementos": telas[e["tela"]]})
            pg.evaluate("s => window.render(s)", e); pg.screenshot(path=str(q / f"{nome}.png"))
        pg.evaluate("d => window.DADOS = d", {"elementos": telas[0]})
        pg.evaluate("s => window.render(s)", {"k": len(telas[0]), "p": 0}); pg.screenshot(path=str(v / "capa.png"))
        nav.close()
    lista = v / "cenas.txt"
    with open(lista, "w") as f:
        for key, _, d in segs:
            f.write(f"file '{q / (unicos[key] + '.png')}'\nduration {d:.4f}\n")
        f.write(f"file '{q / (unicos[segs[-1][0]] + '.png')}'\n")
    mudo = v / "_mudo.mp4"
    sh("-f", "concat", "-safe", "0", "-i", str(lista), "-vf", f"fps={FPS},format=yuv420p", "-c:v", "libx264", "-crf", "18", str(mudo))
    for x in q.glob("*.png"):
        x.unlink()
    ent, fil = [], []
    for k, (arq, ini) in enumerate(sons):
        ent += ["-i", str(arq)]; ms = int(round(ini * 1000))
        fil.append(f"[{k}:a]aresample={SR},aformat=channel_layouts=mono,adelay={ms}|{ms}[s{k}]")
    fil.append("".join(f"[s{k}]" for k in range(len(sons))) + f"amix=inputs={len(sons)}:normalize=0,apad=whole_dur={total:.3f},atrim=0:{total:.3f}[a]")
    bruto, final = v / "_bruto.wav", v / "final.mp4"
    sh(*ent, "-filter_complex", ";".join(fil), "-map", "[a]", "-ar", str(SR), str(bruto))
    sh("-i", str(mudo), "-i", str(bruto), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af",
       "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false", "-ar", "48000", "-ac", "2",
       "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(final))
    sh("-i", str(final), "-vf", "fps=1/2,scale=270:480,tile=6x4", "-frames:v", "1", str(v / "contato.jpg"))
    for x in (bruto, mudo, lista):
        x.unlink(missing_ok=True)
    print(f"ok -> {final.relative_to(PROJ)} ({total:.1f} s)")


if __name__ == "__main__":
    main(sys.argv[1])
