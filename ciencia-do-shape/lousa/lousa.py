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
 # --- 1 · Mecanismo: água DENTRO da célula, não sob a pele (3,0 s)
 'mecanismo': (3.0, """
<div class=mao id=q style="top:250px;left:0;right:0;text-align:center;font-size:96px">o que a creatina faz?</div>
<svg id=cel width=1080 height=1920 style="position:absolute;inset:0;filter:none">
 <ellipse id=el cx=540 cy=900 rx=300 ry=190 fill=none stroke=#fff stroke-width=10 stroke-linecap=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 />
 <g id=gotas fill=#2DD4BF></g>
 <path id=seta d="M840 900 L1000 760" stroke=#fff stroke-width=9 fill=none stroke-linecap=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 />
 <path id=risco d="M880 700 L1020 860" stroke=#E11D48 stroke-width=14 fill=none stroke-linecap=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 />
</svg>
<div class=mao id=a1 style="top:1150px;left:0;right:0;text-align:center;font-size:84px;color:#2DD4BF">água DENTRO da célula</div>
<div class=mao id=a2 style="top:1300px;left:0;right:0;text-align:center;font-size:72px;color:#E11D48">✕ não é sob a pele</div>
""", """
function quadro(t){escreve(q,0,0.6,t);document.getElementById('el').style.strokeDashoffset=1-E(L(0.2,1.0,t));
 const G=document.getElementById('gotas');G.innerHTML='';const pos=[[440,860],[540,930],[630,850],[490,980],[600,990]];
 pos.forEach((p,i)=>{const k=E(L(0.8+i*0.12,1.1+i*0.12,t));if(k>0)G.innerHTML+=`<path transform="translate(${p[0]},${p[1]-60*(1-k)}) scale(${k})" d="M0 -34 C 18 -8 26 6 26 16 A26 26 0 0 1 -26 16 C -26 6 -18 -8 0 -34Z"/>`});
 escreve(a1,1.1,1.6,t);document.getElementById('seta').style.strokeDashoffset=1-E(L(1.6,1.85,t));
 document.getElementById('risco').style.strokeDashoffset=1-E(L(1.85,2.1,t));escreve(a2,1.9,2.35,t)}"""),
 # --- 3 · Número/Estudo (4,0 s)
 'numero': (4.0, """
<div class=mao id=q style="top:420px;left:0;right:0;text-align:center;font-size:88px">quanto pesa essa água?</div>
<div class=heroi id=n style="top:700px;left:0;right:0;text-align:center;font-size:250px;line-height:1">1–2 kg</div>
<div class=mao id=a1 style="top:1010px;left:0;right:0;text-align:center;font-size:72px;color:#2DD4BF">mais comum na saturação</div>
<div class=fonte id=f style="top:1430px">Kreider et al., 2017 · J Int Soc Sports Nutr · posicionamento da ISSN</div>
""", """
function quadro(t){escreve(q,0,0.6,t);const k=E(L(0.5,1.5,t));const v=(k*2).toFixed(0);
 n.textContent=k<1?(v<1?'0 kg':'1–'+v+' kg'):'1–2 kg';n.style.opacity=L(0.5,0.6,t);n.style.transform='scale('+(0.9+0.1*k)+')';
 escreve(a1,1.6,2.3,t);f.style.opacity=E(L(2.6,3.0,t))}"""),
 # --- 2 · Mito × Verdade (3,0 s, sai pelo apagador)
 'veredito': (3.0, """
<div class=mao id=m style="top:700px;left:0;right:0;text-align:center;font-size:100px">creatina = gordura</div>
<svg width=1080 height=1920 style="position:absolute;inset:0;filter:none"><path id=risco d="M170 790 L910 760" stroke=#E11D48 stroke-width=16 fill=none stroke-linecap=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 /></svg>
<div class=heroi id=v style="top:960px;left:0;right:0;text-align:center;font-size:110px;color:#22C55E">✓ ÁGUA NO MÚSCULO</div>
""", """
function quadro(t){escreve(m,0,0.7,t);document.getElementById('risco').style.strokeDashoffset=1-E(L(0.9,1.3,t));
 v.style.opacity=E(L(1.4,1.7,t));v.style.transform='scale('+(0.85+0.15*E(L(1.4,1.8,t)))+')';apagador(t,2.5)}"""),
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
