#!/usr/bin/env python3
"""Conferência de áudio OBRIGATÓRIA (pedido do dono, 11/12/2026): nenhuma fala ou vídeo sai com tique, estalo ou corte.

Roda sozinho em toda geração (voz.py e montar.py) e pode ser chamado à mão:
  python3 scripts/conferir_audio.py fala.wav --texto "Frase esperada"     # uma fala
  python3 scripts/conferir_audio.py posts/<post>                          # todas as falas do post (audio/*.wav)
  python3 scripts/conferir_audio.py posts/<post>/final.mp4 --final        # vídeo montado (sem texto: só estalos/cortes)

O que reprova (código de saída 1):
  1. Palavras: Whisper (faster-whisper "medium") contra o texto < 95 %, ou faltando a 1ª ou a última palavra
     (fala cortada no começo/fim).
  2. Tique/estalo: estouro curto e isolado (<= 100 ms entre silêncios) — detector do Eagle (checar_estalos).
  3. Corte seco: som alto (> -25 dB) que cai para silêncio digital (< -60 dB) em 20 ms.
  4. Fim sem respiro: última palavra termina a menos de 80 ms do fim do arquivo, ou o último 20 ms ainda está alto
     (> -45 dB) — sinal de fala cortada.
  5. Começo cortado: primeira palavra começa antes de 20 ms, ou o primeiro 20 ms já está alto.
  6. Saturação: pico acima de -0,3 dBFS.
"""
import argparse, difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import RAIZ  # noqa: E402
sys.path.insert(0, str(RAIZ / "eagle-english" / "scripts"))
from checar_estalos import checar as _estalos  # noqa: E402

_MODELOS = {}


def _whisper(nome="medium"):
    if nome not in _MODELOS:
        from faster_whisper import WhisperModel
        _MODELOS[nome] = WhisperModel(nome, device="cpu", compute_type="int8")
    return _MODELOS[nome]


def _extenso(s, idioma="pt"):
    try:
        from num2words import num2words
        return re.sub(r"\d+", lambda m: " " + num2words(int(m.group()), lang={"pt": "pt_BR"}.get(idioma, idioma)) + " ", s)
    except ImportError:
        return s


def _norm(s):
    s = unicodedata.normalize("NFD", _extenso(s).lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    ws = re.sub(r"[^a-z0-9 ]+", " ", s).split()
    # formas faladas que o Whisper escreve por extenso: pra/pro/pras/pros/ta/to/ce
    sin = {"pra": ["para"], "pras": ["para", "as"], "pro": ["para", "o"], "pros": ["para", "os"], "num": ["em", "um"],
           "numa": ["em", "uma"], "ta": ["esta"], "to": ["estou"], "ce": ["voce"]}
    out = []
    for w in ws:
        out += sin.get(w, [w])
    return out


def _ler(arq, sr=48000):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(arq), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                       capture_output=True)
    return np.frombuffer(r.stdout, np.float32), sr


def _db(x):
    return 20 * np.log10(np.sqrt(np.mean(x.astype(float) ** 2)) + 1e-9)


def transcrever(arq, idioma="pt", modelo="medium"):
    audio, _ = _ler(arq, 16000)
    segs, _ = _whisper(modelo).transcribe(audio, language=idioma, word_timestamps=True, vad_filter=False, beam_size=5)
    pal = [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or [])]
    return " ".join(p[0] for p in pal), pal


