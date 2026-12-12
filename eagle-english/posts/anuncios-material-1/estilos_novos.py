#!/usr/bin/env python3
"""3 estilos novos de anúncio estático (09/12): problema × solução, manchete de notícia e censurado.
Gera estaticos/pc_problema.png, pc_noticia.png e pc_censurado.png (1080x1350).
Uso (em eagle-english/): CHROMIUM_PATH=/opt/pw-browsers/chromium python3 posts/anuncios-material-1/estilos_novos.py"""
import base64, os
from pathlib import Path
from playwright.sync_api import sync_playwright

P = Path(__file__).resolve().parent
APOIO = P.parent / "anuncios-ugc-1" / "apoio_muse"
img = lambda n: "data:image/png;base64," + base64.b64encode((APOIO / n).read_bytes()).decode()
MAPA, GUIA = img("mapa_say_tell_speak.png"), img("guia21_dia5.png")

BASE = """<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800;900&family=Playfair+Display:wght@700;900&family=Courier+Prime:wght@700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:Poppins,sans-serif;color:#0d1b3e;position:relative}
.bt{display:inline-block;background:#e0313f;color:#fff;font-weight:900;font-size:36px;padding:18px 40px;border-radius:18px;box-shadow:0 8px 0 rgba(0,0,0,.25)}
.pg{font-weight:600;font-size:24px;margin-top:14px;color:#0d1b3e}
</style>"""

PROBLEMA = BASE + f"""<style>
body{{background:#fff}}
.lado{{position:absolute;left:0;right:0;padding:46px 70px}}
.ruim{{top:0;height:560px;background:#fde8e9}} .bom{{top:560px;height:790px;background:#e6f6ee}}
.tag{{display:inline-block;font-weight:900;font-size:30px;color:#fff;padding:6px 22px;border-radius:12px;margin-bottom:22px}}
.ruim .tag{{background:#e0313f}} .bom .tag{{background:#0e9f5c}}
h2{{font-weight:800;font-size:50px;line-height:1.12;margin-bottom:22px}}
li{{list-style:none;font-size:31px;font-weight:600;margin:10px 0}}
.fala{{background:#fff;border-radius:22px;padding:22px 28px;box-shadow:0 10px 30px rgba(0,0,0,.1);margin:8px 0 22px}}
.fala b{{display:block;font-size:42px;font-weight:800}} .fala i{{display:block;font-size:34px;color:#e0313f;font-style:normal;font-weight:700}}
.fala small{{font-size:26px;color:#0e9f5c;font-weight:700}}
.rod{{position:absolute;left:0;right:0;bottom:56px;text-align:center}}
</style></head><body>
<div class="lado ruim"><span class="tag">✗ O PROBLEMA</span>
<h2>Você entende um pouco…<br>mas trava na hora de falar.</h2>
<ul><li>😶 Sabe a palavra, não sabe pronunciar</li><li>📚 Decorou regra e esqueceu</li><li>💸 Pagou mensalidade e parou no meio</li></ul></div>
<div class="lado bom"><span class="tag">✓ A SOLUÇÃO</span>
<h2>Frase pronta + pronúncia<br>escrita do jeito que se lê.</h2>
<div class="fala"><b>I would like a coffee.</b><i>ái uód láik a cófi</i><small>= eu queria um café</small></div>
<ul><li>🎬 10 aulas curtas · 🗺️ 350 mapas visuais</li><li>✅ Pagamento único · acesso na hora</li></ul></div>
<div class="rod"><span class="bt">Comprar agora 👇</span><div class="pg">Eagle Primeira Classe · até 5x no cartão · desconto no Pix</div></div>
</body></html>"""

