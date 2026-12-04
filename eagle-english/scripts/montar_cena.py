#!/usr/bin/env python3
""""CENA QUE ENSINA" (04/12, pedido do usuário, ref. "Speak Fast"): trecho de filme/série vira aula curta.
Para cada fala: cena em velocidade normal → a MESMA fala devagar (🐢) → pausa congelada "Sua vez! Repete" → transição (whoosh)
para a próxima. Título em 2 tarjas no topo, tradução amarela na cena, cartão branco com pronúncia + inglês.
No fim, a imagem cheia (tamanho story) do Eagle Primeira Classe SOBE por cima do último quadro (sem faixa durante o vídeo).

  python3 scripts/montar_cena.py posts/<post>       (lê posts/<post>/cena.json)
cena.json: {"clipe": "brutos/x.mp4", "crop": "w:h:x:y" (opcional, só a cena, sem texto de outra página),
            "titulo": ["Inglês com filmes 🎬", "(fala de nativo)"], "lento": 0.65,
            "falas": [{"ini": 0.0, "fim": 1.1, "en": "Excuse me, sir.", "pron": "ekskiúz mi, sâr", "pt": "Com licença, senhor."}, ...],
            "cta": "Vai viajar? Peça ajuda sem travar."  (texto do público na lousa da imagem final),
            "quadro": 1.0  (proporção da cena na tela; por fala, "foco": 0 = lado esquerdo … 1 = direito)}
Opcional por fala: "lento": false (só normal, ex.: fala rápida longa demais pra repetir) ou "vez": false (sem pausa de repetir).
Saída: video/final.mp4 + video/capa.png + video/contato.jpg. Crédito do original vai na LEGENDA (legenda.md).
"""
import json, os, subprocess, sys, tempfile, shutil
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
SFX = PROJ / "assets" / "sfx"
ENC = ["-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]


def sh(*a):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *a], check=True)


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                                capture_output=True, text=True).stdout.strip())


