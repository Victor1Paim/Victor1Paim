#!/usr/bin/env python3
import os
"""Anúncios Edital Decifrado (UGC): apresentador HeyGen + tela dividida. Uso:
  python3 montar_ad.py <pasta_anuncio> audio      -> junta as falas em audio/voz.mp3 (pausas de cenas.json)
  python3 montar_ad.py <pasta_anuncio> video <apresentador.mp4> <pasta_paginas_png>
cenas.json: lista de cenas, uma por fala: {"id","tipo",...,"pausa"}. Tipos: cheia, item, pagina, conta, compara, cta.
As páginas do produto ficam FORA do repo (público)."""
import base64, json, subprocess, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

FPS, SPLIT = 30, 1080
D = Path(sys.argv[1]).resolve()
CENAS = json.load(open(D / "cenas.json"))


def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


def tempos():
    ini, t = [], 0.0
    for c in CENAS:
        ini.append(t); t += dur(D / "audio" / f"{c['id']}.wav") + c.get("pausa", 0.3)
    return ini, t


def audio():
    ent, fc, ini = [], [], tempos()[0]
    for k, c in enumerate(CENAS):
        ent += ["-i", str(D / "audio" / f"{c['id']}.wav")]
        ms = int(ini[k] * 1000)
        fc.append(f"[{k}:a]aresample=44100,aformat=channel_layouts=mono,adelay={ms}|{ms}[a{k}]")
    fc = ";".join(fc) + ";" + "".join(f"[a{k}]" for k in range(len(CENAS))) + \
        f"amix=inputs={len(CENAS)}:normalize=0,apad=pad_dur=0.8,loudnorm=I=-14:TP=-1.5[a]"
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ent, "-filter_complex", fc, "-map", "[a]", "-b:a", "192k",
                    str(D / "audio" / "voz.mp3")], check=True)
    print("voz.mp3", round(dur(D / "audio" / "voz.mp3"), 1), "s")


