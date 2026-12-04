"""Gera efeitos sonoros na ElevenLabs (chave injetada pelo proxy do ambiente).
Uso: python3 scripts/sfx.py public/vasa/sfx  < lista.json   (lista: [{nome, texto, dur, loop?}])"""
import json, sys, os, urllib.request
dest = sys.argv[1]; os.makedirs(dest, exist_ok=True)
for it in json.load(sys.stdin):
    out = os.path.join(dest, it["nome"] + ".mp3")
    if os.path.exists(out): print("já existe", out); continue
    body = {"text": it["texto"], "duration_seconds": it["dur"], "prompt_influence": it.get("inf", 0.5),
            "model_id": "eleven_text_to_sound_v2"}
    if it.get("loop"): body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
    try:
        open(out, "wb").write(urllib.request.urlopen(req, timeout=180).read()); print("ok", out)
    except urllib.error.HTTPError as e: print("ERRO", it["nome"], e.code, e.read()[:300])
