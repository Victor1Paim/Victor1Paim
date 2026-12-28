#!/usr/bin/env python3
"""Monta o primeiro corte automático ("limpo") de um projeto: tira as pausas e os vícios de fala,
emenda os trechos com corte seco alternando a escala (1,00 ↔ 1,10) e escreve no projeto.json.

Uso: python3 scripts/rascunho.py <projeto> [--fontes 1,2] [--pausa 0.45] [--max 60] [--nome auto]

- Cria o projeto.json se não existir (fontes = vídeos da pasta, em ordem alfabética).
- Substitui o corte de mesmo nome. Depois é só revisar: tirar trechos, trocar ordem, pôr efeitos.
- Também escreve <projeto>/rascunho.txt com cada trecho e o que é dito nele.
"""
import argparse, json, pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent / "projetos"
EXT = {".mp4", ".mov", ".m4v", ".webm"}
VICIOS = re.compile(r"^(é+|hã+|ãh+|hm+|uhm*|ah+|eh+|tipo|né)[.,!?]*$", re.I)


def trechos(pal, pausa, pre=0.08, pos=0.18, minimo=0.6):
    pal = [p for p in pal if not VICIOS.match(p["w"])]
    out, cur = [], []
    for p in pal:
        if cur and p["a"] - cur[-1]["b"] > pausa:
            out.append(cur)
            cur = []
        cur.append(p)
    if cur:
        out.append(cur)
    # trecho longo vira vários (troca de escala a cada 3–6 s): quebra em pontuação ou na maior pausa
    picado = []
    for g in out:
        while g[-1]["b"] - g[0]["a"] > 6:
            cand = [i for i in range(1, len(g)) if 3 <= g[i - 1]["b"] - g[0]["a"] <= 6]
            if not cand:
                break
            i = max(cand, key=lambda i: (bool(re.search(r"[.,!?]$", g[i - 1]["w"])), g[i]["a"] - g[i - 1]["b"]))
            picado.append(g[:i])
            g = g[i:]
        picado.append(g)
    out = picado
    res = []
    for g in out:
        a, b = max(0.0, g[0]["a"] - pre), g[-1]["b"] + pos
        if b - a >= minimo:
            res.append((round(a, 2), round(b, 2), " ".join(p["w"] for p in g)))
    # não deixa trechos vizinhos se sobreporem
    for i in range(len(res) - 1):
        if res[i][1] > res[i + 1][0]:
            meio = round((res[i][1] + res[i + 1][0]) / 2, 2)
            res[i] = (res[i][0], meio, res[i][2])
            res[i + 1] = (meio, res[i + 1][1], res[i + 1][2])
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("projeto")
    ap.add_argument("--fontes", help="ex.: 1,2 (padrão: todas, na ordem)")
    ap.add_argument("--pausa", type=float, default=0.45, help="silêncio (s) que vira corte")
    ap.add_argument("--max", type=float, default=60, help="duração máxima (s)")
    ap.add_argument("--nome", default="auto")
    a = ap.parse_args()
    pasta = RAIZ / a.projeto
    arq = pasta / "projeto.json"
    if arq.exists():
        proj = json.loads(arq.read_text())
    else:
        vids = sorted(p.name for p in pasta.iterdir() if p.suffix.lower() in EXT)
        proj = {"titulo": a.projeto, "tema": "limpo", "fontes": {str(i + 1): n for i, n in enumerate(vids)},
                "destaques": [], "trocas": {}, "cortes": []}
    ordem = a.fontes.split(",") if a.fontes else list(proj["fontes"])
    segs, txt, total, z = [], [], 0.0, False
    for v in ordem:
        nome = proj["fontes"][v]
        pj = pasta / (pathlib.Path(nome).stem + ".palavras.json")
        if not pj.exists():
            raise SystemExit(f"falta {pj.name}: rode scripts/transcrever.py {a.projeto}")
        for i, (ta, tb, fala) in enumerate(trechos(json.loads(pj.read_text()), a.pausa)):
            if total + (tb - ta) > a.max:
                continue
            s = {"v": int(v), "a": ta, "b": tb}
            if z:
                s["z"] = 1.1
            if segs and i == 0:
                s["entra"] = "whip"  # mudou de vídeo = mudou de lugar
            segs.append(s)
            txt.append(f"{len(segs):2d}. v{v} {ta:6.2f}–{tb:6.2f}  {fala}")
            total += tb - ta
            z = not z
    corte = {"nome": a.nome, "segs": segs, "efeitos": []}
    proj["cortes"] = [c for c in proj["cortes"] if c["nome"] != a.nome] + [corte]
    arq.write_text(json.dumps(proj, ensure_ascii=False, indent=2) + "\n")
    (pasta / "rascunho.txt").write_text("\n".join(txt) + f"\n\ntotal: {total:.1f} s em {len(segs)} trechos\n")
    print(f"✓ corte '{a.nome}': {len(segs)} trechos, {total:.1f} s → {arq.relative_to(RAIZ.parent)}")


if __name__ == "__main__":
    main()
