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
    # palavra em CAIXA ALTA o TTS soletra/quebra ("CANELA" -> "cá nela"): voz recebe minúsculas; a caixa alta fica na tela
    import re as _re
    texto = _re.sub(r"\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\b", lambda m: m.group().lower(), texto)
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
    return gravar_limpo(pcm, saida)


def gravar_limpo(pcm, saida, sr=24000):
    """Acabamento sem tique nem corte (11/12, regra do dono). Substitui o _gravar do Eagle, que deixava a fala colada
    no início e terminava com fade de 60 ms (soava como corte):
      1) grava cru em 48 kHz; 2) zera estouros isolados e a rajada final do TTS (checar_estalos do Eagle);
      3) acha início/fim reais da voz (> -50 dB), mantém 60 ms antes e 250 ms depois (respiro natural);
      4) fade-in 25 ms, fade-out 150 ms; 5) 150 ms de silêncio antes e 300 ms depois; 6) pico em -1 dBFS."""
    import subprocess, tempfile, wave
    import numpy as np
    from checar_estalos import limpar_pops, cortar_rajada_final
    with tempfile.NamedTemporaryFile(suffix=".pcm") as f:
        f.write(pcm); f.flush()
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", f.name,
                        "-ar", "48000", str(saida)], check=True)
    limpar_pops(saida); cortar_rajada_final(saida)
    with wave.open(str(saida)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    R = 48000; k = R // 100; n = len(x) // k
    db = 20 * np.log10(np.sqrt((x[:n * k].reshape(n, k) ** 2).mean(1)) + 1e-9)
    # rajada final do TTS: trecho curto (< 200 ms) com som, isolado por >= 40 ms abaixo de -45 dB, depois da última
    # palavra. Remove do fim para trás até sobrar só a fala (11/12: Iapetus tinha rajada de 40 ms a -7 dB no fim).
    ativo = db > -45
    while True:
        idx = np.nonzero(ativo)[0]
        if not len(idx):
            break
        fim_seg = idx[-1]; ini_seg = fim_seg
        while ini_seg > 0 and ativo[ini_seg - 1]:
            ini_seg -= 1
        gap = 0; j = ini_seg - 1
        while j >= 0 and not ativo[j]:
            gap += 1; j -= 1
        if (fim_seg - ini_seg + 1) < 20 and gap >= 4 and j > 0:
            x[ini_seg * k:] = 0; db[ini_seg:] = -180; ativo[ini_seg:] = False
        else:
            break
    # 2ª camada: corta no 1º silêncio real (>= 30 ms abaixo de -45 dB) depois da última palavra que o Whisper ouviu
    try:
        import conferir_audio as ca
        _, pal = ca.transcrever(saida, "pt")
        if pal:
            j0 = max(0, int((pal[-1][2] - 0.02) * 100)); corte = None
            for j in range(j0, n - 2):
                if (db[j:j + 3] < -45).all():
                    corte = j; break
            if corte is not None and np.nonzero(db[corte:] > -45)[0].size:
                f = int(R * 0.04); c = corte * k
                x[max(0, c - f):c] *= np.linspace(1, 0, min(f, c)); x[c:] = 0; db[corte:] = -180
    except Exception as e:
        print("    aviso: corte pela última palavra falhou:", e)
    som = np.nonzero(db > -50)[0]
    if len(som):
        ini = max(0, som[0] * k - int(R * 0.06)); fim = min(len(x), (som[-1] + 1) * k + int(R * 0.25))
        x = x[ini:fim].copy()
    a, b = int(R * 0.025), min(len(x), int(R * 0.15))
    x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 2
    x = np.concatenate([np.zeros(int(R * 0.15)), x, np.zeros(int(R * 0.30))])
    pico = np.percentile(np.abs(x[np.abs(x) > 0]), 99.99) if np.any(x) else 0
    x = np.clip(x, -pico, pico) if pico > 0 else x
    if pico > 0:
        x *= 10 ** (-1 / 20) / pico
    with wave.open(str(saida), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype(np.int16).tobytes())
    return saida


def conferir_motor(saida, texto, lingua):
    """Usado pelo motor.gerar em cada tentativa: reprova (0 %) se houver tique, corte ou palavra faltando."""
    import conferir_audio as ca
    ok, probs, pct, ouvido = ca.conferir(saida, texto, lingua)
    print(f"    ouviu: {ouvido}")
    for p in probs:
        print("    -", p)
    return pct if ok else 0.0


motor.conferir = conferir_motor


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
        ok = conferir_motor(saida, FRASE_TESTE, "pt")
        print(f"{v}: {duracao(saida):.1f}s -> {saida.relative_to(PROJ)}  {'APROVADA' if ok else 'REPROVADA'}")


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
            aviso = "  <- PASSA DE 7 s: encurte a frase ou divida o clipe" if d > 7.0 and p.get("formato") != "narrador" else ""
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