NOTICIA = BASE + f"""<style>
body{{background:#f4f0e6;padding:48px 60px}}
.top{{display:flex;justify-content:space-between;font-size:20px;font-weight:600;color:#555;border-bottom:2px solid #222;padding-bottom:8px}}
.jornal{{font-family:'Playfair Display',serif;font-weight:900;font-size:76px;text-align:center;letter-spacing:.02em;padding:8px 0;border-bottom:6px double #222}}
.ed{{text-align:center;font-size:20px;color:#666;margin:10px 0 24px}}
.chap{{display:inline-block;background:#e0313f;color:#fff;font-weight:800;font-size:24px;padding:4px 14px;margin-bottom:14px}}
h1{{font-family:'Playfair Display',serif;font-weight:900;font-size:64px;line-height:1.05;margin-bottom:18px}}
.lin{{font-size:28px;line-height:1.35;color:#333;font-weight:500;margin-bottom:22px}}
.foto{{display:flex;gap:22px;align-items:center}}
.foto img{{width:330px;border:1px solid #999;box-shadow:0 8px 24px rgba(0,0,0,.2);transform:rotate(-1.5deg)}}
.foto p{{font-size:24px;color:#444;font-style:italic}}
.rod{{position:absolute;left:0;right:0;bottom:52px;text-align:center}}
</style></head><body>
<div class="top"><span>INFORME PUBLICITÁRIO</span><span>EDUCAÇÃO</span></div>
<div class="jornal">O Diário da Águia</div>
<div class="ed">Eagle English BR · edição especial</div>
<span class="chap">INGLÊS</span>
<h1>Brasileiros estão aprendendo a falar inglês lendo a pronúncia em português</h1>
<div class="lin">O método do Eagle Primeira Classe troca a decoreba de regras por frases prontas do dia a dia, com a pronúncia escrita do jeito que se lê.</div>
<div class="foto"><img src="{MAPA}"><p>Um dos 350 mapas visuais do curso: a frase, a pronúncia e a tradução na mesma página.</p></div>
<div class="rod"><span class="bt">Comprar agora 👇</span><div class="pg">Pagamento único · até 5x no cartão · desconto no Pix</div></div>
</body></html>"""

CENSURADO = BASE + f"""<style>
body{{background:#0d1b3e;color:#fff;padding:120px 70px}}
.sel{{display:inline-block;border:4px solid #e0313f;color:#e0313f;font-family:'Courier Prime',monospace;font-size:34px;padding:4px 18px;transform:rotate(-4deg);margin-bottom:40px}}
h1{{font-weight:800;font-size:66px;line-height:1.25}}
.x{{background:#000;color:#000;padding:0 10px;border-radius:4px;box-shadow:0 0 0 3px #e0313f inset}}
.rev{{margin-top:90px;background:#fff;color:#0d1b3e;border-radius:26px;padding:34px 40px}}
.rev h2{{font-weight:800;font-size:48px;margin-bottom:12px}}
.rev h2 span{{background:linear-gradient(transparent 55%,#f7d54a 55%)}}
.rev p{{font-size:34px;font-weight:600;line-height:1.35}}
.rod{{position:absolute;left:0;right:0;bottom:56px;text-align:center}} .rod .pg{{color:#fff}}
</style></head><body>
<div class="sel">CONTEÚDO LIBERADO</div>
<h1>Dá pra falar inglês sem <span class="x">decoreba</span>, sem <span class="x">mensalidade</span> e sem passar <span class="x">vergonha</span>.</h1>
<div class="rev"><h2>Sem <span>decoreba</span>, sem <span>mensalidade</span>, sem <span>vergonha</span>.</h2>
<p>Frases prontas do dia a dia com a pronúncia escrita do jeito que se lê: “ái níd hélp” = I need help.</p></div>
<div class="rod"><span class="bt">Comprar agora 👇</span><div class="pg">Eagle Primeira Classe · pagamento único · desconto no Pix</div></div>
</body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
    for nome, html in (("pc_problema", PROBLEMA), ("pc_noticia", NOTICIA), ("pc_censurado", CENSURADO)):
        pg = b.new_page(viewport={"width": 1080, "height": 1350}); pg.set_content("<html><head>" + html); pg.wait_for_timeout(1500)
        pg.screenshot(path=str(P / f"estaticos/{nome}.png")); print("ok", nome)
    b.close()
