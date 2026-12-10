#!/usr/bin/env python3
"""Efeitos sonoros do post com a ElevenLabs. Procura primeiro na biblioteca-sons/ (reuso) e só gera o que falta.

  python3 scripts/sfx.py posts/<post>            # lê "sfx" do post.json -> posts/<post>/sfx/<nome>.mp3
  python3 scripts/sfx.py posts/<post> --gerar canela-cai   # força gerar de novo

Item do post.json: {"nome": "canela-cai", "texto": "fine cinnamon powder falling softly...", "dur": 1.5,
                    "clipe": "M1", "em": 0.4, "db": -10}
Som novo aprovado: copiar para biblioteca-sons/ e anotar no biblioteca-sons/README.md."""
import argparse, json, os, shutil, sys, urllib.request, urllib.error
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, carregar_env, chave, registrar  # noqa: E402

BIB = PROJ / "biblioteca-sons"


def main():
    carregar_env()
    ap = argparse.ArgumentParser(); ap.add_argument("post"); ap.add_argument("--gerar", nargs="*", default=[])
    a = ap.parse_args()
    post = Path(a.post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    dest = post / "sfx"; dest.mkdir(exist_ok=True)
    itens = list(p.get("sfx", []))
    if p.get("trilha", {}).get("texto"):
        itens.append({**p["trilha"], "nome": p["trilha"].get("nome", "trilha"), "musica": True})
    for it in itens:
        out = dest / f"{it['nome']}.mp3"
        if out.exists() and it["nome"] not in a.gerar:
            print("já existe", out.name); continue
        if (BIB / f"{it['nome']}.mp3").exists() and it["nome"] not in a.gerar:
            shutil.copy2(BIB / f"{it['nome']}.mp3", out); print("da biblioteca", out.name); continue
        if it.get("musica"):
            url = "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192"
            body = {"prompt": it["texto"], "music_length_ms": int(it.get("dur", 30) * 1000)}
            modelo = "elevenlabs-music"
        else:
            url = "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192"
            body = {"text": it["texto"], "duration_seconds": it.get("dur", 2), "prompt_influence": it.get("inf", 0.5),
                    "model_id": "eleven_text_to_sound_v2"}
            modelo = "elevenlabs-sound"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={
            "Content-Type": "application/json", "xi-api-key": chave("ELEVENLABS_API_KEY")})
        try:
            out.write_bytes(urllib.request.urlopen(req, timeout=300).read())
            registrar(post, modelo, "sfx", segundos=float(it.get("dur", 2)))
            print("gerado", out.name)
        except urllib.error.HTTPError as e:
            print("ERRO", it["nome"], e.code, e.read()[:300])


if __name__ == "__main__":
    main()