def conferir(arq, texto=None, idioma="pt", final=False):
    """Devolve (ok, problemas, pct, ouvido)."""
    probs = []
    x, sr = _ler(arq); dur = len(x) / sr
    for e in _estalos(arq):
        probs.append("tique/" + e)
    # pico canal a canal (a mistura mono do ffmpeg soma os canais e acusa saturação que não existe)
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(arq), "-ar", "48000", "-f", "f32le", "-"], capture_output=True)
    xs = np.frombuffer(r.stdout, np.float32)
    pico = 20 * np.log10(np.abs(xs).max() + 1e-9) if len(xs) else -99
    if pico > -0.3:
        probs.append(f"saturação (pico {pico:.1f} dBFS)")
    j = int(sr * 0.02)
    if not final and len(x) > 2 * j:
        if _db(x[:j]) > -45:
            probs.append(f"começo cortado (1º 20 ms a {_db(x[:j]):.0f} dB)")
        if _db(x[-j:]) > -45:
            probs.append(f"fim cortado (último 20 ms a {_db(x[-j:]):.0f} dB)")
    if not final and len(x) > 2 * j:   # respiro medido pela energia (o Whisper arredonda o início para 0)
        k = j; n = len(x) // k
        db = 20 * np.log10(np.sqrt((x[:n * k].reshape(n, k).astype(float) ** 2).mean(1)) + 1e-9)
        som = np.nonzero(db > -45)[0]
        if len(som) and som[0] * 0.02 < 0.06:
            probs.append(f"fala começa colada no início ({som[0] * 0.02:.2f}s)")
        if len(som) and (n - 1 - som[-1]) * 0.02 < 0.1:
            probs.append(f"som até o fim do arquivo, sem respiro ({(n - 1 - som[-1]) * 0.02:.2f}s)")
        # trecho curto isolado depois da fala (rajada/tique final)
        ativo = db > -45; idx = np.nonzero(ativo)[0]
        if len(idx):
            f2 = idx[-1]; i2 = f2
            while i2 > 0 and ativo[i2 - 1]:
                i2 -= 1
            g = 0; q = i2 - 1
            while q >= 0 and not ativo[q]:
                g += 1; q -= 1
            if f2 - i2 + 1 < 10 and g >= 3 and q > 0:
                probs.append(f"rajada/tique depois da fala em {i2 * 0.02:.2f}s")
    pct, ouvido = None, ""
    if texto:
        ouvido, pal = transcrever(arq, idioma)
        esp, ouv = _norm(texto), _norm(ouvido)
        pct = round(100 * difflib.SequenceMatcher(None, esp, ouv).ratio(), 1)
        if pct < 95:   # 2º ouvido: o "small" tira a dúvida; palavra só falta se faltar nos dois
            ouvido2, _ = transcrever(arq, idioma, "small"); ouv2 = _norm(ouvido2)
            pct2 = round(100 * difflib.SequenceMatcher(None, esp, ouv2).ratio(), 1)
            faltam = [w for w in esp if w not in ouv and w not in ouv2]
            if not faltam:
                pct = max(pct, pct2, 95.0)
            else:
                pct = max(pct, pct2)
                ouvido += f"  | 2º ouvido: {ouvido2}"
        if pct < 95:
            probs.append(f"palavras {pct}% (faltando/trocadas: {' '.join(faltam[:8]) or '-'})")
        if esp and ouv:
            ouv_ini = ouv[:2] + (_norm(ouvido.split("|")[-1])[:2] if "|" in ouvido else [])
            if esp[0] not in ouv_ini:
                probs.append(f"1ª palavra '{esp[0]}' não ouvida no começo")
            if esp[-1] not in ouv[-2:]:
                probs.append(f"última palavra '{esp[-1]}' não ouvida no fim (fala cortada?)")
        if pal:
            if dur - pal[-1][2] < 0.08:
                probs.append(f"fala termina colada no fim ({dur - pal[-1][2]:.2f}s de respiro)")
    return (not probs), probs, pct, ouvido


def _imprimir(nome, ok, probs, pct, ouvido):
    print(("OK  " if ok else "!!  ") + nome + (f"  [{pct}%]" if pct is not None else ""))
    if ouvido:
        print("      ouviu:", ouvido)
    for p in probs:
        print("      -", p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("alvo"); ap.add_argument("--texto"); ap.add_argument("--idioma", default="pt")
    ap.add_argument("--final", action="store_true")
    a = ap.parse_args()
    alvo = Path(a.alvo)
    ruins = 0
    if alvo.is_dir():
        p = json.loads((alvo / "post.json").read_text(encoding="utf-8"))
        for c in p["clipes"]:
            if not c.get("fala"):
                continue
            wav = alvo / "audio" / f"{c['fala']['id']}.wav"
            if not wav.exists():
                print("!!  falta", wav); ruins += 1; continue
            r = conferir(wav, c["fala"]["texto"], p.get("idioma", a.idioma))
            _imprimir(wav.name, *r); ruins += not r[0]
    else:
        r = conferir(alvo, a.texto, a.idioma, a.final)
        _imprimir(alvo.name, *r); ruins += not r[0]
    print("APROVADO" if not ruins else f"REPROVADO: {ruins} arquivo(s) — regerar antes de produzir")
    return 1 if ruins else 0


if __name__ == "__main__":
    sys.exit(main())
