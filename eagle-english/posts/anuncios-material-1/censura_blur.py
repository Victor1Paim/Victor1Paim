#!/usr/bin/env python3
"""Anúncio "conteúdo oculto" (ref. do usuário 09/12): foto de viagem com um quadro borrado + ícone de olho cortado.
Gera estaticos/pc_censurado.png. Fundo: quadro da biblioteca Maldivas (estaticos/_fundo_censura.jpg)."""
import base64, os
from pathlib import Path
from playwright.sync_api import sync_playwright
P = Path(__file__).resolve().parent
FUNDO = "data:image/jpeg;base64," + base64.b64encode((P / "estaticos/_fundo_censura.jpg").read_bytes()).decode()
OLHO = '<svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>'
HTML = f"""<html><head><link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet"><style>
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1080px;height:1350px;overflow:hidden}}
body{{background:url({FUNDO}) center/cover;font-family:Inter,sans-serif;color:#fff;position:relative}}
.q{{position:absolute;left:120px;top:250px;width:840px;height:840px;backdrop-filter:blur(38px) brightness(.62);-webkit-backdrop-filter:blur(38px) brightness(.62);
 display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px}}
.ic{{width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;margin-bottom:46px}}
h1{{font-weight:800;font-size:58px;margin-bottom:28px;text-shadow:0 2px 12px rgba(0,0,0,.3)}}
p{{font-weight:500;font-size:34px;line-height:1.45;opacity:.92}}
.rod{{position:absolute;bottom:56px;left:0;right:0;text-align:center;font-size:24px;font-weight:600;opacity:.8}}
</style></head><body>
<div class="q"><div class="ic">{OLHO}</div>
<h1>Fale inglês na viagem</h1>
<p>Sem decoreba e sem mensalidade.<br>Frase pronta com a pronúncia escrita<br>do jeito que se lê.</p>
<div class="rod">Eagle Primeira Classe · até 5x no cartão · desconto no Pix</div></div>
</body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
    pg = b.new_page(viewport={"width": 1080, "height": 1350}); pg.set_content(HTML); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(P / "estaticos/pc_censurado.png")); b.close()
print("ok")
