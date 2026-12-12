#!/usr/bin/env python3
"""Anúncios de IMAGEM "o material por dentro" (estilo das refs da Biblioteca de Anúncios, 05/12/2026):
o criativo é o próprio produto (páginas reais + capas), tamanho do material como gancho, preço no fim.
  Primeira Classe: pc_mapas · pc_zoom · pc_kit      Palavra Viva: fe_paginas · fe_zoom · fe_kit
Páginas/capas vêm de pastas privadas (scratchpad e estúdio), não vão pro repo; só o PNG final.
Uso (em eagle-english/): CHROMIUM_PATH=/opt/pw-browsers/chromium python3 posts/anuncios-material-1/gerar.py
"""
import base64, os
from pathlib import Path
from playwright.sync_api import sync_playwright

P = Path(__file__).resolve().parent
OUT = P / "estaticos"; OUT.mkdir(exist_ok=True)
SP = Path(os.environ.get("SCRATCH", "/tmp/claude-0/-home-user-Victor1Paim/47b42f0e-b7c1-5615-b6eb-ba2706ed2548/scratchpad"))
MAT, CAP = SP / "mat", SP / "capas_ebooks/final"
FE = Path("/home/user/estudio-ofertas/ofertas/projetos/eagle-english/produtos/eagle-fe/_previas")


def d(p):
    return "data:image/png;base64," + base64.b64encode(Path(p).read_bytes()).decode()


FONTES = ('<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800;900'
          '&family=Caveat:wght@700&display=swap" rel="stylesheet">')


def pagina(corpo, tema="pc"):
    cor = "#e0313f" if tema == "pc" else "#c9871a"
    return f"""<html><head>{FONTES}<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1350px;overflow:hidden}}
body{{font-family:Poppins,sans-serif;color:#0d1b3e;position:relative;background:#f6f1e6}}
body::before,body::after{{content:'';position:absolute;border-radius:50%;opacity:.55}}
body::before{{width:520px;height:520px;background:#f3df9c;right:-170px;top:-150px}}
body::after{{width:440px;height:440px;background:#cfe3c4;left:-170px;bottom:-140px}}
.tag{{position:absolute;top:56px;left:0;right:0;text-align:center;z-index:2}}
.tag span{{background:#0d1b3e;color:#fff;font-weight:800;font-size:24px;letter-spacing:.08em;padding:9px 24px;border-radius:10px}}
h1{{position:absolute;top:122px;left:60px;right:60px;text-align:center;font-weight:800;font-size:60px;line-height:1.12;
 letter-spacing:-.015em;z-index:2}}
.hl{{background:linear-gradient(transparent 52%,#f7d54a 52%);padding:0 6px}}
.red{{color:{cor}}}
.pg{{position:absolute;background:#fff;border-radius:10px;box-shadow:0 18px 40px rgba(13,27,62,.25);overflow:hidden;z-index:3}}
.pg img{{display:block;width:100%}}
.pill{{position:absolute;z-index:5;background:#0d1b3e;color:#fff;font-weight:800;font-size:30px;padding:10px 26px;border-radius:999px}}
.pill b{{color:#f7d54a}}
.rodape{{position:absolute;left:60px;right:60px;bottom:58px;text-align:center;z-index:6}}
.sub{{font-weight:600;font-size:31px;line-height:1.3;margin-bottom:20px}}
.preco{{display:inline-flex;align-items:center;gap:18px;background:#fff;border:4px solid #0d1b3e;border-radius:22px;padding:12px 26px;
 font-weight:700;font-size:28px;box-shadow:0 8px 0 #0d1b3e}}
.preco b{{font-weight:900;font-size:46px;color:{cor}}}
.bt{{display:inline-block;margin-left:16px;background:{cor};color:#fff;font-weight:900;font-size:32px;padding:16px 30px;border-radius:18px;
 vertical-align:middle;box-shadow:0 8px 0 rgba(0,0,0,.25)}}
.chips{{position:absolute;left:60px;right:60px;z-index:6;display:flex;gap:14px;justify-content:center;flex-wrap:wrap}}
.chip{{background:#fff;border:3px solid #0d1b3e;border-radius:16px;padding:10px 18px;font-weight:700;font-size:26px}}
.chip i{{font-style:normal;display:inline-block;width:34px;height:34px;border-radius:50%;color:#fff;text-align:center;
 line-height:34px;font-size:22px;font-weight:900;margin-right:8px}}
.capa{{position:absolute;border-radius:8px;box-shadow:0 14px 30px rgba(13,27,62,.3);z-index:3}}
.mao{{font-family:Caveat,cursive;font-size:44px;color:{cor};position:absolute;z-index:6}}
</style></head><body>{corpo}</body></html>"""


