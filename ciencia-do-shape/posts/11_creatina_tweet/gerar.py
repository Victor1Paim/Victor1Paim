#!/usr/bin/env python3
"""Carrossel estilo tweet: creatina e a balança. Uso: python3 gerar.py"""
import os
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'slides'))
CSS="""body{margin:0;width:1080px;height:1350px;background:#fff;font-family:Inter,Arial;color:#0F1419;display:flex;flex-direction:column;justify-content:center;padding:0 80px;box-sizing:border-box;position:relative}
.hd{display:flex;align-items:center;gap:22px;margin-bottom:38px}.av{width:120px;height:120px;border-radius:50%;background:url(avatar.jpg) center/cover}
.nm{font-weight:800;font-size:40px}.at{font-size:34px;color:#536471;margin-top:4px}
p{font-size:46px;line-height:1.32;margin:0 0 32px}
.card{background:#0B1E3B;border-radius:34px;padding:36px 26px;display:flex;justify-content:space-around;align-items:center;margin-top:10px;box-shadow:0 18px 40px rgba(11,30,59,.18)}
.c{text-align:center}.lb{font-size:24px;font-weight:800;letter-spacing:3px;color:#9fb0c8}.lb.v{color:#2DD4BF}.n{font-size:76px;font-weight:900;color:#fff;letter-spacing:-2px}.n.v{color:#2DD4BF}.s{font-size:24px;color:#9fb0c8;margin-top:6px}.ar{font-size:60px;color:#2DD4BF;font-weight:900}
.pg{position:absolute;top:50px;right:60px;background:#eee;border-radius:30px;padding:8px 20px;font-size:26px;color:#555}
ul{margin:0;padding-left:36px}li{font-size:42px;line-height:1.3;margin-bottom:22px}.fn{font-size:22px;color:#536471;line-height:1.35;margin-top:10px}"""
H='<div class=hd><div class=av></div><div><div class=nm>Duda | Ciência do Shape</div><div class=at>@cienciadoshape.br</div></div></div>'
S=[
"""<p>Subiu na balança na primeira semana de creatina?</p><p>Calma, amiga. Não é gordura.</p><p>Deixa eu te mostrar o que é 👉</p><div class=card><div class=c><div class=lb>GORDURA</div><div class=n>0 kg</div></div><div class=ar>·</div><div class=c><div class=lb v>ÁGUA NO MÚSCULO</div><div class=n v>+0,5 a 2 kg</div><div class=s>nas primeiras semanas</div></div></div>""",
"""<p>A creatina puxa água pra <b>dentro</b> do músculo.</p><p>Não é aquela retenção debaixo da pele, que deixa a gente com cara de inchada.</p><p>É água dentro da célula muscular. Por isso a balança mexe e o espelho quase não.</p>""",
"""<p>E o quanto sobe depende de como você toma.</p><p>Com a tal da "saturação" (20 g por dia, por uns 5 a 7 dias) sobe mais e mais rápido.</p><p>Com 3 a 5 g por dia, sobe menos e bem devagar.</p><div class=card><div class=c><div class=lb>SATURAÇÃO</div><div class=n>20 g</div><div class=s>por 5–7 dias</div></div><div class=ar>×</div><div class=c><div class=lb v>MANUTENÇÃO</div><div class=n v>3–5 g</div><div class=s>todo dia</div></div></div>""",
"""<p>"Mas eu me sinto inchada, Duda."</p><p>Pode ser outra coisa: TPM, sal, menos sono, intestino.</p><p>Nos estudos, a creatina não aumentou gordura. Com treino, o que cresce é músculo.</p><p>Olha a medida e a roupa, não só o número da balança.</p>""",
"""<p>E pra gente, mulher?</p><p>A gente costuma ter menos creatina estocada no corpo do que os homens.</p><p>As revisões mostram que ela é segura e útil pra mulheres em várias fases da vida.</p><p>Não é "suplemento de homem".</p>""",
"""<p>Os outros mitos, rapidinho:</p><ul><li><b>Rins:</b> em pessoas saudáveis, nas doses comuns, os estudos não mostram dano.</li><li><b>Cabelo:</b> um estudo de 2009 viu um hormônio subir. Queda de cabelo nunca foi medida nem confirmada.</li><li><b>Anabolizante:</b> não é. É uma substância que o seu corpo já produz.</li></ul>""",
"""<p><b>Resumo da amiga:</b></p><ul><li>3 a 5 g por dia, todo dia, qualquer horário.</li><li>Creatina monohidratada (a mais estudada).</li><li>A balança pode subir um pouco. Tudo bem 🩷</li></ul><p>Manda pra amiga que tem medo de creatina. E comenta QUERO que eu te mando a tabela por peso.</p><div class=fn>Fontes: Kreider et al., ISSN Position Stand, 2017 · Antonio et al., JISSN, 2021 · Smith-Ryan et al., Nutrients, 2021 · van der Merwe et al., 2009. Conteúdo educativo. Doença renal ou outra condição de saúde: fale com seu médico antes.</div>"""]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page(viewport={'width':1080,'height':1350})
    for i,c in enumerate(S,1):
        tag=f"<div class=pg>{i}/{len(S)}</div>" if i>1 else ""
        open('_t.html','w').write(f"<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body>{tag}{H}{c}</body></html>");pg.goto('file://'+os.path.abspath('_t.html'));pg.wait_for_timeout(300);pg.screenshot(path=f'slide_{i:02d}.jpg',type='jpeg',quality=93)
    b.close()
os.remove('_t.html')
