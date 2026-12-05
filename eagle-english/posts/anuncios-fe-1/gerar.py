#!/usr/bin/env python3
"""Criativos do Eagle Fé: Palavra Viva (Meta Ads) -> destino /fe-teste (teste da fé).
  estaticos/versiculo.png  4:5  "Consegue ler esse versículo em inglês?" (Salmo 23:1 KJV)
  estaticos/painosso.png   4:5  "Já pensou orar o Pai Nosso em inglês?"
  estaticos/teste.png      4:5  "Como anda a fé hoje?" (teste da fé, 1 minuto)
  video/salmo23.mp4        9:16 ~21 s, áudio real do produto (voz Achird) + cartão do teste
Só HTML/ffmpeg (sem API). Áudio lido da pasta privada do produto (não vai pro repo).
Uso (em eagle-english/): CHROMIUM_PATH=/opt/pw-browsers/chromium python3 posts/anuncios-fe-1/gerar.py
"""
import os, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

P = Path(__file__).resolve().parent
(P / "estaticos").mkdir(exist_ok=True)
(P / "video").mkdir(exist_ok=True)
VOZ = Path("/home/user/estudio-ofertas/ofertas/projetos/eagle-english/produtos/eagle-fe/voz/audio")

FONTES = ('<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800;900'
          '&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">')


def pagina(w, h, corpo):
    return f"""<html><head>{FONTES}<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{w}px;height:{h}px;overflow:hidden}}
body{{font-family:Poppins,sans-serif;color:#fff;position:relative;
 background:radial-gradient(ellipse 70% 45% at 50% 0%,rgba(242,193,78,.28),transparent 70%),
 linear-gradient(180deg,#10285e 0%,#0a1a42 55%,#050d24 100%)}}
.topo{{position:absolute;top:46px;left:0;right:0;text-align:center;font-weight:700;font-size:30px;opacity:.92;letter-spacing:.02em}}
.topo b{{color:#F2C14E}}
.bx{{position:absolute;left:70px;right:70px;text-align:center}}
h1{{font-weight:900;font-size:74px;line-height:1.06;letter-spacing:-.02em}}
.am{{color:#F2C14E}}
.sub{{font-weight:600;font-size:36px;line-height:1.3;opacity:.9;margin-top:20px}}
.card{{background:rgba(255,255,255,.07);border:3px solid rgba(242,193,78,.45);border-radius:36px;padding:44px 46px;text-align:left}}
.en{{font-family:'Playfair Display',serif;font-weight:700;font-size:58px;line-height:1.18}}
.pr{{font-weight:700;font-size:38px;color:#F2C14E;margin-top:24px;line-height:1.25}}
.pr::before{{content:'🗣️ ';}}
.pt{{font-weight:500;font-size:34px;opacity:.85;margin-top:20px;line-height:1.3}}
.ref{{font-weight:600;font-size:26px;opacity:.6;margin-top:22px;letter-spacing:.04em}}
.bt{{display:inline-block;background:#F2C14E;color:#0a1a42;font-weight:900;font-size:44px;padding:18px 50px;border-radius:999px}}
.chip{{display:block;background:rgba(255,255,255,.08);border:3px solid rgba(255,255,255,.2);border-radius:26px;
 padding:22px 30px;font-weight:700;font-size:38px;margin-top:20px;text-align:left}}
.cruz{{font-size:120px;line-height:1}}
</style></head><body><div class=topo>🦅 Eagle English BR · <b>Eagle Fé</b></div>{corpo}</body></html>"""


SALMO = ("The LORD is my shepherd;<br>I shall not want.", "dâ lórd iz mái chépard; ái chél nót uónt",
         "O Senhor é o meu pastor; nada me faltará.", "PSALM 23:1 · KJV")
PAI = ("Our Father which art in heaven, Hallowed be thy name.", "áuar fádar uítch árt in réven, rélôud bí dái nêim",
       "Pai nosso, que estás no céu, santificado seja o teu nome.", "MATTHEW 6:9 · KJV")


def card(v, en=True, pr=True, pt=True, tam=58):
    e, p, t, r = v
    return ("<div class=card>"
            + (f"<div class=en style='font-size:{tam}px'>{e}</div>" if en else "")
            + (f"<div class=pr>{p}</div>" if pr else "")
            + (f"<div class=pt>{t}</div>" if pt else "")
            + f"<div class=ref>{r}</div></div>")


