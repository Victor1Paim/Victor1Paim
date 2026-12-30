#!/usr/bin/env python3
"""Compositor estilo After Effects da Ciência do Shape.
Camadas por quadro: cenário (plate) -> texto ATRÁS -> Malu (quadros com alfa) -> cards/lousa/legenda NA FRENTE.
Uso: python3 compor.py <pasta_post> <roteiro.json>  -> <pasta>/frames/*.png (depois o ffmpeg junta com o áudio)."""
import sys, os, json, glob
from playwright.sync_api import sync_playwright
P = sys.argv[1]; R = json.load(open(sys.argv[2]))
FPS = 30
HTML = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'palco.html')).read()
os.makedirs(f'{P}/frames', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto('file://' + os.path.abspath(f'{P}/_palco.html')) if False else None
    open(f'{P}/_palco.html', 'w').write(HTML.replace('__ROTEIRO__', json.dumps(R, ensure_ascii=False)))
    pg.goto('file://' + os.path.abspath(f'{P}/_palco.html'))
    pg.wait_for_timeout(2500); pg.evaluate("document.fonts.ready")
    total = int(R['total'] * FPS)
    ini = int(os.environ.get('INI', 0)); fim = int(os.environ.get('FIM', total))
    for f in range(ini, fim):
        pg.evaluate(f"quadro({f/FPS})"); pg.wait_for_function("window.pronto===true", timeout=60000)
        pg.screenshot(path=f'{P}/frames/{f:05d}.png')
        if f % 150 == 0: print('quadro', f, '/', total, flush=True)
    b.close()