CSS = """*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent;font-family:Poppins,sans-serif}
.cena{position:absolute;inset:0;opacity:0}
@keyframes vis{0%{opacity:0}2%{opacity:1}98%{opacity:1}100%{opacity:0}}
@keyframes pop{0%{transform:scale(0)}70%{transform:scale(1.1)}100%{transform:scale(1)}}
@keyframes sobe{from{transform:translateY(80px);opacity:0}to{transform:none;opacity:1}}
@keyframes kb{from{transform:scale(1.0)}to{transform:scale(1.12)}}
@keyframes zoom{from{transform:scale(.6)}to{transform:scale(1.3)}}
@keyframes circ{from{stroke-dashoffset:2600}to{stroke-dashoffset:0}}
@keyframes carimbo{0%{transform:scale(3) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(-12deg);opacity:1}}
@keyframes pulsa{50%{transform:scale(1.07)}}
@keyframes some{to{opacity:0;transform:scale(.4)}}
.topo{position:absolute;left:0;top:0;width:1080px;height:1080px;background:#f6efdf;overflow:hidden;border-bottom:8px solid #ffd21f}
.bola{position:absolute;border-radius:50%;background:#ffe78a}
.leg{position:absolute;top:200px;left:50px;right:50px;text-align:center;font-weight:900;font-size:68px;line-height:1.12;color:#fff;-webkit-text-stroke:12px #0b0b0b;paint-order:stroke fill}
.leg b{color:#ffd21f}.leg{white-space:nowrap}
.pill{position:absolute;left:0;right:0;top:60px;text-align:center;white-space:nowrap}
.pill span{display:inline-block;background:#ffd21f;color:#0b0b0b;font-weight:800;font-size:54px;padding:12px 42px;border-radius:60px;box-shadow:0 8px 0 #d9a800}
.pill.r span{background:#e2231a;color:#fff;box-shadow:0 8px 0 #9c140e}.pill.v span{background:#23a455;color:#fff;box-shadow:0 8px 0 #157a3b}
.card{position:absolute;left:70px;right:70px;top:200px;background:#fff;border-radius:28px;border:6px solid #1d4fb8;padding:36px 40px;box-shadow:0 14px 0 #0f2f73}
.card .f{font-size:24px;font-weight:800;color:#1d4fb8;letter-spacing:1px}.card .t{font-size:44px;font-weight:700;color:#13213d;line-height:1.3;margin-top:18px}
.card mark{background:#ffd21f;padding:0 8px;border-radius:8px}
.cb{display:flex;gap:40px;margin-top:30px;font-size:42px;font-weight:800}.cb span{border:4px solid #13213d;border-radius:14px;padding:6px 24px}
.stamp{position:absolute;right:70px;top:420px;font-size:96px;font-weight:900;padding:6px 36px;border:10px solid;border-radius:22px;background:#fff}
.cont{position:absolute;left:50%;top:700px;margin-left:-110px;width:220px;height:220px;border-radius:50%;background:#0b0b0b;color:#ffd21f;font-size:150px;font-weight:900;text-align:center;line-height:220px}
.lin{position:absolute;left:90px;right:90px;font-size:66px;font-weight:900;color:#13213d;background:#fff;border-radius:24px;padding:18px 36px;box-shadow:0 10px 0 #d9cfb6;display:flex;justify-content:space-between}
.col{position:absolute;top:210px;width:440px;background:#fff;border-radius:28px;padding:30px;text-align:center;box-shadow:0 12px 0 #d9cfb6;font-size:44px;font-weight:800;color:#13213d;line-height:1.5}
.col .big{white-space:nowrap;font-size:110px;font-weight:900;line-height:1.1;margin-top:14px}
.cv{position:absolute;width:320px;height:240px;border-radius:14px;background:linear-gradient(160deg,#0f2f73,#2a6be0);color:#fff;padding:18px 20px;box-shadow:0 16px 34px #0006;border-left:16px solid #ffd21f}
.cvt{font-size:18px;font-weight:800;color:#ffd21f;letter-spacing:2px}.cvn{font-size:38px;font-weight:900;line-height:1.05;margin-top:12px}.cvs{font-size:15px;margin-top:10px;opacity:.85}
.bot{position:absolute;left:50%;margin-left:-380px;width:760px;top:910px;text-align:center;background:#ffd21f;border-radius:70px;font-weight:900;font-size:56px;padding:20px 0;box-shadow:0 10px 0 #d9a800}
.legal{position:absolute;top:1028px;left:0;right:0;text-align:center;font-size:22px;color:#6b5a35;font-weight:700}
.pg{position:absolute;box-shadow:0 22px 50px #0005;border-radius:10px}
.lg{position:absolute;left:40px;right:40px;text-align:center;opacity:0;font-weight:900;font-size:62px;line-height:1.1;color:#fff;
 -webkit-text-stroke:11px #0b0b0b;paint-order:stroke fill;text-transform:uppercase}
@keyframes fala{0%{color:#ffd21f}100%{color:#ffd21f}}
@keyframes brilho{from{transform:translateX(-160%) skewX(-20deg)}to{transform:translateX(260%) skewX(-20deg)}}
@keyframes desce{50%{transform:translateY(18px)}}
@keyframes gira{to{transform:rotate(360deg)}}
@keyframes flash{0%{opacity:.85}100%{opacity:0}}
@keyframes faisca{0%{transform:translate(0,0) scale(0);opacity:1}60%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}
@keyframes rola{from{transform:translateY(0)}to{transform:translateY(var(--ate))}}
@keyframes soco{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
.shine{position:relative;overflow:hidden}.shine::after{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:35%;
 background:linear-gradient(90deg,transparent,#fff9,transparent);animation:inherit;animation-name:none}
.brl{position:absolute;top:-20%;bottom:-20%;left:0;width:35%;background:linear-gradient(90deg,transparent,#ffffffb0,transparent);pointer-events:none}
.raios{position:absolute;left:50%;top:50%;width:1800px;height:1800px;margin:-900px 0 0 -900px;border-radius:50%;
 background:repeating-conic-gradient(#ffd21f55 0 8deg,transparent 8deg 22deg);opacity:.9}
.flash{position:absolute;inset:0;background:#fff;pointer-events:none}
.fx{position:absolute;width:26px;height:26px;background:#ffd21f;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
.dg{display:inline-block;height:1.1em;overflow:hidden;vertical-align:bottom;line-height:1.1em}.dg span{display:block}
"""


def img(pags, n):
    return "data:image/png;base64," + base64.b64encode((pags / f"p-{n:02d}.png").read_bytes()).decode()


import re, random
def rolar(txt, s, t0=0.2):
    """Dígitos viram rolos de 0-9 que giram até o número (contador estilo After Effects)."""
    k = [0]
    def dg(m):
        n = int(m.group()); k[0] += 1; t = s + t0 + 0.06 * k[0]
        tira = "".join(f"<span>{(n + 1 + i) % 10}</span>" for i in range(20))
        return (f'<span class=dg><span style="--ate:-20.9em;animation:rola .9s cubic-bezier(.2,.7,.2,1) {t:.2f}s both">'
                f'{tira}</span></span>')
    return re.sub(r"[0-9]", dg, txt)

