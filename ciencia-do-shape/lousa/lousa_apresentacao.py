#!/usr/bin/env python3
"""Cartões de lousa da Ciência do Shape (guia "Lousa Ciência do Shape").
Uso: python3 lousa.py <saida_dir>  -> gera mecanismo.mp4, numero.mp4, veredito.mp4 (1080x1920, 30 fps, com alfa de saída por apagador)"""
import sys, os, subprocess, shutil
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
CSS = """
@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@500;700&family=Caveat:wght@700&display=swap');
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#0B1E3B}
#lousa{position:absolute;inset:0;background:#0B1E3B}
canvas{position:absolute;inset:0}
.mao{font-family:Caveat,cursive;font-weight:700;color:#fff;position:absolute;text-shadow:0 0 2px rgba(255,255,255,.35),1px 1px 0 rgba(255,255,255,.15);opacity:.95}
.heroi{font-family:'Archivo Black';color:#FFD166;position:absolute;filter:none}
.fonte{font-family:Inter;font-weight:500;color:rgba(255,255,255,.78);position:absolute;font-size:30px;left:80px;right:80px;text-align:center}
svg.f{position:absolute;width:0;height:0}
"""
SVGF = """<svg class=f><filter id=giz x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type=fractalNoise baseFrequency=1.4 numOctaves=2 seed=7 result=n/><feDisplacementMap in=SourceGraphic in2=n scale=3.5/></filter></svg>"""
JS = """
function E(x){x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)}
function L(a,b,t){return Math.max(0,Math.min(1,(t-a)/(b-a)))}
function poeira(){const c=document.getElementById('cv'),g=c.getContext('2d');c.width=1080;c.height=1920;let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<26;i++){const x=r()*1080,y=r()*1920,R=80+r()*260,gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(255,255,255,'+(0.025+r()*0.03)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-R,y-R,2*R,2*R)}
 for(let i=0;i<9000;i++){g.fillStyle='rgba(255,255,255,'+(r()*0.05)+')';g.fillRect(r()*1080,r()*1920,1+r()*2,1)}}
function escreve(el,a,b,t){el.style.clipPath='inset(-20px calc('+(100-100*E(L(a,b,t)))+'% - 40px) -20px -20px)'}
function apagador(t,ini){const k=L(ini,ini+0.5,t);document.getElementById('lousa').parentElement.style.clipPath=k>0?'inset(0 0 0 '+(100*k)+'%)':'none'}
"""
CARDS = {
 'series': (7.6, """
<div class=mao id=q style="top:300px;left:0;right:0;text-align:center;font-size:96px">toda semana aqui:</div>
<div id=lista style="position:absolute;top:560px;left:130px;right:100px">
 <div class=it id=i1><span class=ck>✓</span><span class=tx>Mito ou Verdade?</span></div>
 <div class=it id=i2><span class=ck>✓</span><span class=tx>Erro que te atrasa</span></div>
 <div class=it id=i3><span class=ck>✓</span><span class=tx>Explicado em 30 s</span></div>
 <div class=it id=i4><span class=ck>✓</span><span class=tx>Dia <b style="color:#FFD166;font-family:'Archivo Black'">X</b> de <b style="color:#FFD166;font-family:'Archivo Black'">365</b></span></div>
</div>
<style>.it{display:flex;align-items:center;gap:36px;margin:0 0 70px;font-family:Caveat;font-weight:700;color:#fff;font-size:92px}.ck{font-family:Inter;font-weight:700;color:#22C55E;font-size:90px;display:inline-block}</style>
""", """
function quadro(t){document.body.style.opacity=E(L(0,0.25,t));escreve(q,0.05,0.6,t);
 [0.23,1.67,3.11,5.35].forEach((a,k)=>{const el=document.getElementById('i'+(k+1));el.style.opacity=L(a,a+0.1,t);
  el.querySelector('.ck').style.transform='scale('+E(L(a,a+0.3,t))+')';escreve(el.querySelector('.tx'),a+0.1,a+0.8,t)});
 apagador(t,7.0)}"""),
}
os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    for nome, (dur, corpo, fn) in CARDS.items():
        pg.set_content(f"<html><head><style>{CSS}</style></head><body><div style='position:absolute;inset:0'><div id=lousa><canvas id=cv></canvas>{SVGF}{corpo}</div></div><script>{JS}{fn}</script></body></html>")
        pg.wait_for_timeout(1500); pg.evaluate("document.fonts.ready.then(()=>0)"); pg.evaluate("poeira()")
        d = os.path.join(OUT, '_fr_' + nome); os.makedirs(d, exist_ok=True)
        for i in range(int(dur * 30)):
            pg.evaluate(f"quadro({i/30})"); pg.screenshot(path=f'{d}/{i:03d}.png', omit_background=True)
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-framerate', '30', '-i', f'{d}/%03d.png', '-c:v', 'qtrle', os.path.join(OUT, nome + '.mov')])
        shutil.rmtree(d); print('ok', nome)
    b.close()
