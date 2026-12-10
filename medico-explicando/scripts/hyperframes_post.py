#!/usr/bin/env python3
"""Montagem FINAL em HyperFrames (skills /hyperframes, /hyperframes-cli, /captions-overlay, /hyperframes-registry).

  python3 scripts/hyperframes_post.py posts/<post>            # gera posts/<post>/video/ (projeto HyperFrames)
  python3 scripts/hyperframes_post.py posts/<post> --render   # + check + render + -14 LUFS + conferência -> final.mp4

O projeto gerado é editável no Studio (`cd posts/<post>/video && npx hyperframes preview`):
  - clipes do Muse como <video muted> com data-media-start = corte (o 1º segundo de respiro sai);
  - cada fala do Gemini como <audio> no início do clipe (+ "atraso");
  - efeitos e trilha como <audio> com volume em dB convertido; trilha com fade;
  - legenda karaokê (track captions): 3 palavras por grupo, palavra falada em amarelo-palha, texto do ROTEIRO
    (acentos e caixa certos) com o tempo do Whisper casado por posição;
  - camada de textos (palavra gigante, selo do CTA, selo "ilustração").
Regras de direção: biblia/DIRECAO.md. Conferência de áudio: roda antes (falas) e depois (vídeo final)."""
import json, shutil, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, duracao  # noqa: E402
import conferir_audio as ca  # noqa: E402

HF = "hyperframes@0.9.22"
AMARELO, VERMELHO, CREME = "#F2C230", "#B3262E", "#F3E7CF"


def linha_do_tempo(post, p):
    durs = json.loads((post / "audio" / "duracoes.json").read_text()) if (post / "audio" / "duracoes.json").exists() else {}
    t, itens = 0.0, []
    for c in p["clipes"]:
        arq = post / "cenas" / f"{c['id']}.mp4"
        if not arq.exists():
            sys.exit(f"falta {arq} (gere no Muse)")
        corte = c.get("corte", 1.0)
        fala = c.get("fala"); fd = durs.get(fala["id"]) if fala else None
        usar = c.get("usar") or ((fd + 0.5) if fd else max(1.5, c.get("dur", 6) - 1.5))
        usar = round(min(usar, duracao(arq) - corte), 3)
        itens.append({"c": c, "arq": arq, "ini": round(t, 3), "corte": corte, "usar": usar, "fd": fd})
        t += usar
    return itens, round(t, 3)


def palavras_da_fala(wav, texto, idioma):
    """Texto do roteiro com o tempo do Whisper, casado por posição (captions.md)."""
    _, pal = ca.transcrever(wav, idioma, "small")
    esc = texto.replace("...", " ").split()
    if len(pal) == len(esc):
        return [(e, s, f) for e, (_, s, f) in zip(esc, pal)]
    if not pal:
        return []
    # contagem diferente (número por extenso etc.): espalha o texto do roteiro no intervalo falado, por sílabas aproximadas
    ini, fim = pal[0][1], pal[-1][2]
    pesos = [max(1, sum(ch in "aeiouáéíóúâêôãõ" for ch in w.lower())) for w in esc]
    tot, acc, out = sum(pesos), 0, []
    for w, pz in zip(esc, pesos):
        s = ini + (fim - ini) * acc / tot; acc += pz
        out.append((w, s, ini + (fim - ini) * acc / tot))
    return out


def grupos(pal, n=3):
    gs, cur = [], []
    for w in pal:
        cur.append(w)
        if len(cur) == n or w[0][-1:] in ".?!,:":
            gs.append(cur); cur = []
    if cur:
        gs.append(cur)
    return gs