def faiscas(s, cx, cy, n=14):
    r = random.Random(int(s * 100)); out = ""
    for i in range(n):
        x, y = r.randint(-420, 420), r.randint(-260, 260)
        out += f'<div class=fx style="left:{cx}px;top:{cy}px;--x:{x}px;--y:{y}px;animation:faisca .9s ease-out {s + 0.25 + r.random()*0.25:.2f}s both"></div>'
    return out

def brilho(s, atraso=0.6, dur=0.9):
    return f'<div class=brl style="animation:brilho {dur}s ease-in-out {s + atraso:.2f}s both"></div>'

def cena_html(c, s, d, pags):
    a = lambda nome, dt, extra="": f"animation:{nome} {dt}s ease-out {s + extra:.2f}s both"
    pill = lambda txt, cls="", t=0.2: f'<div class="pill {cls}" style="{a("pop", .45, t)}"><span>{txt}</span></div>'
    tp = c["tipo"]
    if tp == "cheia":
        txt = c["texto"]
        if re.search(r"[0-9]", txt):
            return (f'{faiscas(s, 527, 300)}<div class=leg style="{a("pop", .45, .1)}"><div style="animation:soco .5s ease-out {s+1.2:.2f}s both;'
                    f'text-shadow:0 0 40px #ffd21f">{rolar(txt, s)}</div></div>')
        return f'<div class=leg style="{a("pop", .45, .1)}">{txt}</div>'
    if tp == "item":
        stamp = ""
        if c.get("gabarito"):
            cor = "#23a455" if c["gabarito"] == "CERTO" else "#e2231a"
            stamp = f'<div class=stamp style="color:{cor};border-color:{cor};{a("carimbo", .35, .15)}">{c["gabarito"]}</div>'
        conta = ""
        if c.get("contagem"):
            t0 = d - c["contagem"]
            conta = "".join(f'<div class=cont style="animation:pop .25s ease-out {s+t0+k:.2f}s both, some .2s {s+t0+k+0.8:.2f}s forwards">{3-k}</div>' for k in range(3))
        expl = f'<div class=card style="top:690px;border-color:#23a455;box-shadow:0 14px 0 #157a3b;{a("sobe", .4, .9)}"><div class=t style="font-size:40px;margin:0">{c["explica"]}</div></div>' if c.get("explica") else ""
        return f'''<div class=topo><div class=bola style="width:520px;height:520px;right:-180px;top:-160px"></div>
 {pill(c["pill"], c.get("pcls", ""))}
 <div class=card style="{a("sobe", .4, .05)}"><div class=f>{c["fonte"]}</div><div class=t>{c["enunciado"]}</div>
  {'' if c.get("gabarito") else '<div class=cb><span>☐ CERTO</span><span>☐ ERRADO</span></div>'}</div>{stamp}{expl}{conta}</div>'''
    if tp == "pagina":
        p = img(pags, c.get("pagina", 2))
        return f'''<div class=topo><div class=bola style="width:520px;height:520px;left:-180px;top:-160px"></div>
 <div style="position:absolute;left:0;top:62px;width:1080px;transform-origin:540px 498px;animation:zoom 1.4s ease-in-out {s+0.2:.2f}s both">
  <img src="{p}" style="width:1080px;border-radius:10px">
  <svg style="position:absolute;left:0;top:0;overflow:visible" width=1080 height=1600><ellipse cx=528 cy=498 rx=520 ry=95 fill=none stroke="#ffd21f" stroke-width=12 stroke-dasharray=2600 style="animation:circ .8s ease-out {s+1.7:.2f}s both"/></svg></div>
 <div class="pill" style="top:860px;{a("pop", .45, .5)}"><span>{c["pill"]}</span></div></div>'''
    if tp == "conta":
        ls = "".join(f'<div class=lin style="top:{230+k*190}px;{a("sobe", .35, t)}"><span>{e}</span><span style="color:{cor}">{v}</span></div>'
                     for k, (e, v, cor, t) in enumerate(c["linhas"]))
        return f'<div class=topo><div class=bola style="width:520px;height:520px;right:-160px;bottom:-200px"></div>{pill(c["pill"])}{ls}</div>'
    if tp == "compara":
        cols = "".join(f'<div class=col style="left:{60 + k*520}px;{a("pop", .4, t)}">{txt}<div class=big style="color:{cor}">{rolar(big, s, t)}</div></div>'
                       for k, (txt, big, cor, t) in enumerate(c["colunas"]))
        fon = f'<div class=legal style="top:auto;bottom:40px;font-size:26px">{c["fonte"]}</div>' if c.get("fonte") else ""
        return f'<div class=topo><div class=bola style="width:520px;height:520px;left:-180px;top:-160px"></div>{pill(c["pill"])}{cols}{fon}</div>'
    if tp == "broll":  # imagem cheia (cobre o apresentador), zoom lento, legenda e fonte opcionais
        b = "data:image/jpeg;base64," + base64.b64encode((D.parent / c["img"]).read_bytes()).decode()
        leg = f'{faiscas(s, 527, 1300) if re.search(r"[0-9]", c["texto"]) else ""}<div class=leg style="top:auto;bottom:520px;{a("pop", .45, .2)}">{rolar(c["texto"], s)}</div>' if c.get("texto") else ""
        fon = f'<div class=legal style="top:130px;left:60px;right:60px;font-size:26px;color:#fff;text-shadow:0 2px 8px #000">{c["fonte"]}</div>' if c.get("fonte") else ""
        return f'''<div style="position:absolute;inset:0;overflow:hidden;background:#000"><img src="{b}" style="width:1080px;height:1920px;object-fit:cover;
 animation:kb {d + 0.5:.2f}s linear {s:.2f}s both"></div>{leg}{fon}'''
    if tp == "folheia":  # páginas reais passando rápido no painel de cima
        ps = c.get("paginas", [2, 3, 4, 5, 6, 7])
        passo = max(0.35, (d - 0.3) / len(ps))
        pgs = "".join(f'<img src="{img(pags, n)}" style="position:absolute;left:90px;top:40px;width:900px;border-radius:12px;box-shadow:0 20px 40px #0005;'
                      f'transform:rotate({(-3, 2, -1, 3)[k % 4]}deg);animation:pop .25s ease-out {s + 0.1 + k*passo:.2f}s both">' for k, n in enumerate(ps))
        return (f'<div class=topo style="overflow:hidden"><div class=raios style="animation:gira 12s linear {s:.2f}s both"></div>{pgs}'
                f'<div style="position:absolute;left:90px;top:40px;width:900px;height:1000px;overflow:hidden">{brilho(s, d - 0.9)}</div>{pill(c["pill"])}</div>')
    if tp == "cta":
        capa = img(pags, 1)
        cov = "".join(
            f'<div class=cv style="left:{x}px;top:{y}px;transform:rotate({r}deg);animation:pop .45s ease-out {s+0.1+k*0.12:.2f}s both">'
            f'<div class=cvt>PACOTE CONFEF</div><div class=cvn>{t}</div><div class=cvs>Assistente Administrativo · Quadrix</div>'
            f'<div style="position:absolute;inset:0;overflow:hidden;border-radius:14px">{brilho(s, 0.9 + k*0.15)}</div></div>'
            for k, (x, y, r, t) in enumerate([(60, 220, -9, "RACIOCÍNIO<br>LÓGICO"), (700, 220, 9, "INFORMÁTICA"),
                                              (110, 500, -4, "LEGISLAÇÃO"), (650, 500, 4, "PLANO DE<br>ESTUDOS")]))
        return f'''<div class=topo><div class=raios style="animation:gira 14s linear {s:.2f}s both"></div><div class=bola style="width:900px;height:900px;left:90px;top:40px;opacity:.7"></div>{faiscas(s+0.5, 540, 420, 18)}
 {pill("Pacote CONFEF", "", 0)}{cov}<div class=pg style="width:330px;left:375px;top:170px;overflow:hidden;animation:pop .5s ease-out {s+0.6:.2f}s both"><img src="{capa}" style="width:330px;display:block">{brilho(s, 1.3)}</div>
 <div class=leg style="top:850px;font-size:56px;animation:pop .4s {s+0.9:.2f}s both">TOQUE EM <b>SAIBA MAIS</b><div style="font-size:70px;animation:desce .7s ease-in-out {s+1.2:.2f}s infinite">👇</div></div>
 <div class=legal>Material independente · sem vínculo com o CONFEF ou a Quadrix</div></div>'''
    raise ValueError(tp)


