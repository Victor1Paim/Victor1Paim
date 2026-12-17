#!/usr/bin/env python3
"""Monta o anúncio CONFEF (estilo 'personagem + página do material'). Uso: python3 montar.py
Cenas = falas g,p,q,m,c (duração de cada áudio). Render quadro a quadro com Playwright (animações CSS pausadas)."""
import base64, json, os, subprocess, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

D = Path(__file__).resolve().parent
FPS = 30
IDS = ["g", "p", "q", "m", "c"]
PAD = 0.35  # respiro depois de cada fala


def dur(i):
    f = D / "audio" / f"{i}.wav"
    if not f.exists():
        return 5.5
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


def b64(p):
    return "data:image/png;base64," + base64.b64encode((D / p).read_bytes()).decode()


DUR = [dur(i) + PAD for i in IDS]
INI = [sum(DUR[:k]) for k in range(len(DUR))]
TOTAL = sum(DUR) + 0.6

PAGINA = """
<div class="pag">
  <div class="pcab">CONCORDÂNCIA VERBAL <span>Português · 1 página</span></div>
  <p class="pt">O verbo concorda com o núcleo do sujeito, <b>mesmo quando o sujeito vem depois do verbo</b>.</p>
  <p class="pt">Ter (3ª pessoa): ele <b>tem</b> · eles <b>têm</b> (com acento).</p>
  <div class="peg" style="position:relative"><svg style="position:absolute;left:-30px;top:-34px;overflow:visible" width="740" height="230"><ellipse cx="370" cy="115" rx="372" ry="122" fill="none" stroke="#ffd23f" stroke-width="12" stroke-dasharray="2400" class="circ"/></svg><div class="pegt">⚠ PEGADINHA DA QUADRIX</div>
  “447 delas não <u>tem</u> quadras” — sujeito no plural pede <b>TÊM</b>, com acento.</div>
  <div class="ce"><div class="cet">CERTO OU ERRADO · Quadrix · CREF19/AL · 2024</div>
  Em “447 delas não tem quadras esportivas”, a forma verbal não concorda com o sujeito.
  <div class="cer"><span class="ok">☑ CERTO</span><span>☐ ERRADO</span></div></div>
</div>"""


