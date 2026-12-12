#!/usr/bin/env python3
"""Monta um vídeo UGC (cenas do Muse + narração Achird + inserts reais do produto + card de preço).
Uso (em eagle-english/): CHROMIUM_PATH=/opt/pw-browsers/chromium python3 posts/anuncios-ugc-1/montar_ugc.py v1
Cada roteiro: lista de blocos {fala|pausa, visual, legenda, gancho, card}. Duração de cada bloco = duração da fala + respiro.
Cenas do Muse começam com ~0,3–1,5 s da imagem de referência (sofá): o "corte" de cada cena tira esse começo.
"""
import json, os, subprocess, sys, wave
from pathlib import Path
from playwright.sync_api import sync_playwright

P = Path(__file__).resolve().parent
CENAS, INS = P / "cenas", P / "insumos"
W, H, FPS = 720, 1280, 30
# segundos a cortar do início de cada cena (transição da imagem de referência)
CORTE = {"a1": 0.0, "a2": 0.4, "a3": 0.8, "v1-1": 0.4, "v1-2": 0.0, "v1-3": 6.3, "v2-1": 1.5, "v2-2": 1.5, "v2-3": 2.0, "v3-1": 1.5, "v3-2": 1.5, "v3-3": 1.0, "a4": 1.0, "f1": 1.2, "f2": 1.5, "f3": 1.0}

ROTEIROS = {
    "v1": [
        {"fala": "n1", "visual": ("cena", "v1-1"), "gancho": "VAI VIAJAR E TEM MEDO<br>DE TRAVAR? ✈️"},
        {"fala": "n2", "visual": ("cena", "v1-2"), "legenda": "Não precisa ser fluente.<br>Precisa saber o que dizer."},
        {"fala": "n3", "visual": ("mapas", ["mapa-aeroporto.webp", "mapa-saude.webp"]), "legenda": "2.100 frases prontas<br>com a pronúncia escrita"},
        {"fala": "n4", "visual": ("aula", "aula-preview.mp4"), "legenda": "+ 10 aulas em vídeo"},
        {"pausa": 2.5, "visual": ("cena", "v1-3")},
        {"fala": "n5a", "visual": ("cena", "f1"), "fim": 0.6},
        {"fala": "n5b", "visual": ("cena", "f2"), "fim": 0.3},
        {"fala": "n5c", "visual": ("cena", "f3"), "card": True, "fim": 1.2},
    ],
    "v2": [
        {"fala": "n1", "visual": ("cena", "v2-1"), "gancho": "ESTUDOU ANOS<br>E NÃO FALA? 😓"},
        {"fala": "n2", "visual": ("cena", "v2-2"), "legenda": "O problema não foi você.<br>Foi a decoreba."},
        {"fala": "n3", "visual": ("mapas", ["sumario-ebook.webp", "mapa-aeroporto.webp"]), "legenda": "1 frase de verdade por vez<br>com a pronúncia escrita"},
        {"fala": "n4", "visual": ("cena", "v2-3"), "legenda": "15 min por dia · guia de 21 dias<br>+ 10 aulas em vídeo"},
        {"fala": "n5a", "visual": ("cena", "f1"), "fim": 0.6},
        {"fala": "n5b", "visual": ("cena", "f2"), "fim": 0.3},
        {"fala": "n5c", "visual": ("cena", "f3"), "card": True, "fim": 1.2},
    ],
    "v3": [
        {"fala": "n1", "visual": ("cena", "v3-1"), "gancho": "INGLÊS PRAS CRIANÇAS<br>NAS FÉRIAS 🧒"},
        {"fala": "n2", "visual": ("cena", "v3-2"), "legenda": "Aula curtinha e frases<br>pra usar de verdade"},
        {"fala": "n3", "visual": ("aula", "aula-preview.mp4"), "legenda": "10 aulas em vídeo<br>com a pronúncia escrita"},
        {"fala": "n4", "visual": ("cena", "v3-3"), "legenda": "2.100 frases do dia a dia"},
        {"fala": "n5a", "visual": ("cena", "f1"), "fim": 0.6},
        {"fala": "n5b", "visual": ("cena", "f2"), "fim": 0.3},
        {"fala": "n5c", "visual": ("cena", "f3"), "card": True, "fim": 1.2},
    ],
}