def crop(img, y0, y1, w, x0=0, x1=100):
    """recorta a página (PIL) na faixa y0–y1 / x0–x1 (% ) e mostra com largura w"""
    from PIL import Image
    import io
    im = Image.open(img).convert("RGB"); W, H = im.size
    c = im.crop((int(W * x0 / 100), int(H * y0 / 100), int(W * x1 / 100), int(H * y1 / 100)))
    b = io.BytesIO(); c.save(b, "PNG")
    return f"<img src='data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}' style='width:{w}px'>"


def preco(valor, parcelas, tema):
    return (f"<div class=preco><span>R$</span><b>{valor}</b><span style='text-align:left;line-height:1.15'>pagamento único<br>"
            f"ou até {parcelas}x no cartão</span></div><span class=bt>Saiba mais 👇</span>")


PC_PRECO = preco("29,90", 5, "pc")
FE_PRECO = preco("37", 6, "fe")
m = {k: MAT / f for k, f in (("aero", "m350_5-005.png"), ("voo", "m350_12-012.png"), ("metro", "m350_40-040.png"),
                                 ("mm", "mm_5-05.png"), ("aula", "aula.png"))}
f = {k: FE / f"{k}.png" for k in ("oracoes_04", "devocional_05", "hinos_03", "mapas_03", "versiculos_04")}

