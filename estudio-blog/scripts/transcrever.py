#!/usr/bin/env python3
"""Transcreve os vídeos brutos de um projeto com faster-whisper (local, sem API).

Uso: python3 scripts/transcrever.py <projeto> [--modelo medium] [--lingua pt] [--refazer]

Para cada vídeo em projetos/<projeto>/ gera:
  <video>.palavras.json  — [{"w","a","b"}] palavra a palavra (usado pela legenda)
  <video>.txt            — frases com tempo (para escolher os cortes)
"""
import argparse, json, pathlib, subprocess, sys
import numpy as np

RAIZ = pathlib.Path(__file__).resolve().parent.parent / "projetos"
EXT = {".mp4", ".mov", ".m4v", ".webm"}


def pcm(arq: pathlib.Path) -> np.ndarray:
    # decodifica com ffmpeg (o PyAV do faster-whisper falha em alguns ambientes)
    bruto = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arq), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.int16).astype(np.float32) / 32768.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("projeto")
    ap.add_argument("--modelo", default="medium")
    ap.add_argument("--lingua", default="pt")
    ap.add_argument("--refazer", action="store_true")
    a = ap.parse_args()
    pasta = RAIZ / a.projeto
    videos = sorted(p for p in pasta.iterdir() if p.suffix.lower() in EXT)
    if not videos:
        sys.exit(f"nenhum vídeo em {pasta}")
    from faster_whisper import WhisperModel
    modelo = WhisperModel(a.modelo, device="cpu", compute_type="int8")
    for v in videos:
        saida = v.with_suffix(".palavras.json")
        if saida.exists() and not a.refazer:
            print(f"· {v.name}: já transcrito")
            continue
        segs, _ = modelo.transcribe(pcm(v), language=a.lingua, word_timestamps=True, vad_filter=True, beam_size=5)
        palavras, linhas = [], []
        for s in segs:
            linhas.append(f"[{s.start:6.2f} – {s.end:6.2f}] {s.text.strip()}")
            for w in s.words or []:
                palavras.append({"w": w.word.strip(), "a": round(w.start, 2), "b": round(w.end, 2)})
        saida.write_text(json.dumps(palavras, ensure_ascii=False))
        v.with_suffix(".txt").write_text("\n".join(linhas) + "\n")
        print(f"✓ {v.name}: {len(palavras)} palavras")


if __name__ == "__main__":
    main()
