# Modelo comum dos PDFs Hoy Empiezo (HTML -> PDF A4 via Playwright)
import subprocess, json, os
CSS = """
@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Nunito+Sans:wght@400;600;700;800&display=swap');
@page { size: A4; margin: 0; }
:root{--navy:#2D1457;--navy2:#2D1457;--or:#FF6A2B;--sand:#F4F1EC;--line:#E3DED6;--ink:#2B2B2B;--mut:#6B6B6B}
*{box-sizing:border-box;margin:0;padding:0}
html{color-scheme:only light}
body{font-family:'Nunito Sans',sans-serif;color:var(--ink);font-size:11.5pt;line-height:1.5}
.pg{width:210mm;height:297mm;padding:18mm 17mm 16mm;position:relative;overflow:hidden;page-break-after:always;background:#fff}
.pg:last-child{page-break-after:auto}
.brand{font-weight:800;letter-spacing:.32em;font-size:9pt;color:var(--navy);text-transform:uppercase}
.foot{position:absolute;left:17mm;right:17mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8.5pt;color:var(--mut);border-top:1px solid var(--line);padding-top:3mm}
h1{font-family:'Archivo Black',sans-serif;color:var(--navy);font-weight:700;line-height:1.05}
h2{font-family:'Archivo Black',sans-serif;color:var(--navy);font-size:22pt;margin:0 0 4mm}
h3{font-size:12.5pt;color:var(--navy2);margin:5mm 0 2mm;font-weight:800}
.kick{display:inline-block;background:#FFE3EA;color:#D11A4B;font-weight:800;font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;padding:1.2mm 3mm;border-radius:2mm;margin-bottom:3mm}
p{margin:0 0 2.6mm}
ul{margin:0 0 3mm 5mm} li{margin:0 0 1.4mm}
.cover{background:linear-gradient(180deg,#fff 0%,#fff 46%,var(--sand) 46%);display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:26mm}
.cover .rule{border-top:1.5px solid var(--navy);border-bottom:1.5px solid var(--navy);padding:2.5mm 8mm;margin-bottom:12mm}
.cover h1{font-size:38pt;text-transform:uppercase;margin-bottom:6mm}
.cover .sub{font-size:14pt;font-weight:700;color:#3b3b3b;max-width:150mm}
.cover .art{margin-top:16mm;width:120mm;height:95mm;border-radius:6mm;background:linear-gradient(160deg,#FF6A2B,#FF2E63);color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3mm}
.cover .art b{font-family:'Archivo Black',sans-serif;font-size:54pt;line-height:1}
.cover .art span{font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:10pt;color:#FFC2D1}
.cover .band{position:absolute;left:0;right:0;bottom:0;background:var(--navy);color:#fff;font-weight:800;padding:7mm;font-size:12pt}
.cover .band i{color:var(--or);font-style:normal;margin:0 3mm}
.box{background:var(--sand);border-radius:4mm;padding:5mm 6mm;margin:3mm 0 4mm}
.warn{border-left:4px solid var(--or);background:#FFF6F0;padding:4mm 5mm;border-radius:2mm;margin:3mm 0;font-size:10.5pt}
table{width:100%;border-collapse:collapse;margin:2mm 0 4mm;font-size:10.5pt}
th{background:var(--navy);color:#fff;text-align:left;padding:2.2mm 3mm;font-weight:800}
td{border-bottom:1px solid var(--line);padding:2.2mm 3mm;vertical-align:top}
tr:nth-child(even) td{background:#FAF8F5}
.chk{display:inline-block;width:4.5mm;height:4.5mm;border:1.5px solid var(--navy);border-radius:1mm;vertical-align:middle}
.grid{display:grid;gap:3mm}
.day{border:1.5px solid var(--line);border-radius:3mm;padding:2.5mm;min-height:24mm;font-size:9pt}
.day b{color:var(--or);font-size:12pt}
.card{border:1.5px solid var(--line);border-radius:4mm;padding:4mm 5mm;margin-bottom:4mm;break-inside:avoid}
.tag{display:inline-block;font-size:8.5pt;font-weight:700;background:#F1EAFB;color:var(--navy);border-radius:10mm;padding:.8mm 2.6mm;margin:0 1.5mm 1.5mm 0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.line{border-bottom:1px solid #cfc9bf;height:8mm}
"""
DISC = "Material educativo. No reemplaza la orientación de un médico, nutricionista ni profesional del ejercicio. Consulta a un profesional de salud antes de empezar, sobre todo si tienes alguna condición médica, estás embarazada o en posparto. Detente si sientes dolor agudo, mareo o falta de aire. Los resultados varían de persona a persona; este material no promete resultados."

def cover(title, sub, big, small, band):
    return f'<section class="pg cover"><div class="rule brand">Hoy Empiezo</div><h1>{title}</h1><div class="sub">{sub}</div><div class="art"><b>{big}</b><span>{small}</span></div><div class="band">{band}</div></section>'

def page(title_short, n, body):
    return f'<section class="pg"><div class="brand" style="margin-bottom:6mm">Hoy Empiezo · {title_short}</div>{body}<div class="foot"><span>{title_short}</span><span>{n}</span></div></section>'

def render(name, title, pages):
    html = f'<!doctype html><html lang="es"><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
    open(f'{name}.html','w').write(html)
    js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{os.getcwd()}/{name}.html');await p.waitForTimeout(2500);
await p.pdf({{path:'{name}.pdf',format:'A4',printBackground:true}});
await p.setViewportSize({{width:794,height:1123}});await p.screenshot({{path:'{name}-capa.png',clip:{{x:0,y:0,width:794,height:1123}}}});await b.close()}})()"""
    open('/tmp/claude-0/s/559474585051/scratchpad/pdf.js','w').write(js)
    subprocess.run(['node','/tmp/claude-0/s/559474585051/scratchpad/pdf.js'],check=True)
    print('ok', name)
