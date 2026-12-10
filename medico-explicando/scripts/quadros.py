#!/usr/bin/env python3
"""Gera o QUADRO INICIAL de cada clipe (posts/<post>/quadros/Cn.png) com o gpt-image-2 (images/edits), usando as
referências da bíblia listadas em "anexos". O Muse começa o clipe nessa imagem: sem salto no corte.

  python3 scripts/quadros.py posts/<post> [--so C1 C3] [--refazer]

Efeito de transformação: um clipe com "quadro_fim" ganha também <id>_fim.png, gerado como EDIÇÃO do quadro inicial
(mesma luz, câmera e posição) — vai pro Muse como END FRAME. Anexo "quadros/X" usa um quadro do próprio post.

Custo registrado em posts/<post>/custos.jsonl (via imagem.py)."""
import argparse, json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ  # noqa: E402
from imagem import gerar  # noqa: E402

REF = PROJ / "persona" / "referencias"
MAOS = ("Hands of a fit 62-year-old Brazilian countryside man: strong sun-tanned hands with short clean nails, smooth firm skin of a fit man who looks about 50 (NOT elderly): even sun-tanned tone, few fine lines, no wrinkled or crepey skin, no age spots, no bulging veins, no bony knuckles, a silver ring on the right hand, "
        "rolled light-blue faded denim shirt sleeves at the forearms. Photorealistic, natural light, shot on a smartphone. "
        "NO FACE, no head, no hat in frame.")


def para_916(arq):
    """Quadro inicial SEMPRE 1080x1920 (9:16 exato). Com o quadro em 2:3 (1024x1536) o Muse às vezes devolvia
    o clipe em 768x1152: ele puxa a proporção da 1ª imagem anexada (relato da produção, post 03)."""
    from PIL import Image
    im = Image.open(arq)
    if im.size == (1080, 1920):
        return
    r = max(1080 / im.width, 1920 / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - 1080) // 2, (im.height - 1920) // 2
    im.crop((x, y, x + 1080, y + 1920)).save(arq)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("post"); ap.add_argument("--so", nargs="*"); ap.add_argument("--refazer", action="store_true")
    a = ap.parse_args()
    post = Path(a.post).resolve(); p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    ancora = json.loads((PROJ / "persona" / "referencias.json").read_text(encoding="utf-8"))["ancora"]
    (post / "quadros").mkdir(exist_ok=True)
    tarefas = []
    for c in p["clipes"]:
        if a.so and c["id"] not in a.so:
            continue
        saida = post / "quadros" / f"{c['id']}.png"
        if saida.exists() and not a.refazer:
            print("já existe", saida.name); continue
        sem_rosto = c.get("sem_rosto") or "No face" in c["quadro"] or "no face" in c["quadro"]
        base = MAOS if sem_rosto else ancora  # só mãos: âncora curta, senão o modelo põe o rosto/corpo dele no quadro
        prompt = (base + "\n\nSTART FRAME of a vertical smartphone video. " + c["quadro"] +
                  (" Keep the hands, silver ring and denim sleeves identical to the references. " if sem_rosto else
                   " Keep his face, straw hat, open light-blue denim shirt and silver ring identical to the references. ")
                  + p.get("nota_quadro", "Objects identical to the tea kit reference.") + " No text, no labels, no other people. Photorealistic, vertical 9:16.")
        refs = [str(post / f"{r}.png") if r.startswith("quadros/") else str(REF / f"{r}.png") for r in c["anexos"]]
        fim = None
        if c.get("quadro_fim"):
            fim = (base + "\n\nEDIT the FIRST attached image (the start frame) into the END FRAME of the same shot: keep EXACTLY the same "
                   "camera, framing, light, background, his position and every object; change only this: " + c["quadro_fim"] +
                   " No text, no labels, no other people. Photorealistic, vertical 9:16.")
        tarefas.append((c["id"], prompt, saida, refs, fim))

    def fazer(t):
        cid, prompt, saida, refs, fim = t
        try:
            gerar(prompt, str(saida), str(post), "9:16", refs); para_916(saida)
            if fim:
                sf = saida.with_name(f"{cid}_fim.png")
                gerar(fim, str(sf), str(post), "9:16", [str(saida)] + refs[:2]); para_916(sf)
            return f"ok {cid}"
        except Exception as e:  # noqa: BLE001
            return f"ERRO {cid}: {e}"
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(fazer, tarefas):
            print(r)


if __name__ == "__main__":
    main()
