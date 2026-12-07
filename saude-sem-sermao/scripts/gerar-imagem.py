"""Quadro-chave da Tia Rose (Gemini image) usando as referências da persona para manter o rosto.
Uso: python3 gerar-imagem.py <saida.png> "<descrição da cena>" [ref1.jpg ref2.jpg ...]
Sem refs: usa rosto-frontal + rosto-tres-quartos-esq + look-treino. Chave: GEMINI_API_KEY.
Modelo: GEMINI_IMAGE_MODEL (padrão gemini-3-pro-image; mais barato: gemini-3.1-flash-image)."""
import sys, os, json, base64, urllib.request
AQUI = os.path.dirname(os.path.abspath(__file__)); REF = os.path.join(AQUI, "..", "persona", "referencias")
out, cena = sys.argv[1], sys.argv[2]
refs = sys.argv[3:] or [os.path.join(REF, f) for f in ("rosto-frontal.jpg", "rosto-tres-quartos-esq.jpg", "look-treino.jpg")]
PERSONA = ("Tia Rose: Brazilian woman from Rio, 41 years old, oval face, expressive brown eyes, natural defined eyebrows, "
  "light skin with golden tan and soft natural texture, light expression lines, shoulder-length brown hair mostly straight "
  "with soft waves at the ends, small gold hoop earrings, light makeup. Keep her face IDENTICAL to the reference photos.")
ESTILO = ("Vertical 9:16 smartphone UGC photo, realistic, natural window light, handheld phone look, face in the upper half "
  "of the frame, hands and the demonstration object large in the foreground. No text, no captions, no watermark.")
partes = [{"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(open(r, "rb").read()).decode()}} for r in refs]
partes.append({"text": f"{PERSONA}\n\nScene: {cena}\n\n{ESTILO}"})
corpo = {"contents": [{"parts": partes}], "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "9:16"}}}
modelo = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-3-pro-image")
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
  json.dumps(corpo).encode(), {"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
r = json.load(urllib.request.urlopen(req, timeout=300))
for p in r["candidates"][0]["content"]["parts"]:
    d = p.get("inlineData") or p.get("inline_data")
    if d: open(out, "wb").write(base64.b64decode(d["data"])); print("ok", out, modelo); break
else: print("sem imagem:", json.dumps(r)[:500])