CRIATIVOS = {
    # ---------- PRIMEIRA CLASSE ----------
    "pc_mapas": ("pc", f"""<div class=tag><span>EAGLE PRIMEIRA CLASSE</span></div>
<h1>2.100 frases de inglês viraram <span class=hl>350 mapas</span> assim.</h1>
<div class=pg style='width:440px;left:40px;top:400px;transform:rotate(-7deg)'>{crop(m['voo'], 7, 70, 440)}</div>
<div class=pg style='width:440px;left:600px;top:390px;transform:rotate(6deg)'>{crop(m['metro'], 7, 70, 440)}</div>
<div class=pg style='width:580px;left:250px;top:370px;z-index:4'>{crop(m['aero'], 7, 84, 580)}</div>
<div class=pill style='left:355px;top:300px'>mapa <b>001</b> de 350</div>
<div class=rodape><div class=sub>Cada situação numa página: frase pronta,<br>tradução e pronúncia do jeito que se lê.</div>{PC_PRECO}</div>"""),

    "pc_zoom": ("pc", f"""<div class=tag><span>EAGLE PRIMEIRA CLASSE</span></div>
<h1>Cada mapa: <span class=hl>6 frases prontas</span><br>pra uma situação real.</h1>
<div class=pg style='width:900px;left:90px;top:300px'>{crop(m['aero'], 7, 50, 900, 3, 97)}</div>
<div class=chips style='top:880px'>
 <span class=chip><i style='background:#0d1b3e'>1</i>a frase em inglês</span>
 <span class=chip><i style='background:#6b7280'>2</i>a tradução</span>
 <span class=chip><i style='background:#e0313f'>3</i>como se fala</span></div>
<div class=rodape><div class=sub>Aeroporto, hotel, restaurante, compras…<br>35 situações do dia a dia.</div>{PC_PRECO}</div>"""),

    "pc_kit": ("pc", f"""<div class=tag><span>EAGLE PRIMEIRA CLASSE</span></div>
<h1>O que vem no <span class=hl>Primeira Classe</span>:</h1>
<div class=pg style='width:640px;left:220px;top:250px;border:6px solid #fff'><img src="{d(m['aula'])}"></div>
<div class=pill style='left:250px;top:228px'>🎬 <b>10 aulas</b> gravadas</div>
<div class=mao style='left:70px;top:575px;transform:rotate(-6deg)'>+ 7 materiais 👇</div>
""" + "".join(
        f"<img class=capa src='{d(CAP / 'Primeira_Classe' / c)}' style='width:210px;left:{x}px;top:{y}px;transform:rotate({r}deg)'>"
        for c, x, y, r in (("capa_02_350_Mapas_Visuais.png", 70, 650, -6), ("capa_03_500_Frases.png", 300, 665, -2),
                           ("capa_01_Guia_de_21_Dias.png", 530, 655, 3), ("capa_06_Mapas_Mentais_de_Gramatica.png", 780, 650, 7),
                           ("capa_05_Cards_de_Gramatica.png", 190, 760, -4), ("capa_04_100_Combinacoes_de_Verbos.png", 430, 770, 1),
                           ("capa_07_Caderno_de_Exercicios.png", 670, 760, 5))) + f"""
<div class=rodape><div class=sub style='margin-bottom:16px'>Sem mensalidade. Acesso no e-mail na hora.</div>{PC_PRECO}</div>"""),

    # ---------- PALAVRA VIVA ----------
    "fe_paginas": ("fe", f"""<div class=tag><span>EAGLE FÉ · PALAVRA VIVA</span></div>
<h1>Versículos, orações e hinos em inglês viraram <span class=hl>páginas assim</span>.</h1>
<div class=pg style='width:440px;left:40px;top:400px;transform:rotate(-7deg)'>{crop(f['hinos_03'], 2, 62, 440)}</div>
<div class=pg style='width:440px;left:600px;top:390px;transform:rotate(6deg)'>{crop(f['devocional_05'], 2, 62, 440)}</div>
<div class=pg style='width:600px;left:240px;top:380px;z-index:4'>{crop(f['oracoes_04'], 2, 62, 600)}</div>
<div class=pill style='left:395px;top:305px'>oração <b>1</b> de 9</div>
<div class=rodape><div class=sub>O texto em inglês, a tradução e a pronúncia<br>do jeito que se lê. E o áudio de tudo.</div>{FE_PRECO}</div>"""),

    "fe_zoom": ("fe", f"""<div class=tag><span>EAGLE FÉ · PALAVRA VIVA</span></div>
<h1>5 minutos por dia, em inglês:<br><span class=hl>versículo, frases e oração</span></h1>
<div class=pg style='width:900px;left:90px;top:300px'>{crop(f['devocional_05'], 2, 39, 900)}</div>
<div class=chips style='top:1060px'>
 <span class=chip>📖 devocional de 21 dias</span><span class=chip>🗣️ pronúncia escrita</span><span class=chip>🎧 áudio</span></div>
<div class=rodape>{FE_PRECO}</div>"""),

    "fe_kit": ("fe", """<div class=tag><span>EAGLE FÉ · PALAVRA VIVA</span></div>
<h1>Inglês com a Palavra:<br><span class=hl>tudo o que vem</span></h1>
""" + "".join(
        f"<img class=capa src='{d(CAP / 'Eagle_Fe' / c)}' style='width:250px;left:{x}px;top:{y}px;transform:rotate({r}deg)'>"
        for c, x, y, r in (("capa_01_30_Versiculos.png", 75, 330, -6), ("capa_02_Guia_de_Oracoes.png", 415, 315, 0),
                           ("capa_03_Devocional_21_Dias.png", 755, 330, 6), ("capa_04_Mapas_da_Fe.png", 245, 600, -3),
                           ("capa_05_Hinos.png", 585, 600, 4))) + f"""
<div class=chips style='top:950px'><span class=chip>30 versículos</span><span class=chip>9 orações</span><span class=chip>21 dias</span>
<span class=chip>3 hinos</span><span class=chip>🎧 áudio de tudo</span></div>
<div class=rodape>{FE_PRECO}</div>"""),
}

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
    for nome, (tema, corpo) in CRIATIVOS.items():
        pg = nav.new_page(viewport={"width": 1080, "height": 1350})
        pg.set_content(pagina(corpo, tema), wait_until="networkidle"); pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / f"{nome}.png")); pg.close()
    nav.close()
print("ok")
