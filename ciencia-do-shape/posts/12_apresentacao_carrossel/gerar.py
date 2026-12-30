#!/usr/bin/env python3
"""Carrossel de apresentação da Duda (6 slides, fundo com cenários). Uso: python3 gerar.py"""
import os
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'slides'))
CSS="""body{margin:0;width:1080px;height:1350px;font-family:Inter,Arial;color:#fff;overflow:hidden;position:relative;background:#0B1E3B}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,30,59,.15) 0%,rgba(11,30,59,.55) 45%,rgba(11,30,59,.95) 78%)}
.tx{position:absolute;left:66px;right:66px;bottom:110px}
.k{font-weight:900;font-size:30px;letter-spacing:3px;color:#2DD4BF}
h1{font-weight:900;font-size:96px;line-height:1.0;letter-spacing:-2px;margin:14px 0 22px}
h2{font-weight:900;font-size:66px;line-height:1.05;letter-spacing:-1.5px;margin:12px 0 24px}
p{font-size:38px;line-height:1.35;margin:0 0 18px;opacity:.95}
.it{display:flex;gap:20px;align-items:flex-start;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.22);border-radius:26px;padding:18px 24px;margin-bottom:16px;backdrop-filter:blur(6px)}
.it .e{font-size:44px}.it b{display:block;font-size:36px}.it span{font-size:29px;opacity:.85}
.pill{display:inline-block;background:#2DD4BF;color:#0B1E3B;border-radius:40px;padding:8px 24px;font-weight:900;font-size:30px;margin:0 10px 10px 0}
.n{position:absolute;top:56px;right:62px;font-weight:900;font-size:26px;opacity:.7}.ia{position:absolute;top:56px;left:62px;font-size:22px;opacity:.7}"""
def it(e,b,s): return f"<div class=it><div class=e>{e}</div><div><b>{b}</b><span>{s}</span></div></div>"
S=[("bg_5_fala.jpg","""<div class=k>PRAZER 🩷</div><h1>Eu sou a Duda</h1><p>Aqui eu traduzo o que a ciência diz sobre <b>treino, comida e corpo</b>, em conversa de amiga.</p><span class=pill>arrasta →</span>"""),
("bg_2_bancada.jpg","""<div class=k>POR QUE ESSE PERFIL</div><h2>Tem muita regra na internet. Pouca explicação.</h2><p>Eu leio os estudos e te conto o que eles mostram de verdade, o que não mostram, e o que muda no seu dia.</p>"""),
("bg_4_corredor.jpg","<div class=k>O QUE VOCÊ VAI ENCONTRAR</div><h2>Toda semana</h2>"+it('🏋️‍♀️','Semana de treino','toda segunda, pronta pra salvar')+it('📄','Estudo da semana','o que a pesquisa achou, sem enrolação')+it('🔍','Mito × dado','"peso masculiniza?", "creatina incha?"')+it('🥗','Nutrição prática','proteína, creatina e comida de verdade')),
("bg_1_geladeira.jpg","<div class=k>MEU COMBINADO COM VOCÊ</div><h2>Do jeito certo</h2>"+it('📚','Tudo com fonte','o estudo aparece no post')+it('🚫','Sem promessa milagrosa','nada de "seque em 21 dias"')+it('🤍','Sem culpa','faltou no treino? segue o jogo')),
("bg_3_maca_lente.jpg","""<div class=k>COMENTA QUERO</div><h2>Material de graça no direct</h2><p>Em alguns posts eu deixo uma tabela, checklist ou semana de treino. É só comentar <b>QUERO</b> que eu te mando.</p>"""),
("bg_5_fala.jpg","""<div class=k>BORA?</div><h2>Segue e me conta: qual é a sua maior dúvida hoje?</h2><p>Ela pode virar o próximo post 👇</p><p style="font-size:24px;opacity:.7;margin-top:30px">Conteúdo educativo, não substitui nutricionista, médico ou profissional de Educação Física.</p>""")]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page(viewport={'width':1080,'height':1350})
    for i,(bg,c) in enumerate(S,1):
        h=f"<div class=bg style=\"background-image:url({bg})\"></div><div class=sh></div><div class=n>{i}/{len(S)}</div><div class=tx>{c}</div>"
        open('_t.html','w').write(f"<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body>{h}</body></html>");pg.goto('file://'+os.path.abspath('_t.html'));pg.wait_for_timeout(400);pg.screenshot(path=f'slide_{i:02d}.jpg',type='jpeg',quality=92)
    b.close()
os.remove('_t.html')
