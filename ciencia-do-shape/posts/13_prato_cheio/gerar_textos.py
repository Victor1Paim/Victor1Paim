#!/usr/bin/env python3
"""Gera as camadas de texto (PNG transparente 1080x1920) do Reel prato cheio."""
import os
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'over'))
P=[("Café da manhã · Nº 1","Omelete de 3 ovos com queijo branco, tomate e espinafre","~230 g · 24 g de proteína"),
("Almoço · Nº 2","Frango grelhado, arroz, feijão e salada","~400 g · 39 g de proteína"),
("Lanche · Nº 3","Iogurte natural com frutas e aveia","~300 g · 10 g de proteína"),
("Janta · Nº 4","Patinho moído com purê de abóbora e legumes","~350 g · 30 g de proteína"),
("Ceia · Nº 5","Crepioca recheada com atum","~170 g · 22 g de proteína")]
CSS="body{margin:0;width:1080px;height:1920px;background:transparent;font-family:Inter,Arial;color:#fff}"
T="<div style='position:absolute;left:70px;right:70px;top:170px;text-shadow:0 2px 14px rgba(0,0,0,.7)'><div style='font-size:34px;font-weight:600;opacity:.85'>{a}</div><div style='font-size:64px;font-weight:800;line-height:1.1;margin:10px 0 14px'>{b}</div><div style='font-size:34px;font-weight:600;opacity:.9'>{c}</div></div>"
G="<div style='position:absolute;left:70px;right:70px;top:1380px;text-align:center;font-size:72px;font-weight:800;line-height:1.15;text-shadow:0 3px 18px rgba(0,0,0,.8)'>{t}</div>"
F="""<div style='position:absolute;inset:0;background:#0F2A1F;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 90px'>
<div style='font-size:58px;font-weight:800;line-height:1.2'>Quer o cardápio<br>com as porções?</div>
<div style='font-size:40px;margin-top:70px;opacity:.85'>Comenta</div><div style='font-size:118px;font-weight:900;color:#F5C518;letter-spacing:4px'>CARDÁPIO</div>
<div style='font-size:40px;opacity:.85'>que eu te mando no direct 📩</div>
<div style='position:absolute;bottom:200px;left:80px;right:80px;font-size:28px;opacity:.6'>Total ≈ 125 g de proteína no dia · valores aproximados (TACO/Unicamp) · conteúdo educativo, não é prescrição</div></div>"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page(viewport={'width':1080,'height':1920})
    def shot(h,n):
        pg.set_content(f"<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body>{h}</body></html>");pg.wait_for_timeout(200);pg.screenshot(path=n,omit_background=True)
    for i,(a,bb,c) in enumerate(P,1): shot(T.format(a=a,b=bb,c=c),f't{i}.png')
    shot(G.format(t="Um dia de prato cheio<br>com +100 g de proteína"),'gA.png')
    shot(G.format(t="O que eu como num dia<br>pra bater +100 g de proteína"),'gB.png')
    shot(F,'final.png')
    b.close()
