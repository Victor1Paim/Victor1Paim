"""Clipe da Tia Rose com o Veo (API Gemini), a partir de um quadro inicial (e opcionalmente final).
Uso: python3 gerar-video.py <saida.mp4> <quadro-inicial.png> "<prompt de movimento + fala>" [quadro-final.png]
Chave: GEMINI_API_KEY (o Veo exige faturamento ativo no Google AI Studio). Modelo: VEO_MODEL (padrão veo-3.1-generate-preview;
mais barato: veo-3.1-fast-generate-preview). 8 s, 9:16, com áudio nativo. AINDA NÃO TESTADO (a chave atual não tem Veo)."""
import sys, os, json, time, base64, urllib.request
out, ini, prompt = sys.argv[1], sys.argv[2], sys.argv[3]; fim = sys.argv[4] if len(sys.argv) > 4 else None
K = os.environ["GEMINI_API_KEY"]; M = os.environ.get("VEO_MODEL", "veo-3.1-generate-preview")
B = "https://generativelanguage.googleapis.com/v1beta"
img = lambda f: {"bytesBase64Encoded": base64.b64encode(open(f, "rb").read()).decode(), "mimeType": "image/png" if f.endswith(".png") else "image/jpeg"}
inst = {"prompt": prompt, "image": img(ini)}
if fim: inst["lastFrame"] = img(fim)
corpo = {"instances": [inst], "parameters": {"aspectRatio": "9:16", "durationSeconds": 8, "personGeneration": "allow_adult"}}
H = {"Content-Type": "application/json", "x-goog-api-key": K}
op = json.load(urllib.request.urlopen(urllib.request.Request(f"{B}/models/{M}:predictLongRunning", json.dumps(corpo).encode(), H), timeout=120))
print("operação", op["name"], flush=True)
while not op.get("done"):
    time.sleep(15); op = json.load(urllib.request.urlopen(urllib.request.Request(f"{B}/{op['name']}", headers=H), timeout=60))
if "error" in op: sys.exit(f"erro: {op['error']}")
uri = op["response"]["generateVideoResponse"]["generatedSamples"][0]["video"]["uri"]
open(out, "wb").write(urllib.request.urlopen(urllib.request.Request(uri, headers={"x-goog-api-key": K}), timeout=300).read()); print("ok", out)
