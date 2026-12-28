#!/usr/bin/env bash
# Cria um projeto novo: scripts/novo.sh <nome> [vídeos...]
set -euo pipefail
cd "$(dirname "$0")/.."
nome="$1"; shift
[[ "$nome" =~ ^[a-z0-9-]+$ ]] || { echo "nome só com minúsculas, números e hífen"; exit 1; }
mkdir -p "projetos/$nome"
i=1; for v in "$@"; do cp "$v" "projetos/$nome/v$i.${v##*.}"; i=$((i+1)); done
echo "✓ projetos/$nome — agora: python3 scripts/transcrever.py $nome && python3 scripts/rascunho.py $nome"