def pngs(itens):
    """itens: [(dados, saida)] renderizados num navegador só."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        cam = os.environ.get("CHROMIUM_PATH", "/opt/pw-browsers/chromium")
        nav = pw.chromium.launch(executable_path=cam) if os.path.isfile(cam) else pw.chromium.launch()
        for dados, saida in itens:
            pg = nav.new_page(viewport={"width": 1080, "height": 1920})
            pg.add_init_script(f"window.DADOS = {json.dumps(dados, ensure_ascii=False)};")
            pg.goto((PROJ / "templates" / "cena.html").as_uri()); pg.wait_for_selector("body[data-pronto='1']")
            pg.wait_for_load_state("networkidle"); pg.screenshot(path=str(saida), omit_background=True); pg.close()
        nav.close()


def main(pasta):
    post = (PROJ / pasta).resolve() if not Path(pasta).is_absolute() else Path(pasta)
    c = json.loads((post / "cena.json").read_text())
    clipe = post / c["clipe"]
    if c.get("crop"):
        cw, ch, cx, cy = [int(v) for v in c["crop"].split(":")]
    else:
        o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0",
                            str(clipe)], capture_output=True, text=True).stdout.strip().split(",")
        cw, ch, cx, cy = int(o[0]), int(o[1]), 0, 0
    # quadro da cena: proporção larg/alt na tela (padrão 1.0 = quadrado grande); "foco" (0 esq … 1 dir) escolhe o lado do corte por fala
    asp = min(float(c.get("quadro", 1.0)), cw / ch)
    cw2 = int(round(ch * asp / 2) * 2)
    H = int(round(1080 / asp / 2) * 2); Y = 430
    lento = float(c.get("lento", 0.65))
    tmp = Path(tempfile.mkdtemp(dir=post)); v = post / "video"; v.mkdir(exist_ok=True)
    # camadas
    itens = []
    for i, f in enumerate(c["falas"]):
        for est in ("normal", "lento", "vez"):
            itens.append(({"modo": "fala", "titulo": c["titulo"], "estado": est, "y": Y, "h": H,
                           "pt": f["pt"], "pron": f["pron"], "en": f["en"]}, tmp / f"o{i}_{est}.png"))
    itens.append(({"modo": "cta", "texto": c.get("cta", "Inglês do jeito fácil, sem decoreba."),
                   "logo": (PROJ / "assets/marca/logo_eagle.png").as_uri(), "produto": (PROJ / "assets/meme/produto.png").as_uri()},
                  tmp / "cta.png"))
    pngs(itens)
    def comp_de(foco):
        """fundo: a cena inteira ampliada, desfocada e escurecida; frente: recorte da cena (lado do foco) na largura toda."""
        x = cx + int(round(float(foco) * (cw - cw2)))
        return (f"[0:v]crop={cw}:{ch}:{cx}:{cy},split[f][b];[b]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
                f"boxblur=24:2,eq=brightness=-0.22[bg];[f]crop={cw2}:{ch}:{x - cx}:0,scale=1080:{H},setsar=1[fg];[bg][fg]overlay=0:{Y}[s];"
                f"[s][1:v]overlay=0:0,fps=30,format=yuv420p")
    comp = comp_de(0.5)
    segs = []

    def trecho(ini, fim, vel, ov, saida, fade=False, foco=0.5):
        vf = comp_de(foco) + (f",setpts=PTS/{vel}" if vel != 1 else "") + (",fade=t=in:st=0:d=0.18" if fade else "") + "[v]"
        af = (f"[0:a]atempo={vel}" if vel != 1 else "[0:a]anull") + ",aresample=48000,aformat=channel_layouts=stereo[a]"
        sh("-ss", f"{ini:.3f}", "-t", f"{fim - ini:.3f}", "-i", str(clipe), "-loop", "1", "-i", str(ov),
           "-filter_complex", vf.replace("[0:v]", "[0:v]") + ";" + af, "-map", "[v]", "-map", "[a]",
           "-t", f"{(fim - ini) / vel:.3f}", *ENC, str(saida))
        segs.append(saida)

    def congelado(t, ov, segundos, saida, som=None, foco=0.5):
        q = tmp / "q.png"
        sh("-ss", f"{max(0, t - 0.05):.3f}", "-i", str(clipe), "-frames:v", "1", str(q))
        entradas = ["-loop", "1", "-t", f"{segundos:.3f}", "-i", str(q), "-loop", "1", "-i", str(ov),
                    "-f", "lavfi", "-t", f"{segundos:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
        fa = "[2:a]anull[a]"
        if som:
            entradas += ["-i", str(SFX / som)]
            fa = "[3:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.6[s];[2:a][s]amix=inputs=2:duration=first:normalize=0[a]"
        sh(*entradas, "-filter_complex", comp_de(foco) + "[v];" + fa, "-map", "[v]", "-map", "[a]",
           "-t", f"{segundos:.3f}", *ENC, str(saida))
        segs.append(saida)

    for i, f in enumerate(c["falas"]):
        a, b = float(f["ini"]), float(f["fim"]); fo = f.get("foco", 0.5)
        if i > 0:   # transição: whoosh num respiro curto já com a camada da fala nova
            congelado(a, tmp / f"o{i}_normal.png", 0.35, tmp / f"s{i}_0.mp4", "whoosh.wav", fo)
        trecho(a, b, 1, tmp / f"o{i}_normal.png", tmp / f"s{i}_1.mp4", fade=i > 0, foco=fo)
        if f.get("lento", True):
            congelado(b, tmp / f"o{i}_lento.png", 0.5, tmp / f"s{i}_2.mp4", "pop.wav", fo)
            trecho(a, b, lento, tmp / f"o{i}_lento.png", tmp / f"s{i}_3.mp4", foco=fo)
        if f.get("vez", True):
            congelado(b, tmp / f"o{i}_vez.png", max(1.6, min(3.2, (b - a) * 1.3)), tmp / f"s{i}_4.mp4", "ding.wav", fo)
    # CTA: imagem cheia sobe por cima do último quadro
    ult = c["falas"][-1]; q = tmp / "q.png"
    sh("-ss", f"{float(ult['fim']) - 0.05:.3f}", "-i", str(clipe), "-frames:v", "1", str(q))
    T = float(c.get("cta_dur", 4.0))
    sh("-loop", "1", "-t", f"{T:.2f}", "-i", str(q), "-loop", "1", "-i", str(tmp / f"o{len(c['falas']) - 1}_vez.png"),
       "-loop", "1", "-i", str(tmp / "cta.png"), "-f", "lavfi", "-t", f"{T:.2f}", "-i", "anullsrc=r=48000:cl=stereo",
       "-i", str(SFX / "whoosh.wav"), "-i", str(SFX / "ding.wav"),
       "-filter_complex", comp_de(ult.get("foco", 0.5)) + "[s2];[s2][2:v]overlay=0:'max(0,1920-1920*t/0.45)'[v];"
       "[4:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.7[w];[5:a]aresample=48000,aformat=channel_layouts=stereo,adelay=450|450,volume=0.6[d];"
       "[3:a][w][d]amix=inputs=3:duration=first:normalize=0[a]", "-map", "[v]", "-map", "[a]", "-t", f"{T:.2f}", *ENC, str(tmp / "z_cta.mp4"))
    segs.append(tmp / "z_cta.mp4")
    lista = tmp / "lista.txt"; lista.write_text("".join(f"file '{s}'\n" for s in segs))
    sh("-f", "concat", "-safe", "0", "-i", str(lista), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k",
       "-ar", "48000", "-movflags", "+faststart", str(v / "final.mp4"))
    D = dur(v / "final.mp4")
    shutil.copy(tmp / "o0_normal.png", tmp / "keep.png")
    sh("-ss", f"{min(1.0, D / 3):.2f}", "-i", str(v / "final.mp4"), "-frames:v", "1", str(v / "capa.png"))
    sh("-i", str(v / "final.mp4"), "-vf", f"fps=8/{D:.2f},scale=270:480,tile=8x1", "-frames:v", "1", str(v / "contato.jpg"))
    shutil.rmtree(tmp)
    print(f"ok -> {(v / 'final.mp4').relative_to(PROJ)} ({D:.1f} s)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
