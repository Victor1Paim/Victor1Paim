#!/usr/bin/env python3
"""Gera o projeto HyperFrames da legenda a partir de <hist>/video/legendas.json (saída do montar.py).

Uso: python3 scripts/legendas_hf.py historias/01-dragao-pum-estrela
Projeto: <hist>/video/legenda/ (fora do git). Depois: cd ... && npx hyperframes check && npx hyperframes render
Legenda simples: Lora, branca, 46 px, uma frase curta por vez, véu escuro discreto do tamanho do texto, 70 px do rodapé.
"""
import json, shutil, sys, html
from pathlib import Path

H = Path(sys.argv[1]); P = H / "video/legenda"
(P / "assets/fonts").mkdir(parents=True, exist_ok=True); (P / "compositions").mkdir(exist_ok=True)
FONTES = Path("/mnt/skills/examples/canvas-design/canvas-fonts")
for f in ("Lora-Regular.ttf", "Lora-Italic.ttf"):
    if (FONTES / f).exists(): shutil.copy(FONTES / f, P / "assets/fonts" / f)
base = P / "assets/base.mp4"
if base.exists() or base.is_symlink(): base.unlink()
shutil.copy(H / "video/base.mp4", base)

d = json.load(open(H / "video/legendas.json")); T = d["duracao"]; L = d["legendas"]
# tempo de leitura: segura a frase até a próxima começar (no máx. +0,5 s)
for i, g in enumerate(L):
    nxt = L[i + 1]["start"] if i + 1 < len(L) else T
    g["end"] = round(min(max(g["end"], g["start"] + 0.9), nxt - 0.05, g["end"] + 0.5) if nxt - 0.05 > g["start"] else g["end"], 2)
    g["start"] = max(g["start"], 0.2)

grupos, tweens = [], []
for i, g in enumerate(L):
    s, e = g["start"], g["end"]; gid = f"lg-{i:03d}"
    cls = "lg fala" if g["who"] in ("bolota", "lua", "xande") else "lg"
    grupos.append(f'    <div id="{gid}" class="{cls} clip" data-start="{s}" data-duration="{round(e - s, 2)}">'
                  f'<span class="lg-t">{html.escape(g["text"])}</span></div>')
    tweens.append(f'  tl.fromTo("#{gid}", {{opacity:0}}, {{opacity:1, duration:0.18, ease:"power1.out"}}, {s});\n'
                  f'  tl.to("#{gid}", {{opacity:0, duration:0.15, ease:"power1.in"}}, {round(e - 0.15, 2)});\n'
                  f'  tl.set("#{gid}", {{opacity:0, visibility:"hidden"}}, {e});')

comp = f"""<template>
  <style>
    @font-face {{ font-family: "Lora"; src: url("assets/fonts/Lora-Regular.ttf"); font-weight: 400; }}
    @font-face {{ font-family: "Lora"; src: url("assets/fonts/Lora-Italic.ttf"); font-style: italic; }}
    #legendas {{ position: absolute; inset: 0; overflow: visible; }}
    .lg {{ position: absolute; left: 0; right: 0; bottom: 70px; text-align: center; opacity: 0; overflow: visible; }}
    .lg-t {{ display: inline-block; font-family: "Lora", serif; font-size: 46px; line-height: 1.25; color: #fffaf0;
             padding: 6px 22px 9px; border-radius: 14px; background: rgba(12, 16, 44, 0.38);
             text-shadow: 0 2px 6px rgba(0, 0, 0, 0.55); }}
    .lg.fala .lg-t {{ font-style: italic; color: #fff3c4; }}
  </style>
  <div id="legendas" data-composition-id="legendas" data-width="1920" data-height="1080">
{chr(10).join(grupos)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tweens)}
  window.__timelines["legendas"] = tl;
  </script>
</template>
"""
idx = f"""<!doctype html>
<html lang="pt-BR" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #000; }}
      #filme {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }}
      #legendas {{ z-index: 2; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{T}" data-width="1920" data-height="1080">
      <video id="filme" class="clip" src="assets/base.mp4" data-start="0" data-duration="{T}" data-track-index="0"
             data-has-audio="true" playsinline></video>
      <div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html"
           data-start="0" data-duration="{T}" data-track-index="1" data-track-kind="captions"
           data-width="1920" data-height="1080"></div>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
open(P / "compositions/legendas.html", "w").write(comp)
open(P / "index.html", "w").write(idx)
print("ok", P, len(L), "legendas,", T, "s")
