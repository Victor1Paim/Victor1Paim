#!/usr/bin/env bash
# Prepara uma sessão nova: submódulo do OpenMontage, dependências do Remotion e do OpenMontage, yt-dlp.
# Idempotente. Pode virar um hook SessionStart em .claude/settings.json.
set -u
raiz="$(cd "$(dirname "$0")/.." && pwd)"
cd "$raiz"

git submodule update --init --depth 1 ferramentas/OpenMontage >/dev/null 2>&1 || echo "aviso: não consegui baixar o OpenMontage"

if [ -f halftone/package.json ] && [ ! -d halftone/node_modules ]; then
  (cd halftone && npm ci --no-audit --no-fund >/dev/null 2>&1) || echo "aviso: npm ci falhou em halftone/"
fi

if [ -f ferramentas/OpenMontage/requirements.txt ] && ! python3 -c "import pydantic, yaml, dotenv, openai" >/dev/null 2>&1; then
  pip install -q -r ferramentas/OpenMontage/requirements.txt >/dev/null 2>&1 || echo "aviso: pip install do OpenMontage falhou"
fi
if ! command -v yt-dlp >/dev/null 2>&1; then
  pip install -q -U yt-dlp >/dev/null 2>&1 || echo "aviso: pip install do yt-dlp falhou"
fi
# Engenharia Absurda: Remotion + three.js, voz (faster-whisper), análise; Blender (bpy) só quando for modelar
if [ -f engenharia-absurda/video/package.json ] && [ ! -d engenharia-absurda/video/node_modules ]; then
  (cd engenharia-absurda/video && npm ci --no-audit --no-fund >/dev/null 2>&1) || echo "aviso: npm ci falhou em engenharia-absurda/video/"
fi
if ! python3 -c "import faster_whisper, numpy" >/dev/null 2>&1; then
  pip install -q faster-whisper numpy scikit-learn >/dev/null 2>&1 || echo "aviso: pip install faster-whisper falhou"
fi
command -v ffmpeg >/dev/null 2>&1 || echo "aviso: falta ffmpeg (apt-get install -y ffmpeg)"
# Blender headless (opcional, ~400 MB): python3 -m venv .blender-venv && .blender-venv/bin/pip install bpy==5.3.0
exit 0
