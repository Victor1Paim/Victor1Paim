"""Trilha com a ElevenLabs Music (chave em ELEVENLABS_API_KEY; no Claude Code na nuvem o proxy injeta).
Uso: python3 scripts/musica.py <saida.mp3> <segundos> "<descrição em inglês: clima, instrumentos, BPM, sem vocais>"
Depois: copie para public/sfx/_desejos/ com uma entrada em lista-trilhas.json e rode scripts/biblioteca-sfx.py."""
import sys, json, os, urllib.request
out, seg, prompt = sys.argv[1], float(sys.argv[2]), sys.argv[3]
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
    data=json.dumps({"prompt": prompt, "music_length_ms": int(seg * 1000), "model_id": "music_v1"}).encode(),
    headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
open(out, "wb").write(urllib.request.urlopen(req, timeout=600).read()); print("ok", out)
