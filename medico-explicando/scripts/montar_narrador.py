#!/usr/bin/env python3
"""Montagem do FORMATO NARRADOR (12/12) em HyperFrames: Seu Tião narra em off; os clipes do Muse são planos
cortados no gesto, sem dublagem.

  python3 scripts/montar_narrador.py posts/<post>            # gera posts/<post>/video/
  python3 scripts/montar_narrador.py posts/<post> --render   # + render + -14 LUFS + conferência -> final.mp4

post.json:
  "narracao": {"f1": 0.30, ...}            início (s) de cada fala no vídeo; a voz corre contínua sobre os cortes
  "edicao":   [["C1", in, dur], ...]       planos em ordem: clipe, ponto de entrada no clipe (s), duração no vídeo
  "fusoes":   [{"antes":"I7","depois":"I8","dur":0.4}]   única transição além do corte seco (troca de cenário)
  "tela":     [{"texto","t","dur","tipo"}] tipo: titulo | etiqueta | cta | assinatura  (sem selo de "ilustração")
  "sfx":      [{"nome","em","db",["ate"]}]  só sons diegéticos, em tempo absoluto; "ate" corta ambiente com fade
  "trilha":   {"nome","db"}                 da biblioteca-sons/
Regras: biblia/DIRECAO.md (sem pop/ding/whoosh, sem freeze/zoom digital, texto entra e sai com fade curto)."""
import json, shutil, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, duracao  # noqa: E402
import conferir_audio as ca  # noqa: E402
from hyperframes_post import HF, AMARELO, VERMELHO, CREME, palavras_da_fala, grupos  # noqa: E402

BIB = PROJ / "biblioteca-sons"


# Legenda condensada (estilo ref-estilo-01): Anton, itálico, maior, contorno preto grosso, um pouco acima do meio-baixo.
COND = """  @font-face{font-family:'Anton';src:url('../assets/fonts/Anton-Regular.ttf') format('truetype');font-weight:400;font-style:normal;}
  .g{font-family:'Anton',sans-serif;font-weight:400;font-style:italic;font-size:112px;line-height:1.0;top:1130px;
      letter-spacing:1px;-webkit-text-stroke:7px #141217;padding:0 70px;}
  .g span{display:inline-block;transform:skewX(-8deg);}"""


