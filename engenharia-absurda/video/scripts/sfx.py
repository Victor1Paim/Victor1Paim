"""Efeitos sonoros: PRIMEIRO procura na biblioteca do canal (public/sfx, ver CATALOGO.md) e só gera na ElevenLabs
(chave em ELEVENLABS_API_KEY; no Claude Code na nuvem o proxy injeta) o que não existir lá. Sem chave, tudo vem da biblioteca e o que faltar é listado.
Uso: python3 scripts/sfx.py public/<video>/sfx < lista.json   (lista: [{nome, texto, dur, loop?, gerar?}])
Na lista, "nome" pode ser um nome da biblioteca (ex.: "whoosh-sobe"); "gerar": true força um som novo.
Depois da produção: python3 scripts/biblioteca-sfx.py (os sons novos entram na biblioteca)."""
import json, sys, os, urllib.request
dest = sys.argv[1]; os.makedirs(dest, exist_ok=True)
import shutil
cat = json.load(open("public/sfx/catalogo.json")) if os.path.exists("public/sfx/catalogo.json") else {}
for it in json.load(sys.stdin):
    out = os.path.join(dest, it["nome"] + ".mp3")
    if os.path.exists(out): print("já existe", out); continue
    if it["nome"] in cat and not it.get("gerar"):
        shutil.copy2(os.path.join("public", cat[it["nome"]]["arquivo"]), out); print("da biblioteca", out); continue
    body = {"text": it["texto"], "duration_seconds": it["dur"], "prompt_influence": it.get("inf", 0.5),
            "model_id": "eleven_text_to_sound_v2"}
    if it.get("loop"): body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
    try:
        open(out, "wb").write(urllib.request.urlopen(req, timeout=180).read()); print("ok", out)
    except urllib.error.HTTPError as e: print("ERRO", it["nome"], e.code, e.read()[:300])
