#!/usr/bin/env python3
"""Dublagem do Seu Tião com o Gemini TTS em pt-BR (idioma do post.json; es/en também funcionam), uma voz para a série inteira.

  python3 scripts/voz.py testar [--vozes Algenib Gacrux Charon Iapetus Orus]   # mesma frase em várias vozes -> persona/teste-voz/
  python3 scripts/voz.py gerar posts/<post> [--so f1 f2] [--sem-conferir]       # uma fala por clipe -> posts/<post>/audio/

Reaproveita o motor testado do Eagle English (eagle-english/scripts/vozes.py): limpeza de estalo, aparar silêncio,
conferência palavra a palavra no Whisper, troca de chave no limite diário, custo no custos.jsonl.
A voz escolhida fica em biblia/voz.json ({"voz": "...", "modelo": "..."}). Depois de gerar, as durações vão para
posts/<post>/audio/duracoes.json (usadas pelo prompts_muse.py e pelo montar.py)."""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ, RAIZ, carregar_env, duracao  # noqa: E402

sys.path.insert(0, str(RAIZ / "eagle-english" / "scripts"))
import vozes as motor  # noqa: E402

motor.PROJ = PROJ                                   # .env deste projeto
motor.VOZ_11 = PROJ / "_sem_elevenlabs_na_voz"      # voz sempre no Gemini aqui
VOZ_CFG = PROJ / "biblia" / "voz.json"
FRASE_TESTE = ("Escuta aqui... isso aqui meu avô já fazia no sítio, e olha eu, com sessenta e dois anos. "
               "Comenta CANELA que eu te mando a receita completa.")
IDIOMA = {"es": "es-US", "pt": "pt-BR", "en": "en-US"}


def tts_gemini(texto, voz, modelo, saida, post, lingua="pt", instrucoes=None):
    """Igual ao motor do Eagle, mas com languageCode es-US (es-US também)."""
    import base64, urllib.request
    if "2.5" in modelo:
        texto = {"pt": "Say in Brazilian Portuguese: ", "es": "Say in Latin American Spanish: "}.get(lingua, "Say: ") + texto
    body = {"contents": [{"parts": [{"text": texto}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {
                "languageCode": IDIOMA.get(lingua, "pt-BR"),
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voz}}}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
        data=json.dumps(body).encode(), headers={"x-goog-api-key": motor.chave(), "Content-Type": "application/json"})
    d = motor.pedir(req)
    u = d.get("usageMetadata", {})
    motor.registrar(post, modelo, "voz", entrada_texto=u.get("promptTokenCount", 0), saida_audio=u.get("candidatesTokenCount", 0))
    pcm = motor.tirar_estalo(base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))
    return motor._gravar(pcm, saida)


motor.tts = tts_gemini


def voz_padrao():
    if VOZ_CFG.exists():
        return json.loads(VOZ_CFG.read_text())
    return {"voz": "Algenib", "modelo": "gemini-3.8-flash-tts"}


def testar(vozes):
    pasta = PROJ / "persona" / "teste-voz"; pasta.mkdir(parents=True, exist_ok=True)
    cfg = voz_padrao()
    for v in vozes:
        saida = pasta / f"{v}.wav"
        tts_gemini(FRASE_TESTE, v, cfg["modelo"], saida, PROJ / "persona", "pt")
        print(f"{v}: {duracao(saida):.1f}s -> {saida.relative_to(PROJ)}")


def gerar(post, so, sem_conferir):
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    cfg = voz_padrao()
    falas = [{"id": c["fala"]["id"], "lingua": p.get("idioma", "pt"), "texto": c["fala"]["texto"]} for c in p["clipes"] if c.get("fala")]
    (post / "falas.json").write_text(json.dumps({"vozes": {p.get("idioma", "pt"): cfg["voz"]}, "modelo": cfg["modelo"], "falas": falas},
                                                ensure_ascii=False, indent=1), encoding="utf-8")
    r = motor.gerar(post, so, sem_conferir, 95.0, 3)
    dur = {f["id"]: round(duracao(post / "audio" / f"{f['id']}.wav"), 2) for f in falas if (post / "audio" / f"{f['id']}.wav").exists()}
    (post / "audio" / "duracoes.json").write_text(json.dumps(dur, indent=1))
    for c in p["clipes"]:
        if c.get("fala") and c["fala"]["id"] in dur:
            d = dur[c["fala"]["id"]]
            aviso = "  <- PASSA DE 7 s: encurte a frase ou divida o clipe" if d > 7.0 else ""
            print(f"{c['id']}: fala {d:.2f}s{aviso}")
    return r


def main():
    motor.carregar_env(); carregar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("acao", choices=["testar", "gerar"]); ap.add_argument("post", nargs="?")
    ap.add_argument("--vozes", nargs="*", default=["Algenib", "Gacrux", "Charon", "Iapetus", "Orus"])
    ap.add_argument("--so", nargs="*"); ap.add_argument("--sem-conferir", action="store_true")
    a = ap.parse_args()
    if a.acao == "testar":
        return testar(a.vozes)
    return gerar(Path(a.post).resolve(), a.so, a.sem_conferir)


if __name__ == "__main__":
    sys.exit(main())