CSS = """<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;800;900&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box} html,body{width:720px;height:1280px;background:transparent;font-family:Poppins,sans-serif}
.g{position:absolute;top:150px;left:30px;right:30px;text-align:center;font-weight:900;font-size:50px;line-height:1.12;color:#fff;
 text-shadow:0 4px 0 #0B1F4B,0 0 18px rgba(0,0,0,.6);-webkit-text-stroke:2px #0B1F4B}
.l{position:absolute;bottom:300px;left:40px;right:40px;text-align:center}
.l span{display:inline;background:#fff;color:#0B1F4B;font-weight:800;font-size:38px;line-height:1.45;padding:4px 14px;
 -webkit-box-decoration-break:clone;box-decoration-break:clone;border-radius:10px}
.lt{bottom:auto;top:120px} .lb{bottom:170px}
.c{position:absolute;left:40px;right:40px;bottom:120px;background:#fff;border-radius:28px;padding:26px 28px;text-align:center;
 box-shadow:0 16px 40px rgba(0,0,0,.35);border:5px solid #0B1F4B;color:#0B1F4B}
.c small{display:block;font-weight:800;font-size:22px;letter-spacing:.08em;color:#E63946}
.c b{display:block;font-weight:900;font-size:76px;line-height:1}
.c p{font-weight:600;font-size:20px;margin-top:6px}
.c i{display:inline-block;margin-top:14px;background:#E63946;color:#fff;font-style:normal;font-weight:900;font-size:30px;padding:12px 26px;border-radius:16px}
.ch{display:flex;gap:10px;justify-content:center;margin-top:12px}.ch span{white-space:nowrap;background:#0e9f5c;color:#fff;font-weight:900;font-size:22px;padding:10px 12px;border-radius:14px}.ch span+span{background:#0B1F4B}
.fundo{position:absolute;inset:0;background:#0B1F4B}
</style>"""


def png(html, saida, transparente=True):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        pg = b.new_page(viewport={"width": W, "height": H}); pg.set_content(f"<html><head>{CSS}</head><body>{html}</body></html>")
        pg.wait_for_timeout(1200); pg.screenshot(path=str(saida), omit_background=transparente); b.close()


def dur_wav(f):
    with wave.open(str(f)) as w:
        return w.getnframes() / w.getframerate()


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])


def bloco_video(v, dur, saida):
    tipo, src = v
    if tipo == "cena":
        f = CENAS / f"{src}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(CORTE.get(src, 0)), "-i", str(f), "-t", str(dur), "-an",
             "-vf", f"scale={W}:{H},fps={FPS},tpad=stop_mode=clone:stop_duration=10,trim=duration={dur},setsar=1", "-c:v", "libx264",
             "-pix_fmt", "yuv420p", str(saida)])
    elif tipo == "mapas":
        # páginas reais sobre fundo azul, zoom lento; divide o tempo entre as páginas
        partes, d = [], dur / len(src)
        for k, img in enumerate(src):
            pa = saida.with_name(saida.stem + f"_{k}.mp4"); partes.append(pa)
            n = int(d * FPS) + 1
            run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0B1F4B:s={W}x{H}:r={FPS}", "-loop", "1", "-i", str(INS / img),
                 "-filter_complex", f"[1:v]scale=640:-1,zoompan=z='1+0.0012*on':x='iw/2-(iw/zoom/2)':y='ih/3-(ih/zoom/3)':d={n}:s=640x853:fps={FPS}[m];"
                 f"[0:v][m]overlay=(W-w)/2:(H-h)/2-150,trim=duration={d},setsar=1", "-t", str(d), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(pa)])
        lst = saida.with_suffix(".txt"); lst.write_text("".join(f"file '{x.name}'\n" for x in partes))
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(saida)])
    elif tipo == "aula":
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0B1F4B:s={W}x{H}:r={FPS}", "-stream_loop", "-1", "-i", str(INS / src),
             "-filter_complex", f"[1:v]scale=680:-1[a];[0:v][a]overlay=(W-w)/2:(H-h)/2-150,trim=duration={dur},setsar=1", "-an", "-t", str(dur),
             "-c:v", "libx264", "-pix_fmt", "yuv420p", str(saida)])


TEXTO_FIXO = {"n5a": "Conhecimento ninguém tira de você.", "n5b": "Dá pra parcelar em até 5x no cartão,",
              "n5c": "e no Pix ainda tem desconto. Toca no botão!"}
NUMEROS = [("duas mil e cem", "2.100"), ("Duas mil e cem", "2.100"), ("Dez aulas", "10 aulas"), ("dez aulas", "10 aulas"),
           ("Quinze minutos", "15 minutos"), ("vinte e um dias", "21 dias"), ("cinco vezes", "5x")]


