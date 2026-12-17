#!/usr/bin/env python3
"""Anúncio CONFEF versão UGC: apresentador HeyGen (voz Achird) + tela dividida com as páginas reais do PDF.
Uso: python3 montar_ugc.py <apresentador.mp4> <pasta_paginas_png>
As páginas do produto NÃO ficam neste repo (público): vêm de uma pasta fora dele."""
import base64, subprocess, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

D = Path(__file__).resolve().parent
FPS = 30
IDS = ["g", "p", "q", "m", "c"]
PAD = 0.35
APRES, PAGS = Path(sys.argv[1]), Path(sys.argv[2])
CROPY = int(sys.argv[3]) if len(sys.argv) > 3 else 300
SPLIT = 1080  # altura do painel de cima nas cenas divididas


def dur(i):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                          str(D / "audio" / f"{i}.wav")]))


DUR = [dur(i) + PAD for i in IDS]
INI = [sum(DUR[:k]) for k in range(len(DUR))]
TOTAL = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(APRES)]))


def img(n):
    return "data:image/png;base64," + base64.b64encode((PAGS / f"p-{n:02d}.png").read_bytes()).decode()


def html():
    s, d = INI, DUR
    capa, p2 = img(1), img(2)
    outras = [img(k) for k in (3, 4, 5, 6, 9, 11)]
    leque = "".join(
        f'<img class=fl src="{u}" style="left:{90+k*150}px;top:{330+(k%2)*40}px;transform:rotate({-15+k*6}deg);'
        f'animation:voa .45s ease-out {s[3]+0.15+k*0.12}s both">' for k, u in enumerate(outras))
    covers = "".join(
        f'<div class=cv style="left:{x}px;top:{y}px;transform:rotate({r}deg);animation:pop .45s ease-out {s[4]+0.1+k*0.12}s both">'
        f'<div class=cvt>PACOTE CONFEF</div><div class=cvn>{t}</div><div class=cvs>Assistente Administrativo · Quadrix</div></div>'
        for k, (x, y, r, t) in enumerate([(60, 300, -9, "RACIOCÍNIO<br>LÓGICO"), (700, 300, 9, "INFORMÁTICA"),
                                          (110, 560, -4, "LEGISLAÇÃO"), (650, 560, 4, "PLANO DE<br>ESTUDOS")]))
    return f"""<!doctype html><html><head><meta charset=utf-8>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@700;800;900&display=swap" rel=stylesheet>
<style>
*{{box-sizing:border-box;margin:0}}html,body{{width:1080px;height:1920px;overflow:hidden;background:transparent;font-family:Poppins,sans-serif}}
.cena{{position:absolute;inset:0;opacity:0}}
@keyframes vis{{0%{{opacity:0}}2%{{opacity:1}}98%{{opacity:1}}100%{{opacity:0}}}}
@keyframes pop{{0%{{transform:scale(0)}}70%{{transform:scale(1.1)}}100%{{transform:scale(1)}}}}
@keyframes popr{{0%{{transform:scale(0) rotate(-3deg)}}70%{{transform:scale(1.1) rotate(-3deg)}}100%{{transform:scale(1) rotate(-3deg)}}}}
@keyframes entra{{from{{transform:translate(900px,80px) rotate(14deg)}}to{{transform:rotate(-4deg)}}}}
@keyframes zoom{{from{{transform:scale(.6)}}to{{transform:scale(1.3)}}}}
@keyframes circ{{from{{stroke-dashoffset:2600}}to{{stroke-dashoffset:0}}}}
@keyframes voa{{from{{transform:translateY(1200px) rotate(30deg)}}}}
@keyframes pulsa{{50%{{transform:scale(1.07)}}}}
@keyframes flut{{50%{{transform:translateY(-14px)}}}}
.topo{{position:absolute;left:0;top:0;width:1080px;height:{SPLIT}px;background:#f6efdf;overflow:hidden;border-bottom:8px solid #ffd21f}}
.bola{{position:absolute;border-radius:50%}}
.leg{{position:absolute;top:210px;left:50px;right:50px;text-align:center;font-weight:900;font-size:64px;line-height:1.12;color:#fff;
 -webkit-text-stroke:12px #0b0b0b;paint-order:stroke fill}}
.leg b{{color:#ffd21f}}
.pill{{position:absolute;left:50%;top:70px;white-space:nowrap;background:#ffd21f;color:#0b0b0b;font-weight:800;font-size:58px;
 padding:14px 44px;border-radius:60px;box-shadow:0 8px 0 #d9a800;transform-origin:center}}
.pill.v{{background:#23a455;color:#fff;box-shadow:0 8px 0 #157a3b}}
.pg{{position:absolute;box-shadow:0 22px 50px #0005;border-radius:10px}}
.fl{{position:absolute;width:330px;border-radius:8px;box-shadow:0 14px 30px #0005}}
.tag{{position:absolute;background:#fff;color:#1d4fb8;font-weight:800;font-size:44px;padding:10px 30px;border-radius:40px;border:5px solid #1d4fb8}}
.cv{{position:absolute;width:320px;height:240px;border-radius:14px;background:linear-gradient(160deg,#0f2f73,#2a6be0);color:#fff;
 padding:18px 20px;box-shadow:0 16px 34px #0006;border-left:16px solid #ffd21f}}
.cvt{{font-size:18px;font-weight:800;color:#ffd21f;letter-spacing:2px}}.cvn{{font-size:38px;font-weight:900;line-height:1.05;margin-top:12px}}
.cvs{{font-size:15px;margin-top:10px;opacity:.85}}
.bot{{position:absolute;left:50%;margin-left:-380px;width:760px;top:{SPLIT-170}px;text-align:center;background:#ffd21f;border-radius:70px;
 font-weight:900;font-size:56px;padding:20px 0;box-shadow:0 10px 0 #d9a800}}
.legal{{position:absolute;top:{SPLIT-52}px;left:0;right:0;text-align:center;font-size:22px;color:#6b5a35;font-weight:700}}
</style></head><body>

<div class=cena style="animation:vis {d[0]}s linear {s[0]}s both">
 <div class=leg style="animation:pop .45s ease-out {s[0]+0.1}s both">DOMINE O EDITAL DO <b>CONFEF</b><br>E ESTUDE PRA VAGA QUE PAGA<br><b>R$ 4.240</b> POR MÊS</div>
</div>

<div class=cena style="animation:vis {d[1]}s linear {s[1]}s both">
 <div class=topo><div class=bola style="width:520px;height:520px;background:#ffe78a;right:-160px;top:-140px"></div>
  <div class=bola style="width:300px;height:300px;background:#dfe3e8;left:-90px;bottom:60px"></div>
  <img class=pg src="{p2}" style="width:600px;left:240px;top:200px;animation:entra .55s ease-out {s[1]+0.1}s both">
  <div class="pill v" style="margin-left:-270px;animation:popr .45s ease-out {s[1]+0.9}s both">1 tema = 1 página</div>
 </div>
</div>

<div class=cena style="animation:vis {d[2]}s linear {s[2]}s both">
 <div class=topo><div class=bola style="width:520px;height:520px;background:#ffe78a;left:-180px;top:-160px"></div>
  <div style="position:absolute;left:0;top:62px;width:1080px;transform-origin:540px 498px;animation:zoom 1.4s ease-in-out {s[2]+0.2}s both">
   <img src="{p2}" style="width:1080px;border-radius:10px">
   <svg style="position:absolute;left:0;top:0;overflow:visible" width=1080 height=1600><ellipse cx=528 cy=498 rx=520 ry=95 fill=none stroke="#ffd21f"
    stroke-width=12 stroke-dasharray=2600 style="animation:circ .8s ease-out {s[2]+1.7}s both"/></svg>
  </div>
  <div class=pill style="margin-left:-330px;top:840px;background:#e2231a;color:#fff;box-shadow:0 8px 0 #9c140e;animation:pop .45s ease-out {s[2]+0.4}s both">⚠ pegadinha da banca</div>
 </div>
</div>

<div class=cena style="animation:vis {d[3]}s linear {s[3]}s both">
 <div class=topo><div class=bola style="width:520px;height:520px;background:#ffe78a;right:-160px;bottom:-200px"></div>
  {leque}
  <div class=pill style="margin-left:-230px;animation:pop .45s ease-out {s[3]+0.2}s both">todos os temas</div>
  <div class=tag style="left:60px;top:820px;animation:pop .35s {s[3]+1.2}s both">📘 Português</div>
  <div class=tag style="left:460px;top:820px;animation:pop .35s {s[3]+2.0}s both">🧠 Raciocínio Lógico</div>
  <div class=tag style="left:110px;top:930px;animation:pop .35s {s[3]+3.4}s both">💻 Informática</div>
  <div class=tag style="left:560px;top:930px;animation:pop .35s {s[3]+4.3}s both">⚖️ Legislação</div>
 </div>
</div>

<div class=cena style="animation:vis {d[4]+1}s linear {s[4]}s both">
 <div class=topo><div class=bola style="width:900px;height:900px;background:#ffe78a;left:90px;top:40px;opacity:.7"></div>
  <div class=pill style="margin-left:-330px;top:60px;animation:pop .45s {s[4]}s both">Pacote CONFEF</div>
  {covers}
  <img class=pg src="{capa}" style="width:330px;left:375px;top:250px;animation:pop .5s ease-out {s[4]+0.6}s both">
  <div class=bot style="animation:pop .4s {s[4]+1.4}s both, pulsa .8s ease-in-out {s[4]+1.8}s infinite">CLIQUE EM SAIBA MAIS</div>
  <div class=legal>Material independente · sem vínculo com o CONFEF ou a Quadrix</div>
 </div>
</div>
</body></html>"""


