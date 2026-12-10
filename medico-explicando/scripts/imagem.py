#!/usr/bin/env python3
"""Imagem com a OpenAI (gpt-image-2): do zero (generations) ou fiel às referências (edits, várias imagens).
Custo registrado em <pasta>/custos.jsonl.

  python3 scripts/imagem.py "PROMPT" SAIDA.png --pasta posts/<post> [--proporcao 9:16] [--ref a.png --ref b.png]

Texto na imagem: não pedir; legenda e palavras grandes entram na montagem.
Qualidade: IMG_QUALIDADE=medium (padrão) | high (pode estourar o tempo do proxy, erro 502)."""
import argparse, base64, json, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import carregar_env, chave, registrar  # noqa: E402

MODELO = os.environ.get("IMG_MODELO", "gpt-image-2")
TAMANHO = {"9:16": "1024x1536", "3:4": "1024x1536", "1:1": "1024x1024", "16:9": "1536x1024"}


def gerar(prompt, saida, pasta, proporcao="9:16", refs=(), modelo=MODELO):
    import requests
    qualidade = os.environ.get("IMG_QUALIDADE", "medium")
    cab = {"Authorization": "Bearer " + chave("OPENAI_API_KEY")}
    dados = {"model": modelo, "prompt": prompt, "size": TAMANHO.get(proporcao, "1024x1536"), "quality": qualidade, "n": 1}
    for tentativa in range(3):
        if refs:
            arqs = [("image[]", (Path(r).name, open(r, "rb"), "image/png" if str(r).endswith(".png") else "image/jpeg")) for r in refs]
            r = requests.post("https://api.openai.com/v1/images/edits", data={k: str(v) for k, v in dados.items()},
                              files=arqs, headers=cab, timeout=600)
        else:
            r = requests.post("https://api.openai.com/v1/images/generations", json=dados, headers=cab, timeout=600)
        if r.status_code in (429, 500, 502, 503, 504) and tentativa < 2:
            print(f"  OpenAI {r.status_code}; tentando de novo em 15 s...", flush=True); time.sleep(15); continue
        if r.status_code >= 400:
            sys.exit(f"OpenAI {r.status_code}: {r.text[:400]}")
        d = r.json(); break
    u = d.get("usage", {}); det = u.get("input_tokens_details", {})
    registrar(pasta, modelo, "imagem", entrada_texto=det.get("text_tokens", u.get("input_tokens", 0)),
              entrada_imagem=det.get("image_tokens", 0), saida_imagem=u.get("output_tokens", 0))
    Path(saida).parent.mkdir(parents=True, exist_ok=True)
    Path(saida).write_bytes(base64.b64decode(d["data"][0]["b64_json"]))
    print("ok", saida)
    return saida


if __name__ == "__main__":
    carregar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt"); ap.add_argument("saida")
    ap.add_argument("--pasta", required=True, help="pasta do post (onde vai o custos.jsonl)")
    ap.add_argument("--proporcao", default="9:16"); ap.add_argument("--ref", action="append", default=[])
    ap.add_argument("--modelo", default=MODELO)
    a = ap.parse_args()
    gerar(a.prompt, a.saida, a.pasta, a.proporcao, a.ref, a.modelo)