def queimar_legenda(pasta, falas_t, final):
    """Legenda da narração (blocos de até 4 palavras, tempo proporcional às letras), Poppins com contorno, no meio-baixo."""
    import json
    textos = {f["id"]: f["texto"] for f in json.loads((pasta / "falas.json").read_text())["falas"]}
    ts = lambda x: f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"
    ev = []
    for fid, ini, dur in falas_t:
        txt = TEXTO_FIXO.get(fid) or textos[fid]
        for a, b in NUMEROS: txt = txt.replace(a, b)
        pal = txt.split(); grupos = [" ".join(pal[i:i + 4]) for i in range(0, len(pal), 4)]
        tot = sum(len(g) for g in grupos); t0 = ini
        for g in grupos:
            t1 = t0 + dur * len(g) / tot
            ev.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},L,,0,0,{700 if fid == 'n5c' else 500},,{g.upper()}"); t0 = t1
    ass = pasta / "tmp" / "leg.ass"
    ass.write_text("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\n"
                   "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, "
                   "ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
                   "Style: L,Poppins ExtraBold,72,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,6,2,2,70,70,700,1\n\n"
                   "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + "\n".join(ev) + "\n")
    tmpf = final.with_name("final_leg.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-vf", f"subtitles={ass}", "-c:v", "libx264", "-pix_fmt", "yuv420p",
         "-c:a", "copy", str(tmpf)])
    tmpf.replace(final)


def main(nome):
    pasta = P / nome; tmp = pasta / "tmp"; tmp.mkdir(exist_ok=True)
    blocos, audios, t = [], [], 0.0
    falas_t = []
    for k, b in enumerate(ROTEIROS[nome]):
        if "fala" in b:
            wav = pasta / "audio" / f"{b['fala']}.wav"; d = dur_wav(wav) + 0.25 + b.get("fim", 0)
            audios.append((wav, t)); falas_t.append((b["fala"], t, dur_wav(wav)))
        else:
            d = b["pausa"]
        vid = tmp / f"b{k}.mp4"; bloco_video(b["visual"], d, vid)
        # sobreposições
        camadas = []
        if b.get("gancho"): camadas.append(f'<div class="g">{b["gancho"]}</div>')
        if b.get("legenda") and b["visual"][0] != "cena": camadas.append(f'<div class="l{" lt" if b.get("card") else (" lb" if b["visual"][0] != "cena" else "")}"><span>{b["legenda"]}</span></div>')
        if b.get("card"):
            camadas.append('<div class="c"><small>CONHECIMENTO NINGUÉM TE TIRA 🦅</small><b>R$ 29,90</b>'
                           '<div class="ch"><span>💠 DESCONTO NO PIX</span><span>💳 ATÉ 5x NO CARTÃO</span></div>'
                           '<p>pagamento único · acesso na hora · 7 dias de garantia</p><i>Toca no botão 👇</i></div>')
        if camadas:
            ov = tmp / f"o{k}.png"; png("".join(camadas), ov)
            v2 = tmp / f"b{k}o.mp4"
            run(["ffmpeg", "-v", "error", "-y", "-i", str(vid), "-loop", "1", "-i", str(ov), "-filter_complex",
                 "[1:v]format=rgba,fade=in:st=0:d=0.2:alpha=1[o];[0:v][o]overlay=0:0:shortest=1", "-c:v", "libx264", "-pix_fmt", "yuv420p", str(v2)])
            vid = v2
        blocos.append(vid); t += d
    lst = tmp / "lista.txt"; lst.write_text("".join(f"file '{x.name}'\n" for x in blocos))
    mudo = tmp / "mudo.mp4"; run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(mudo)])
    # narração posicionada
    ins = sum([["-i", str(w)] for w, _ in audios], [])
    mix = "".join(f"[{i+1}:a]adelay={int(s*1000)}|{int(s*1000)}[a{i}];" for i, (_, s) in enumerate(audios))
    mix += "".join(f"[a{i}]" for i in range(len(audios))) + f"amix=inputs={len(audios)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aud]"
    final = pasta / "video" / "final.mp4"; final.parent.mkdir(exist_ok=True)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(mudo), *ins, "-filter_complex", mix, "-map", "0:v", "-map", "[aud]",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{t:.2f}", str(final)])
    queimar_legenda(pasta, falas_t, final)
    run(["ffmpeg", "-v", "error", "-y", "-ss", "1.0", "-i", str(final), "-frames:v", "1", str(pasta / "video" / "capa.png")])
    print(f"OK {final} ({t:.1f} s)")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "v1")