def render():
    q = D / "quadros"
    shutil.rmtree(q, ignore_errors=True); q.mkdir()
    (D / "anuncio_ugc.html").write_text(html())
    n = int(TOTAL * FPS)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto((D / "anuncio_ugc.html").as_uri(), wait_until="networkidle")
        pg.wait_for_timeout(800)
        for k in range(n):
            pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={k / FPS * 1000}}})")
            pg.screenshot(path=str(q / f"{k:05d}.png"), omit_background=True)
        b.close()
    t1 = INI[1]
    # apresentador: tela cheia na cena 1; depois painel de baixo (rosto recortado), com leve zoom
    painel = 1920 - SPLIT
    fc = (f"[0:v]scale=1080:1920,setsar=1,split[a][b];"
          f"[b]scale=1350:2400,crop=1080:{painel}:135:{CROPY}[pn];"
          f"[a][pn]overlay=0:{SPLIT}:enable='gte(t,{t1:.2f})'[base];"
          f"[base][1:v]overlay=0:0[v];[0:a]loudnorm=I=-14:TP=-1.5[au]")
    (D / "video").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(APRES), "-framerate", str(FPS), "-i", str(q / "%05d.png"),
                    "-filter_complex", fc, "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19",
                    "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAL:.2f}", str(D / "video" / "final_ugc.mp4")], check=True)
    shutil.rmtree(q)
    print("ok", round(TOTAL, 1), "s")


if __name__ == "__main__":
    render()