def html():
    a, f = b64("img/acena.png"), b64("img/folha.png")
    s = INI
    return f"""<!doctype html><html><head><meta charset=utf-8>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;800;900&family=Patrick+Hand&display=swap" rel=stylesheet>
<style>
*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1920px;overflow:hidden;background:#f3ead3;font-family:Montserrat,sans-serif}}
.raios{{position:absolute;inset:-400px;background:repeating-conic-gradient(from 0deg at 50% 45%,#f8f0dc 0 9deg,#efe2c2 9deg 18deg);animation:gira 40s linear infinite}}
@keyframes gira{{to{{transform:rotate(360deg)}}}}
.cena{{position:absolute;inset:0;opacity:0}}
@keyframes vis{{0%{{opacity:0}}3%{{opacity:1}}97%{{opacity:1}}100%{{opacity:0}}}}
@keyframes sobe{{from{{transform:translateY(700px)}}to{{transform:none}}}}
@keyframes pop{{0%{{transform:scale(0)}}70%{{transform:scale(1.12)}}100%{{transform:scale(1)}}}}
@keyframes zoom{{from{{transform:scale(1)}}to{{transform:scale(1.55) translate(0,-90px)}}}}
@keyframes circ{{from{{stroke-dashoffset:2400}}to{{stroke-dashoffset:0}}}}
@keyframes entra{{from{{transform:translateX(-1200px)}}to{{transform:none}}}}
@keyframes pulsa{{50%{{transform:scale(1.07)}}}}
.tit{{position:absolute;top:170px;left:60px;right:60px;text-align:center;font-weight:900;font-size:78px;line-height:1.08;color:#fff;
 -webkit-text-stroke:3px #0b0b0b;paint-order:stroke fill;text-shadow:0 8px 0 #0b0b0b}}
.tit b{{color:#ffd23f}}
.pers{{position:absolute;bottom:-20px;left:50%;width:560px;margin-left:-280px}}
.pill{{position:absolute;top:220px;left:50%;transform-origin:center;background:#0b0b0b;color:#ffd23f;font-weight:900;font-size:70px;padding:22px 50px;border-radius:70px;white-space:nowrap}}
.pag{{width:760px;background:#fff;border-radius:18px;box-shadow:0 20px 50px #0004;padding:36px 40px;font-family:'Patrick Hand',cursive;font-size:38px;color:#222;line-height:1.25}}
.pcab{{font-family:Montserrat;font-weight:900;font-size:38px;background:#0b0b0b;color:#ffd23f;padding:14px 20px;border-radius:10px;margin-bottom:18px}}
.pcab span{{display:block;font-size:22px;color:#e8d8a8;font-weight:600}}
.pt{{margin:10px 0}}
.peg{{border:5px solid #e0312b;border-radius:14px;margin:20px 0;padding:16px 18px;background:#fff5f4}}
.pegt{{font-family:Montserrat;font-weight:900;color:#fff;background:#e0312b;display:inline-block;padding:6px 14px;border-radius:8px;font-size:28px;margin-bottom:8px}}
.ce{{border:4px solid #1f4fa8;border-radius:14px;padding:14px 18px}}
.cet{{font-family:Montserrat;font-weight:800;font-size:22px;color:#1f4fa8;margin-bottom:6px}}
.cer{{margin-top:10px;display:flex;gap:40px;font-family:Montserrat;font-weight:800;font-size:30px}}.ok{{color:#1a8a3a}}
.tag{{position:absolute;left:90px;background:#ffd23f;color:#0b0b0b;font-weight:900;font-size:62px;padding:18px 36px;border-radius:20px;border:5px solid #0b0b0b}}
.bot{{position:absolute;bottom:230px;left:50%;margin-left:-400px;width:800px;text-align:center;background:#ffd23f;border:6px solid #0b0b0b;border-radius:80px;font-weight:900;font-size:66px;padding:26px 0}}
.mock{{position:absolute;top:330px;left:50%;width:0}}
.mock .pp{{position:absolute;width:420px;height:560px;background:#fff;border-radius:14px;box-shadow:0 18px 40px #0005;border-top:70px solid #0b0b0b;padding:20px;font-weight:900;font-size:34px;color:#0b0b0b}}
.selo{{position:absolute;background:#0b0b0b;color:#ffd23f;font-weight:800;font-size:34px;padding:14px 24px;border-radius:14px;border:3px solid #d4af37}}
.legal{{position:absolute;bottom:40px;left:0;right:0;text-align:center;font-size:22px;color:#6b5a35;font-weight:600}}
</style></head><body><div class=raios></div>

<div class=cena style="animation:vis {DUR[0]}s linear {s[0]}s both">
 <div class=tit>DOMINE O EDITAL DO <b>CONFEF</b> E ESTUDE PRA VAGA QUE PAGA <b>R$ 4.240</b> POR MÊS</div>
 <img class=pers src="{a}" style="animation:sobe .6s ease-out {s[0]}s both">
</div>

<div class=cena style="animation:vis {DUR[1]}s linear {s[1]}s both">
 <div class=pill style="animation:pop .5s ease-out {s[1]+0.3}s both;margin-left:-330px">1 tema = 1 página</div>
 <img class=pers src="{f}" style="animation:sobe .5s ease-out {s[1]}s both">
 <div style="position:absolute;left:453px;top:861px;width:174px;height:266px;background:#fff;border-radius:4px;padding:10px;animation:sobe .5s ease-out {s[1]}s both">
  <div style="background:#0b0b0b;color:#ffd23f;font-weight:900;font-size:13px;padding:5px;border-radius:3px">CONCORDÂNCIA</div>
  <div style="height:6px;background:#ddd;margin:9px 0 5px"></div><div style="height:6px;background:#ddd;width:80%;margin-bottom:9px"></div>
  <div style="border:3px solid #e0312b;border-radius:5px;padding:5px;font-size:10px;font-weight:900;color:#e0312b">⚠ PEGADINHA</div>
  <div style="height:6px;background:#ddd;margin:9px 0 5px"></div><div style="height:6px;background:#ddd;width:70%"></div>
  <div style="border:2px solid #1f4fa8;border-radius:5px;margin-top:9px;height:60px"></div>
 </div>
</div>

<div class=cena style="animation:vis {DUR[2]}s linear {s[2]}s both">
 <div style="position:absolute;top:200px;left:160px;transform-origin:50% 40%;animation:zoom {DUR[2]*0.45}s ease-in-out {s[2]+0.4}s both">{PAGINA.replace('class="circ"', f'style="animation:circ .8s ease-out {s[2]+1.3}s both"')}</div>
</div>

<div class=cena style="animation:vis {DUR[3]}s linear {s[3]}s both">
 <div class=tit style="top:150px">E É ASSIM EM <b>TODOS</b> OS TEMAS</div>
 <div class=tag style="top:520px;animation:entra .4s ease-out {s[3]+0.6}s both">📘 Português</div>
 <div class=tag style="top:700px;animation:entra .4s ease-out {s[3]+1.6}s both">🧠 Raciocínio Lógico</div>
 <div class=tag style="top:880px;animation:entra .4s ease-out {s[3]+2.6}s both">💻 Informática</div>
 <div class=tag style="top:1060px;animation:entra .4s ease-out {s[3]+3.5}s both">⚖️ Legislação</div>
 <img class=pers src="{a}" style="width:420px;left:auto;right:30px;margin:0;animation:sobe .5s ease-out {s[3]}s both">
</div>

<div class=cena style="animation:vis {DUR[4]+0.6}s linear {s[4]}s both">
 <div class=tit style="top:110px;font-size:70px">PACOTE <b>CONFEF</b><br>ASSISTENTE ADMINISTRATIVO</div>
 <div class=mock style="animation:pop .6s ease-out {s[4]+0.2}s both">
  <div class=pp style="left:-460px;top:40px;transform:rotate(-8deg)">RACIOCÍNIO<br>LÓGICO</div>
  <div class=pp style="left:40px;top:40px;transform:rotate(8deg)">INFORMÁTICA</div>
  <div class=pp style="left:-210px;top:0">PORTUGUÊS<br><span style="font-size:26px;color:#e0312b">pegadinhas da Quadrix</span></div>
 </div>
 <div class=selo style="top:960px;left:70px;animation:pop .4s {s[4]+1.0}s both">✔ Questões Quadrix comentadas</div>
 <div class=selo style="top:1060px;right:70px;animation:pop .4s {s[4]+1.5}s both">✔ Plano até a prova</div>
 <div class=bot style="animation:pop .4s {s[4]+2.2}s both, pulsa .8s ease-in-out {s[4]+2.6}s infinite">TOQUE EM SAIBA MAIS 👇</div>
 <div class=legal>Material independente · sem vínculo com o CONFEF ou a Quadrix</div>
</div>
</body></html>"""