def gerar(post, render=False):
    post = Path(post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    idioma = p.get("idioma", "pt")
    ruins = [c["fala"]["id"] for c in p["clipes"] if c.get("fala") and
             not ca.conferir(post / "audio" / f"{c['fala']['id']}.wav", c["fala"]["texto"], idioma)[0]]
    if ruins and "--forcar" not in sys.argv:
        sys.exit("Falas reprovadas na conferência (tique/corte/palavra): " + ", ".join(ruins))
    itens, total = linha_do_tempo(post, p)
    v = post / "video"; a = v / "assets"
    for d in ["clipes", "voz", "sfx", "vendor"]:
        (a / d).mkdir(parents=True, exist_ok=True)
    (v / "compositions").mkdir(exist_ok=True)
    gsap = a / "vendor" / "gsap.min.js"
    if not gsap.exists():
        tmp = PROJ / ".cache-npm"; tmp.mkdir(exist_ok=True)
        subprocess.run(["npm", "pack", "gsap@3.15.0", "--silent"], cwd=tmp, check=True, capture_output=True)
        tgz = sorted(tmp.glob("gsap-*.tgz"))[-1]
        subprocess.run(["tar", "-xzf", tgz.name, "package/dist/gsap.min.js"], cwd=tmp, check=True)
        shutil.copy2(tmp / "package/dist/gsap.min.js", gsap)
    media, legs, textos = [], [], []
    inicio = {}
    for k, it in enumerate(itens):
        c = it["c"]; inicio[c["id"]] = it["ini"]
        shutil.copy2(it["arq"], a / "clipes" / f"{c['id']}.mp4")
        media.append(f'      <video id="v{c["id"]}" class="clip" src="assets/clipes/{c["id"]}.mp4" muted playsinline '
                     f'data-start="{it["ini"]}" data-duration="{it["usar"]}" data-media-start="{it["corte"]}" '
                     f'data-track-index="0" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;z-index:0"></video>')
        if c.get("fala") and it["fd"]:
            fid = c["fala"]["id"]; wav = post / "audio" / f"{fid}.wav"
            shutil.copy2(wav, a / "voz" / f"{fid}.wav")
            em = round(it["ini"] + c.get("atraso", 0.0), 3)
            media.append(f'      <audio id="a{fid}" class="clip" src="assets/voz/{fid}.wav" data-start="{em}" '
                         f'data-duration="{min(it["fd"], total - em):.3f}" data-track-index="3" data-volume="1"></audio>')
            legs += [(w, s + em, f + em) for w, s, f in palavras_da_fala(wav, c["fala"]["texto"], idioma)]
        for x in c.get("tela", []):
            textos.append({**x, "t": round(it["ini"] + x.get("em", 0), 3)})
    for e in p.get("sfx", []):
        arq = post / "sfx" / f"{e['nome']}.mp3"
        if e.get("clipe") in inicio and arq.exists():
            shutil.copy2(arq, a / "sfx" / arq.name)
            em = round(inicio[e["clipe"]] + e.get("em", 0), 3)
            media.append(f'      <audio id="s{len(media)}" class="clip" src="assets/sfx/{arq.name}" data-start="{em}" '
                         f'data-duration="{min(duracao(arq), total - em):.3f}" data-track-index="4" '
                         f'data-volume="{10 ** (e.get("db", -10) / 20):.3f}"></audio>')
    tr = p.get("trilha")
    if tr and (post / "sfx" / f"{tr.get('nome', 'trilha')}.mp3").exists():
        nome = f"{tr.get('nome', 'trilha')}.mp3"; shutil.copy2(post / "sfx" / nome, a / "sfx" / nome)
        media.append(f'      <audio id="trilha" class="clip" src="assets/sfx/{nome}" data-start="0" data-duration="{total}" '
                     f'data-track-index="5" data-volume="{10 ** (tr.get("db", -27) / 20):.3f}" data-fade-in="0.4" data-fade-out="0.8"></audio>')
    # legendas (karaokê)
    gs = grupos(legs)
    divs, tl = [], []
    for gi, g in enumerate(gs):
        ini = max(0.12, g[0][1] - 0.05); fim = g[-1][2] + 0.15
        if gi + 1 < len(gs):
            fim = min(fim, gs[gi + 1][0][1] - 0.02)
        spans = " ".join(f'<span id="g{gi}w{wi}">{w.upper()}</span>' for wi, (w, _, _) in enumerate(g))
        divs.append(f'<div class="g" id="g{gi}">{spans}</div>')
        tl.append(f'tl.fromTo("#g{gi}",{{opacity:0,y:14,visibility:"visible"}},{{opacity:1,y:0,duration:0.12,ease:"power2.out"}},{ini:.3f});')
        for wi, (_, s, f) in enumerate(g):
            tl.append(f'tl.set("#g{gi}w{wi}",{{color:"{AMARELO}"}},{s:.3f});tl.set("#g{gi}w{wi}",{{color:"#FFFFFF"}},{max(f, s + 0.08):.3f});')
        tl.append(f'tl.to("#g{gi}",{{opacity:0,duration:0.1,ease:"power2.in"}},{fim - 0.1:.3f});tl.set("#g{gi}",{{opacity:0,visibility:"hidden"}},{fim:.3f});')
    (v / "compositions" / "legendas.html").write_text(f"""<template>
<style>
  #root{{position:absolute;inset:0;pointer-events:none;}}
  .g{{position:absolute;left:0;right:0;top:1180px;text-align:center;font-family:'Montserrat',sans-serif;font-weight:900;
      font-size:76px;line-height:1.1;color:#fff;opacity:0;visibility:hidden;overflow:visible;padding:0 90px;
      text-shadow:0 0 6px #141217,0 4px 0 #141217,0 0 14px rgba(0,0,0,.55);-webkit-text-stroke:3px #141217;paint-order:stroke fill;}}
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
    # textos (gigante, CTA, selo)
    tdivs, ttl = [], []
    for i, x in enumerate(textos):
        d = x.get("dur", 1.5); t0 = x["t"]; tipo = x.get("tipo", "gigante")
        tdivs.append(f'<div class="t {tipo}" id="t{i}"><span>{x["texto"]}</span></div>')
        if tipo == "cta":
            ttl.append(f'tl.fromTo("#t{i} span",{{scale:0.6,opacity:0}},{{scale:1,opacity:1,duration:0.25,ease:"back.out(2)"}},{t0:.3f});'
                       f'tl.to("#t{i} span",{{scale:1.08,duration:0.35,yoyo:true,repeat:{max(1, int(d / 0.35) - 2)},ease:"sine.inOut"}},{t0 + 0.3:.3f});')
        elif tipo == "selo":
            ttl.append(f'tl.fromTo("#t{i} span",{{opacity:0}},{{opacity:1,duration:0.2}},{t0:.3f});')
        else:
            ttl.append(f'tl.fromTo("#t{i} span",{{scale:0.6,opacity:0}},{{scale:1.06,opacity:1,duration:0.16,ease:"power2.out"}},{t0:.3f});'
                       f'tl.to("#t{i} span",{{scale:1,duration:0.1}},{t0 + 0.16:.3f});')
        ttl.append(f'tl.to("#t{i} span",{{opacity:0,duration:0.12}},{t0 + d - 0.12:.3f});')
    (v / "compositions" / "textos.html").write_text(f"""<template>
<style>
  #root{{position:absolute;inset:0;pointer-events:none;}}
  .t{{position:absolute;left:0;right:0;text-align:center;overflow:visible;}}
  .t span{{display:inline-block;opacity:0;font-family:'Montserrat',sans-serif;font-weight:900;}}
  .gigante{{top:760px;}} .gigante span{{font-size:170px;color:{AMARELO};-webkit-text-stroke:6px #141217;paint-order:stroke fill;
      text-shadow:0 8px 0 #141217,0 0 30px rgba(0,0,0,.5);}}
  .cta{{top:820px;}} .cta span{{font-size:120px;color:{CREME};background:{VERMELHO};padding:18px 54px;border-radius:28px;
      border:8px solid {CREME};box-shadow:0 18px 40px rgba(0,0,0,.35);}}
  .selo{{top:150px;left:60px;right:auto;text-align:left;}} .selo span{{font-size:34px;color:#fff;background:rgba(20,18,23,.6);
      padding:8px 18px;border-radius:10px;font-weight:700;}}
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
      #main {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1080" data-height="1920" data-fps="30">
{chr(10).join(media)}
      <div id="textos" class="clip" data-composition-id="textos" data-composition-src="compositions/textos.html" data-start="0"
        data-duration="{total}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:4"></div>
      <div id="legendas" class="clip" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0"
        data-duration="{total}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:5"></div>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""", encoding="utf-8")
    (v / "hyperframes.json").write_text(json.dumps({"$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
        "paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"},
        "media": {"autoProxy": True}}, indent=2))
    (v / "package.json").write_text(json.dumps({"name": f"seu-tiao-{post.name}", "private": True, "type": "module", "scripts": {
        "dev": f"npx --yes {HF} preview", "check": f"npx --yes {HF} check", "render": f"npx --yes {HF} render"}}, indent=2))
    print(f"ok projeto HyperFrames em {v} ({total:.1f}s, {len(gs)} grupos de legenda, {len(textos)} textos)")
    if render:
        subprocess.run(["npx", "--yes", HF, "check"], cwd=v)
        bruto = v / "renders" / "bruto.mp4"
        subprocess.run(["npx", "--yes", HF, "render", "--output", str(bruto)], cwd=v, check=True)
        final = post / "final.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-c:v", "copy", "-af",
                        "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.84:level=false", "-c:a", "aac", "-b:a", "256k",
                        "-movflags", "+faststart", str(final)], check=True)
        ok, probs, _, _ = ca.conferir(final, final=True)
        print("final:", final, "|", "APROVADO (sem tique/corte)" if ok else "REPROVADO: " + "; ".join(probs))


if __name__ == "__main__":
    gerar(sys.argv[1], "--render" in sys.argv)
