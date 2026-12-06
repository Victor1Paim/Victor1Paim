"""Estalos/"tic" no áudio (06/12/2026, pedido do usuário: "use o Whisper e verifique os áudios, estão com leves cortes, tipo tic").

Caso real: clipe comenta_aprender, fala c2 terminava com um estouro de ~60 ms (-9 dB) 0,26 s depois da última palavra, seguido de
corte seco para silêncio digital. As limpezas antigas (aparar_com_whisper / remover_blips) deixaram passar.

  limpar_pops(wav)            -> zera estouros isolados (som <= 100 ms entre >= 120 ms de silêncio < -50 dB) numa fala .wav
  checar(arquivo)             -> lista estouros isolados e cortes secos (>-25 dB para <-60 dB em 20 ms) num vídeo/áudio final
  python3 scripts/checar_estalos.py <arquivos...>          (só confere; sai com código 1 se achar algo)
  python3 scripts/checar_estalos.py --limpar <falas.wav...>
Roda sozinho: vozes.py (toda fala gerada) e montar_cta_produto.py anexar (vídeo final).
"""
import subprocess, sys, wave
import numpy as np

JAN = 0.02


def _ler(arq, sr=48000):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(arq), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                       capture_output=True)
    return np.frombuffer(r.stdout, np.float32), sr


def _db(x, sr):
    w = int(sr * JAN); n = len(x) // w
    return 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w).astype(float) ** 2).mean(1)) + 1e-9), w


def _pops(db, max_jan=5, sil_jan=6, lim=-50):
    sil = db < lim; n = len(db); achados = []; i = 0
    while i < n:
        if sil[i]:
            i += 1; continue
        j = i
        while j < n and not sil[j]:
            j += 1
        antes = i >= sil_jan and sil[i - sil_jan:i].all()
        depois = j >= n or sil[j:j + sil_jan].all()   # fim do arquivo conta como silêncio
        if j - i <= max_jan and antes and depois and db[i:j].max() > -35:
            achados.append((i, j))
        i = j
    return achados


def checar(arq):
    x, sr = _ler(arq); db, w = _db(x, sr)
    out = [f"{i * JAN:.2f}s estouro isolado ({db[i:j].max():.0f} dB)" for i, j in _pops(db)]
    out += [f"{t * JAN:.2f}s corte seco" for t in range(1, len(db)) if db[t - 1] > -25 and db[t] < -60]
    return out


def limpar_pops(arq):
    with wave.open(str(arq)) as f:
        sr, ch, sw = f.getframerate(), f.getnchannels(), f.getsampwidth(); x = np.frombuffer(f.readframes(f.getnframes()), np.int16)
    if ch != 1 or sw != 2:
        return 0
    y = x.astype(float) / 32768; db, w = _db(y, sr); ps = _pops(db)
    for i, j in ps:
        y[i * w:(j + 1) * w] = 0
    if ps:
        with wave.open(str(arq), "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((y * 32767).astype(np.int16).tobytes())
    return len(ps)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--limpar":
        for a in args[1:]:
            print(a, "estouros removidos:", limpar_pops(a))
        sys.exit(0)
    ruim = 0
    for a in args:
        r = checar(a); ruim += bool(r)
        print(("OK  " if not r else "!!  ") + a + ("" if not r else ": " + "; ".join(r)))
    sys.exit(1 if ruim else 0)
