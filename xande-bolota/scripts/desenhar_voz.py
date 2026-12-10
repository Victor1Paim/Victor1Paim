#!/usr/bin/env python3
"""Cria vozes de teste no Voice Design da ElevenLabs (text-to-voice) e salva os mp3 de amostra.

Uso: python3 desenhar_voz.py ROTULO "descrição em inglês" "texto em pt-BR" PASTA_SAIDA PASTA_DO_POST
Grava ROTULO_1.mp3, ROTULO_2.mp3, ROTULO_3.mp3 e ROTULO.json (generated_voice_id de cada amostra, para salvar a escolhida).
A chave vem do proxy do ambiente (xi-api-key fictícia é substituída).
"""
import base64, json, sys, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
from custos import registrar

rot, desc, texto, saida, post = sys.argv[1:6]
body = {"voice_description": desc, "text": texto, "model_id": "eleven_ttv_v3", "auto_generate_text": False}
req = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-voice/design", data=json.dumps(body).encode(),
                             headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
try:
    d = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit(f"erro {e.code}: {e.read().decode()[:600]}")
out = Path(saida); out.mkdir(parents=True, exist_ok=True)
ids = {}
for i, p in enumerate(d["previews"], 1):
    (out / f"{rot}_{i}.mp3").write_bytes(base64.b64decode(p["audio_base_64"]))
    ids[f"{rot}_{i}"] = p["generated_voice_id"]
(out / f"{rot}.json").write_text(json.dumps({"descricao": desc, "texto": texto, "ids": ids}, ensure_ascii=False, indent=1))
registrar(post, "elevenlabs-eleven_multilingual_v2", "voz-teste", caracteres=len(texto) * len(ids))
print("ok", rot, list(ids))