def render():
    q = D / "quadros"
    shutil.rmtree(q, ignore_errors=True); q.mkdir()
    (D / "anuncio.html").write_text(html())
    n = int(TOTAL * FPS)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto((D / "anuncio.html").as_uri(), wait_until="networkidle")
        pg.wait_for_timeout(800)
        for k in range(n):
            t = k / FPS * 1000
            pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={t}}})")
            pg.screenshot(path=str(q / f"{k:05d}.jpg"), type="jpeg", quality=88)
        b.close()
    # áudio: cada fala no início da sua cena
    ent, filt = [], []
    for k, i in enumerate(IDS):
        f = D / "audio" / f"{i}.wav"
        if f.exists():
            ent += ["-i", str(f)]
            d_=dur(i); filt.append(f"[{len(filt)+1}:a]afade=t=in:d=0.02,afade=t=out:st={max(d_-0.04,0):.3f}:d=0.04,adelay={int(INI[k]*1000)}|{int(INI[k]*1000)}[a{k}]")
    labels = "".join(x.split("]")[-1].join("[]") if False else f"[a{k}]" for k, i in enumerate(IDS) if (D / "audio" / f"{i}.wav").exists())
    fc = ";".join(filt) + f";{labels}amix=inputs={len(filt)}:normalize=0,loudnorm=I=-14:TP=-1.5[a]"
    (D / "video").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", str(q / "%05d.jpg"), *ent, "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "192k",
                    "-t", f"{TOTAL:.2f}", str(D / "video" / "final.mp4")], check=True)
    shutil.rmtree(q)
    print("ok", round(TOTAL, 1), "s")


if __name__ == "__main__":
    render()
