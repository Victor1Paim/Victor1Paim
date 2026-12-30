#!/usr/bin/env python3
"""Criativo "recibo" (formato da ref de 08/12): a oferta inteira vira uma nota fiscal. Gera estaticos/pc_recibo.png.
Uso (em eagle-english/): CHROMIUM_PATH=/opt/pw-browsers/chromium python3 posts/anuncios-material-1/recibo.py"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
P = Path(__file__).resolve().parent
# Valores avulsos definidos pelo usuário em 09/12.
ITENS = [("10 aulas em vídeo", "pronúncia e fala", 37.00), ("350 mapas visuais", "2.100 frases prontas", 19.90),
         ("Guia de 21 dias", "15 min por dia", 14.90), ("Cards de gramática", "do to be ao present perfect", 14.90),
         ("Mapas mentais", "resumos de 1 página", 14.90), ("100 combinações de verbos", "com exercícios", 9.90),
         ("500 frases do dia a dia", "versão de bolso", 9.90), ("Caderno de exercícios", "com gabarito", 14.90)]
brl = lambda v: "R$ " + f"{v:.2f}".replace(".", ",")
SOMA = sum(v for *_, v in ITENS)
linhas = "".join(f'<div class="it"><div><b>{a}</b><small>{b}</small></div><span>{brl(v)}</span></div>' for a, b, v in ITENS)
HTML = f"""<html><head><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800;900&family=Courier+Prime:wght@400;700&display=swap" rel="stylesheet"><style>
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1080px;height:1350px;overflow:hidden}}
body{{background:#f6f1e6;font-family:Poppins,sans-serif;color:#0d1b3e;position:relative}}
body::before{{content:'';position:absolute;width:520px;height:520px;border-radius:50%;background:#f3df9c;opacity:.55;right:-170px;top:-150px}}
h1{{position:absolute;top:50px;left:60px;right:60px;text-align:center;font-weight:800;font-size:56px;line-height:1.1;z-index:2}}
.hl{{background:linear-gradient(transparent 52%,#f7d54a 52%);padding:0 6px}}
.nota{{position:absolute;top:210px;left:170px;width:740px;background:#fff;padding:40px 48px 30px;font-family:'Courier Prime',monospace;
 box-shadow:0 22px 50px rgba(13,27,62,.25);transform:rotate(-1.5deg);z-index:3}}
.nota::after{{content:'';position:absolute;left:0;right:0;bottom:-18px;height:18px;
 background:linear-gradient(135deg,#fff 50%,transparent 50%) 0 0/36px 18px,linear-gradient(-135deg,#fff 50%,transparent 50%) 18px 0/36px 18px}}
.cab{{text-align:center;border-bottom:3px dashed #0d1b3e;padding-bottom:14px;margin-bottom:12px}}
.cab b{{font-size:34px;letter-spacing:.05em}} .cab small{{display:block;font-size:20px;color:#555}}
.it{{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dotted #bbb}}
.it b{{font-size:25px;display:block}} .it small{{font-size:18px;color:#666}} .it span{{font-size:26px;color:#9a9a9a;font-weight:700;white-space:nowrap;text-decoration:line-through;text-decoration-thickness:3px;text-decoration-color:#8a8a8a}} .so{{display:flex;justify-content:space-between;align-items:baseline;font-size:26px;margin-top:10px;color:#666}} .so s{{color:#e0313f}}
.tot{{display:flex;justify-content:space-between;align-items:center;border-top:3px dashed #0d1b3e;margin-top:14px;padding-top:22px;padding-bottom:8px}}
.tot b{{font-size:26px}} .tot strong{{font-size:58px;color:#e0313f;position:relative;padding:4px 22px}} .tot strong::after{{content:'';position:absolute;inset:-14px -12px -10px -16px;border:5px solid #e0313f;border-radius:50%;transform:rotate(-4deg)}}
.pg{{font-size:20px;text-align:right;color:#444}} .fim{{text-align:center;font-size:19px;color:#666;margin-top:12px}}
.rod{{position:absolute;left:60px;right:60px;bottom:60px;text-align:center;z-index:6}}
.bt{{display:inline-block;background:#e0313f;color:#fff;font-weight:900;font-size:36px;padding:18px 40px;border-radius:18px;box-shadow:0 8px 0 rgba(0,0,0,.25)}}
.sub{{font-weight:600;font-size:28px;margin-bottom:18px}}
</style></head><body>
<h1>Seu inglês inteiro<br>numa <span class="hl">nota só.</span></h1>
<div class="nota"><div class="cab"><b>EAGLE PRIMEIRA CLASSE</b><small>pagamento único · acesso no e-mail na hora</small></div>
{linhas}
<div class="so"><span>Separado:</span><s>{brl(SOMA)}</s></div>
<div class="tot"><b>NO PRIMEIRA CLASSE</b><strong>R$ 29,90</strong></div>
<div class="pg">ou até 5x no cartão · tem desconto no Pix</div>
<div class="fim">sem mensalidade · 7 dias de garantia</div></div>
<div class="rod"><div class="sub">Frases prontas com a pronúncia escrita do jeito que se lê.</div><span class="bt">Comprar agora 👇</span></div>
</body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
    pg = b.new_page(viewport={"width": 1080, "height": 1350}); pg.set_content(HTML); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(P / "estaticos/pc_recibo.png")); b.close()
print("ok", P / "estaticos/pc_recibo.png")
