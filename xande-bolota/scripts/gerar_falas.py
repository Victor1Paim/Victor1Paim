#!/usr/bin/env python3
"""Gera as falas (narradora, bolota, lua) de uma história com a ElevenLabs.
Uso: python3 gerar_falas.py historias/<pasta>   (roda de dentro de xande-bolota/)
Lê falas.json e vozes/vozes.json; salva audio/falas/<quadro>_<n>.mp3; pula o que já existe."""
import json, sys, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts")); from custos import registrar
H = Path(sys.argv[1]); V = json.load(open(Path(__file__).resolve().parents[1] / "vozes/vozes.json"))
CFG = {"narradora": dict(stability=0.6, similarity_boost=0.8, style=0.3, speed=0.92),
       "bolota": dict(stability=0.4, similarity_boost=0.8, style=0.5, speed=1.0),
       "lua": dict(stability=0.7, similarity_boost=0.8, style=0.2, speed=0.88)}
falas = json.load(open(H / "falas.json")); (H / "audio/falas").mkdir(parents=True, exist_ok=True)
for q, segs in falas.items():
    if q.startswith("_"): continue
    for i, (who, txt, _) in enumerate(segs):
        if who not in CFG: continue
        out = H / f"audio/falas/{q}_{i}.mp3"
        if out.exists(): continue
        vs = dict(CFG[who]); 
        if who == "narradora" and int(q) >= 14: vs["speed"] = 0.85; vs["stability"] = 0.75
        body = {"text": txt, "model_id": "eleven_multilingual_v2", "voice_settings": vs, "language_code": "pt"}
        r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[who]['voice_id']}?output_format=mp3_44100_128",
                                   data=json.dumps(body).encode(), headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
        try: out.write_bytes(urllib.request.urlopen(r, timeout=180).read())
        except urllib.error.HTTPError as e:
            if e.code == 400 and "language_code" in body:
                body.pop("language_code"); r.data = json.dumps(body).encode(); out.write_bytes(urllib.request.urlopen(r, timeout=180).read())
            else: raise
        registrar(H, "elevenlabs-eleven_multilingual_v2", "falas", caracteres=len(txt)); print("ok", out.name, who)
