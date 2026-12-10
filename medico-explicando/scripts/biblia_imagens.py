#!/usr/bin/env python3
"""Gera a folha de referência do Don Chema a partir de persona/referencias.json (OpenAI gpt-image-2).

  python3 scripts/biblia_imagens.py                 # gera o que falta, na ordem das dependências
  python3 scripts/biblia_imagens.py --so 01_rosto_base --refazer
  python3 scripts/biblia_imagens.py --variantes 3 --so 01_rosto_base   # 3 opções do rosto para o dono escolher

Saída: persona/referencias/<id>.png · custo em persona/custos.jsonl.
Regra: o 01_rosto_base é a identidade. Aprovado o 01, todo o resto usa ele como referência."""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, carregar_env  # noqa: E402
from imagem import gerar  # noqa: E402

PASTA = PROJ / "persona"
DEST = PASTA / "referencias"


def main():
    carregar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("--so", nargs="*"); ap.add_argument("--refazer", action="store_true")
    ap.add_argument("--variantes", type=int, default=1)
    a = ap.parse_args()
    cfg = json.loads((PASTA / "referencias.json").read_text(encoding="utf-8"))
    itens = {i["id"]: i for i in cfg["imagens"]}
    feitos = set()

    def fazer(iid):
        if iid in feitos:
            return
        it = itens[iid]
        for r in it["refs"]:
            fazer(r)
        feitos.add(iid)
        if a.so and iid not in a.so:
            return
        tem_pessoa = not it["id"].split("_", 1)[1].startswith("cenario")
        prompt = (cfg["ancora"] + "\n\n" if tem_pessoa else "") + it["prompt"]
        for v in range(1, a.variantes + 1):
            nome = f"{iid}.png" if a.variantes == 1 else f"{iid}_v{v}.png"
            saida = DEST / nome
            if saida.exists() and not a.refazer:
                print("já existe", saida.name); continue
            refs = [DEST / f"{r}.png" for r in it["refs"]]
            faltam = [r.name for r in refs if not r.exists()]
            if faltam:
                print(f"pulando {iid}: falta referência {faltam} (aprove/gere antes)"); return
            gerar(prompt, saida, PASTA, it["proporcao"], [str(r) for r in refs])

    for iid in itens:
        fazer(iid)


if __name__ == "__main__":
    main()