ESTATICOS = {
    "versiculo": f"""<div class=bx style='top:150px'><h1>Consegue ler esse<br>versículo <span class=am>em inglês?</span> 📖</h1></div>
<div class=bx style='top:420px'>{card(SALMO)}</div>
<div class=bx style='top:1010px'><div class=sub style='margin:0 0 26px'>Versículos, orações e hinos com pronúncia,<br>tradução e áudio pra repetir</div>
<div class=bt>Faça o teste da fé 👇</div></div>""",
    "painosso": f"""<div class=bx style='top:150px'><h1>Já pensou orar o<br><span class=am>Pai Nosso em inglês?</span> 🙏</h1></div>
<div class=bx style='top:420px'>{card(PAI, tam=54)}</div>
<div class=bx style='top:1010px'><div class=sub style='margin:0 0 26px'>Do jeito que se lê em português,<br>mesmo começando do zero</div>
<div class=bt>Faça o teste da fé 👇</div></div>""",
    "teste": """<div class=bx style='top:150px'><div class=cruz>🙏</div><h1 style='margin-top:20px'>Como anda<br><span class=am>a fé hoje?</span></h1>
<div class=sub>Teste da fé · 7 perguntas · 1 minuto</div></div>
<div class=bx style='top:560px;left:150px;right:150px'>
<span class=chip>🔥 Firme, querendo ir além</span><span class=chip>💧 Com sede de mais</span>
<span class=chip>😮‍💨 Cansada, precisando de força</span><span class=chip>🌱 Recomeçando</span></div>
<div class=bx style='top:1130px'><div class=bt>Fazer o teste da fé 👇</div>
<div class=sub style='font-size:28px;margin-top:18px;opacity:.7'>No fim: um versículo pra este momento, em inglês</div></div>""",
}

# cenas do vídeo 9:16 (duração em s)
V = 1080, 1920
CENAS = [
    (2.8, """<div class=bx style='top:700px'><h1 style='font-size:96px'>Você já leu<br>a Bíblia<br><span class=am>em inglês?</span> 📖</h1></div>"""),
    (4.3, f"""<div class=bx style='top:560px'><h1 style='font-size:60px'>Ouve só 🎧</h1></div>
<div class=bx style='top:720px'>{card(SALMO, pr=False, pt=False, tam=74)}</div>"""),
    (4.4, f"""<div class=bx style='top:560px'><h1 style='font-size:60px'>Agora lê <span class=am>assim</span> e repete 🗣️</h1></div>
<div class=bx style='top:720px'>{card(SALMO, pt=False, tam=74)}</div>"""),
    (3.4, f"""<div class=bx style='top:560px'><h1 style='font-size:60px'>E entende <span class=am>cada palavra</span> ✨</h1></div>
<div class=bx style='top:720px'>{card(SALMO, tam=74)}</div>"""),
    (3.4, """<div class=bx style='top:560px'><h1 style='font-size:76px'>30 versículos<br>9 orações<br>3 hinos</h1>
<div class=sub style='font-size:42px;margin-top:34px'>com pronúncia escrita,<br>tradução e áudio</div>
<div class=sub style='font-size:34px;margin-top:40px;opacity:.7'>Eagle Fé: <b class=am>Palavra Viva</b></div></div>"""),
    (3.4, """<div class=bx style='top:600px'><div class=cruz>🙏</div><h1 style='font-size:84px;margin-top:24px'>Como anda<br><span class=am>a fé hoje?</span></h1>
<div class=sub style='font-size:40px'>Faça o teste da fé · 1 minuto</div>
<div class=bt style='margin-top:50px;font-size:50px'>Toque em Saiba mais 👇</div></div>"""),
]
FADE = 0.35

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)

    def foto(html, saida, w, h):
        pg = nav.new_page(viewport={"width": w, "height": h})
        pg.set_content(html, wait_until="networkidle"); pg.wait_for_timeout(800)
        pg.screenshot(path=str(saida)); pg.close()

    for nome, corpo in ESTATICOS.items():
        foto(pagina(1080, 1350, corpo), P / "estaticos" / f"{nome}.png", 1080, 1350)
    tmp = Path(tempfile.mkdtemp())
    for i, (_, corpo) in enumerate(CENAS):
        foto(pagina(*V, corpo), tmp / f"c{i}.png", *V)
    nav.close()

# vídeo: cenas com leve zoom + xfade; voz do produto (vs_01) entra nas cenas 2 e 3
ins, filt = [], []
for i, (d, _) in enumerate(CENAS):
    ins += ["-loop", "1", "-t", f"{d + FADE}", "-i", str(tmp / f"c{i}.png")]
    filt.append(f"[{i}:v]scale=1188:-1,zoompan=z='min(zoom+0.0006,1.05)':d={int((d + FADE) * 30)}:s=1080x1920:fps=30,setsar=1[v{i}]")
ult, t = "v0", CENAS[0][0]
for i in range(1, len(CENAS)):
    filt.append(f"[{ult}][v{i}]xfade=transition=fade:duration={FADE}:offset={t:.2f}[x{i}]")
    ult, t = f"x{i}", t + CENAS[i][0]
n = len(CENAS)
voz = str(VOZ / "vs_01.wav")
ins += ["-i", voz, "-i", voz]
ini2 = CENAS[0][0] + 0.3
ini3 = CENAS[0][0] + CENAS[1][0] + 0.4
filt.append(f"[{n}:a]adelay={int(ini2 * 1000)}:all=1[a1];[{n + 1}:a]adelay={int(ini3 * 1000)}:all=1[a2];"
            f"[a1][a2]amix=inputs=2:normalize=0,apad,loudnorm=I=-14:TP=-1.5,atrim=0:{t:.2f}[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(filt),
                "-map", f"[{ult}]", "-map", "[a]", "-t", f"{t:.2f}", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart",
                str(P / "video" / "salmo23.mp4")], check=True)
print("ok", round(t, 1), "s")