def gerar(post, render=False):
    post = Path(post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    idioma = p.get("idioma", "pt")
    falas = {c["fala"]["id"]: c["fala"]["texto"] for c in p["clipes"] if c.get("fala")}
    durs = json.loads((post / "audio" / "duracoes.json").read_text())
    ruins = [f for f in p["narracao"] if not ca.conferir(post / "audio" / f"{f}.wav", falas[f], idioma)[0]]
    if ruins and "--forcar" not in sys.argv:
        sys.exit("Falas reprovadas na conferência: " + ", ".join(ruins))

    v = post / "video"
    if v.exists():
        shutil.rmtree(v)
    a = v / "assets"
    for d in ["clipes", "voz", "sfx", "vendor"]:
        (a / d).mkdir(parents=True, exist_ok=True)
    (v / "compositions").mkdir()
    gsap = PROJ / ".cache-npm" / "package" / "dist" / "gsap.min.js"
    if not gsap.exists():
        tmp = PROJ / ".cache-npm"; tmp.mkdir(exist_ok=True)
        subprocess.run(["npm", "pack", "gsap@3.15.0", "--silent"], cwd=tmp, check=True, capture_output=True)
        subprocess.run(["tar", "-xzf", sorted(tmp.glob("gsap-*.tgz"))[-1].name, "package/dist/gsap.min.js"], cwd=tmp, check=True)
    shutil.copy2(gsap, a / "vendor" / "gsap.min.js")

    # ---------------------------------------------------------------- vídeo: planos em sequência + fusões
    fus = {(f["antes"], f["depois"]): f["dur"] for f in p.get("fusoes", [])}
    media, main_tl, t = [], [], 0.0
    ed = p["edicao"]
    for k, (cid, ini, dur) in enumerate(ed):
        arq = post / "cenas" / f"{cid}.mp4"
        if not arq.exists():
            sys.exit(f"falta {arq}")
        shutil.copy2(arq, a / "clipes" / f"{cid}.mp4")
        ant = ed[k - 1][0] if k else None
        prox = ed[k + 1][0] if k + 1 < len(ed) else None
        fd_in = fus.get((ant, cid), 0); fd_out = fus.get((cid, prox), 0)
        start = t - fd_in / 2; media_start = ini - fd_in / 2
        dd = dur + fd_in / 2 + fd_out / 2
        if media_start < 0:
            start -= media_start; dd += media_start; media_start = 0
        dd = min(dd, duracao(arq) - media_start)
        vid = f"v{k}_{cid}"
        media.append(f'      <video id="{vid}" class="clip" src="assets/clipes/{cid}.mp4" muted playsinline '
                     f'data-start="{start:.3f}" data-duration="{dd:.3f}" data-media-start="{media_start:.3f}" '
                     f'data-track-index="{k % 2}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;'
                     f'object-fit:cover;z-index:{1 if fd_in else 0}"></video>')
        if fd_in:
            main_tl.append(f'tl.fromTo("#{vid}",{{opacity:0}},{{opacity:1,duration:{fd_in},ease:"none"}},{start:.3f});')
        t += dur
    total = round(t, 3)

    # ---------------------------------------------------------------- narração + legenda karaokê
    legs, legs_ids = [], []  # falas alternam pistas 2/3 (o fim em silêncio de uma pode encostar na próxima)
    for fid, em in p["narracao"].items():
        wav = post / "audio" / f"{fid}.wav"
        shutil.copy2(wav, a / "voz" / wav.name)
        media.append(f'      <audio id="a{fid}" class="clip" src="assets/voz/{wav.name}" data-start="{em:.3f}" '
                     f'data-duration="{min(durs[fid], total - em):.3f}" data-track-index="{2 + len(legs_ids) % 2}" data-volume="1"></audio>')
        legs_ids.append(fid)
        legs += [(w, s + em, f + em) for w, s, f in palavras_da_fala(wav, falas[fid], idioma)]

    # ---------------------------------------------------------------- som diegético + trilha
    for i, e in enumerate(p.get("sfx", [])):
        arq = post / "sfx" / f"{e['nome']}.mp3"
        if not arq.exists():
            print("sem som:", arq.name); continue
        shutil.copy2(arq, a / "sfx" / arq.name)
        fim = min(e.get("ate", total), total, e["em"] + duracao(arq))
        amb = "ate" in e or e.get("dur", 0) > 6
        media.append(f'      <audio id="s{i}" class="clip" src="assets/sfx/{arq.name}" data-start="{e["em"]:.3f}" '
                     f'data-duration="{fim - e["em"]:.3f}" data-track-index="{7 if e.get("dur", 0) > 6 else 4 + (i % 3)}" '
                     f'data-volume="{10 ** (e.get("db", -15) / 20):.3f}"' +
                     (' data-fade-in="0.6" data-fade-out="0.8"' if amb else ' data-fade-out="0.15"') + '></audio>')
    tr = p.get("trilha")
    if tr:
        src = post / "sfx" / f"{tr['nome']}.mp3"
        if not src.exists() and (BIB / src.name).exists():
            shutil.copy2(BIB / src.name, src)
        if src.exists():
            shutil.copy2(src, a / "sfx" / src.name)
            media.append(f'      <audio id="trilha" class="clip" src="assets/sfx/{src.name}" data-start="0" data-duration="{min(total, duracao(src)):.3f}" '
                         f'data-track-index="8" data-volume="{10 ** (tr.get("db", -28) / 20):.3f}" data-fade-in="0.5" data-fade-out="1.2"></audio>')

    # ---------------------------------------------------------------- legendas
    cond = p.get("legenda_estilo") == "condensada"
    if cond:  # Anton embutido (sem @font-face o render em nuvem troca a fonte)
        (a / "fonts").mkdir(exist_ok=True)
        shutil.copy2(PROJ / "assets" / "fontes" / "Anton-Regular.ttf", a / "fonts" / "Anton-Regular.ttf")  # estilo ref-estilo-01: condensada itálica, 2–3 palavras, ativa amarela
    gs = grupos(legs, 2 if cond else 3)
    divs, tl = [], []
    for gi, g in enumerate(gs):
        ini = max(0.12, g[0][1] - 0.05); fim = g[-1][2] + 0.15
        if gi + 1 < len(gs):
            fim = min(fim, gs[gi + 1][0][1] - 0.02)
        spans = " ".join(f'<span id="g{gi}w{wi}">{w.upper()}</span>' for wi, (w, _, _) in enumerate(g))
        divs.append(f'<div class="g" id="g{gi}">{spans}</div>')
        tl.append(f'tl.fromTo("#g{gi}",{{opacity:0,y:10,visibility:"visible"}},{{opacity:1,y:0,duration:0.12,ease:"power2.out"}},{ini:.3f});')
        for wi, (_, s, f) in enumerate(g):
            tl.append(f'tl.set("#g{gi}w{wi}",{{color:"{AMARELO}"}},{s:.3f});tl.set("#g{gi}w{wi}",{{color:"#FFFFFF"}},{max(f, s + 0.08):.3f});')
        tl.append(f'tl.to("#g{gi}",{{opacity:0,duration:0.1}},{fim - 0.1:.3f});tl.set("#g{gi}",{{visibility:"hidden"}},{fim:.3f});')
    (v / "compositions" / "legendas.html").write_text(f"""<template>
<style>
  #root{{position:absolute;inset:0;pointer-events:none;}}
  .g{{position:absolute;left:0;right:0;top:1240px;text-align:center;font-family:'Montserrat',sans-serif;font-weight:900;
      font-size:70px;line-height:1.1;color:#fff;opacity:0;visibility:hidden;padding:0 90px;
      text-shadow:0 0 6px #141217,0 4px 0 #141217,0 0 14px rgba(0,0,0,.55);-webkit-text-stroke:3px #141217;paint-order:stroke fill;}}
{COND if cond else ""}
</style>
<div id="root" data-composition-id="legendas" data-width="1080" data-height="1920">
{chr(10).join(divs)}
</div>
<script>
  const tl = gsap.timeline({{ paused: true }});
  {chr(10).join("  " + x for x in tl)}
  window.__timelines["legendas"] = tl;
</script>
</template>
""", encoding="utf-8")

    # ---------------------------------------------------------------- textos (sem selo de aviso: rótulo de IA fica na publicação)
    tdivs, ttl = [], []
    for i, x in enumerate(p.get("tela", [])):
        t0, d, tipo = x["t"], x["dur"], x["tipo"]
        tdivs.append(f'<div class="t {tipo}" id="t{i}"><span>{x["texto"]}</span></div>')
        if tipo == "etiqueta":
            ttl.append(f'tl.fromTo("#t{i} span",{{opacity:0,x:-40}},{{opacity:1,x:0,duration:0.22,ease:"power3.out"}},{t0:.3f});')
        elif tipo == "cta":
            ttl.append(f'tl.fromTo("#t{i} span",{{opacity:0,scale:0.92}},{{opacity:1,scale:1,duration:0.3,ease:"power2.out"}},{t0:.3f});')
        else:
            ttl.append(f'tl.fromTo("#t{i} span",{{opacity:0,y:12}},{{opacity:1,y:0,duration:0.3,ease:"power2.out"}},{t0:.3f});')
        ttl.append(f'tl.to("#t{i} span",{{opacity:0,duration:0.2}},{min(t0 + d, total) - 0.2:.3f});')
    (v / "compositions" / "textos.html").write_text(f"""<template>
<style>
  #root{{position:absolute;inset:0;pointer-events:none;}}
  .t{{position:absolute;left:0;right:0;text-align:center;}}
  .t span{{display:inline-block;opacity:0;font-family:'Montserrat',sans-serif;font-weight:900;}}
  .titulo{{top:250px;}} .titulo span{{font-size:84px;color:{CREME};-webkit-text-stroke:4px #141217;paint-order:stroke fill;
      text-shadow:0 6px 0 #141217,0 0 24px rgba(0,0,0,.55);letter-spacing:1px;}}
  .etiqueta{{top:250px;}} .etiqueta span{{white-space:nowrap;font-size:62px;color:#fff;background:{VERMELHO};padding:14px 40px;border-radius:22px;
      border:5px solid {CREME};box-shadow:0 12px 30px rgba(0,0,0,.35);}}
  .cta{{top:820px;}} .cta span{{white-space:nowrap;font-size:82px;color:{CREME};background:{VERMELHO};padding:20px 54px;border-radius:28px;
      border:8px solid {CREME};box-shadow:0 18px 40px rgba(0,0,0,.35);}}
  .assinatura{{top:1560px;}} .assinatura span{{font-size:54px;font-weight:700;font-style:italic;color:{CREME};
      text-shadow:0 3px 0 #141217,0 0 18px rgba(0,0,0,.6);}}
</style>
<div id="root" data-composition-id="textos" data-width="1080" data-height="1920" data-layout-allow-overlap>
{chr(10).join(tdivs)}
</div>
<script>
  const tl = gsap.timeline({{ paused: true }});
  {chr(10).join("  " + x for x in ttl)}
  window.__timelines["textos"] = tl;
</script>
</template>
""", encoding="utf-8")

    (v / "index.html").write_text(f"""<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #main {{ position: relative; width: 100%; height: 100%; background: #000; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1080" data-height="1920" data-fps="30">
{chr(10).join(media)}
      <div id="textos" class="clip" data-composition-id="textos" data-composition-src="compositions/textos.html" data-start="0"
        data-duration="{total}" data-track-index="10" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:4"></div>
      <div id="legendas" class="clip" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0"
        data-duration="{total}" data-track-index="11" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:5"></div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join("      " + x for x in main_tl)}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
""", encoding="utf-8")
    (v / "hyperframes.json").write_text(json.dumps({"$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
        "paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"},
        "media": {"autoProxy": True}}, indent=2))
    (v / "package.json").write_text(json.dumps({"name": f"seu-tiao-{post.name}", "private": True, "type": "module"}, indent=2))
    print(f"ok projeto em {v} ({total:.1f}s, {len(ed)} planos, {len(gs)} grupos de legenda)")
    if render:
        subprocess.run(["npx", "--yes", HF, "check"], cwd=v)
        bruto = v / "renders" / "bruto.mp4"
        subprocess.run(["npx", "--yes", HF, "render", "--output", str(bruto)], cwd=v, check=True)
        final = post / "final.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-c:v", "libx264", "-crf", "19", "-preset", "medium",
                        "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.84:level=false",
                        "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(final)], check=True)
        ok, probs, _, _ = ca.conferir(final, final=True)
        print("final:", final, "|", "APROVADO (sem tique/corte)" if ok else "REPROVADO: " + "; ".join(probs))


if __name__ == "__main__":
    gerar(sys.argv[1], "--render" in sys.argv)