def falas_txt():
    return {f["id"]: f["texto"] for f in json.load(open(D / "falas.json"))["falas"]}


def legendas(ini):
    """Palavras do roteiro com tempo: início/fim da fala pelo Whisper, palavras distribuídas pelo nº de letras."""
    cache = D / "audio" / "legenda.json"
    if cache.exists():
        lim = json.load(open(cache))
    else:
        import whisper
        m = whisper.load_model("small"); lim = {}
        for c in CENAS:
            r = m.transcribe(str(D / "audio" / f"{c['id']}.wav"), language="pt", word_timestamps=True)
            ws = [w for sg in r["segments"] for w in sg["words"]]
            lim[c["id"]] = [ws[0]["start"], ws[-1]["end"]] if ws else [0, dur(D / "audio" / f"{c['id']}.wav")]
        json.dump(lim, open(cache, "w"))
    tx, out = falas_txt(), []
    for c, s in zip(CENAS, ini):
        pal = tx[c["id"]].replace("…", "").split()
        a, b = lim[c["id"]]; tot = sum(len(w) + 2 for w in pal); t = s + a
        for w in pal:
            d = (b - a) * (len(w) + 2) / tot; out.append((w, t, t + d, c["tipo"])); t += d
    return out


def leg_html(ini, total):
    """Legenda em blocos de até 3 palavras, palavra falada em amarelo. Fica sempre fora dos elementos da cena:
    tela dividida -> faixa logo abaixo da divisão (topo do painel); cena cheia/b-roll -> y 1430 (acima da área da interface)."""
    ws = legendas(ini); blocos, i = [], 0
    while i < len(ws):
        j = i + 1
        while j < len(ws) and j - i < 3 and ws[j][3] == ws[i][3] and not ws[j - 1][0][-1] in ".?!:,": j += 1
        blocos.append(ws[i:j]); i = j
    h = ""
    for k, bl in enumerate(blocos):
        t0, t1 = bl[0][1], (blocos[k + 1][0][1] if k + 1 < len(blocos) else min(bl[-1][2] + 0.4, total))
        top = (1530 if bl[0][3] == "broll" else 1430) if bl[0][3] in ("cheia", "broll") else 1105
        spans = "".join(f'<span style="animation:fala {max(w[2]-w[1],0.05):.2f}s steps(1,end) {w[1]:.2f}s">{w[0]}</span> ' for w in bl)
        h += (f'<div class=lg style="top:{top}px;animation:vis {t1 - t0:.2f}s linear {t0:.2f}s both">'
              f'<div style="animation:pop .18s ease-out {t0:.2f}s both">{spans}</div></div>')
    return h


def video(apres, pags):
    ini, total = tempos()
    total = dur(apres)
    durs = [(ini[k + 1] if k + 1 < len(ini) else total) - ini[k] for k in range(len(ini))]
    corpo = "".join(f'<div class=cena style="animation:vis {d:.2f}s linear {s:.2f}s both">{cena_html(c, s, d, pags)}{f'<div class=flash style="animation:flash .22s ease-out {s:.2f}s both"></div>' if s > 0 else ''}</div>'
                    for c, s, d in zip(CENAS, ini, durs)) + leg_html(ini, total)
    doc = (f"<!doctype html><html><head><meta charset=utf-8><link href='https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800;900"
           f"&display=swap' rel=stylesheet><style>{CSS}</style></head><body>{corpo}</body></html>")
    q = D / "quadros"; shutil.rmtree(q, ignore_errors=True); q.mkdir()
    (D / "anuncio.html").write_text(doc)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto((D / "anuncio.html").as_uri(), wait_until="networkidle"); pg.wait_for_timeout(800)
        for k in range(int(total * FPS)):
            pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={k / FPS * 1000}}})")
            pg.screenshot(path=str(q / f"{k:05d}.png"), omit_background=True)
        b.close()
    # apresentador em tela cheia nas cenas "cheia"; nas outras, painel de baixo (meio corpo, centrado no rosto)
    cheias = "+".join(f"between(t,{s:.2f},{s + d:.2f})" for c, s, d in zip(CENAS, ini, durs) if c["tipo"] == "cheia") or "0"
    painel = 1920 - SPLIT
    y = int(os.environ.get("ROSTO_Y", "120"))
    fc = (f"[0:v]scale=1080:1920:flags=lanczos,setsar=1,split[a][b];[b]crop=1080:{painel}:0:{y}[pn];"
          f"color=c=0xf6efdf:s=1080x1920:r={FPS}[cv];[cv][pn]overlay=0:{SPLIT}:shortest=1[sp];"
          f"[sp][a]overlay=0:0:enable='{cheias}'[base];[base][1:v]overlay=0:0,unsharp=5:5:0.6[v]")
    (D / "video").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(apres), "-framerate", str(FPS), "-i", str(q / "%05d.png"), "-i", str(D / "audio" / "voz.mp3"),
                    "-filter_complex", fc, "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p",
                    "-crf", "16", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.2f}", str(D / "video" / "final.mp4")], check=True)
    shutil.rmtree(q); (D / "anuncio.html").unlink()
    print("ok", round(total, 1), "s")


if __name__ == "__main__":
    audio() if sys.argv[2] == "audio" else video(Path(sys.argv[3]), Path(sys.argv[4]))
