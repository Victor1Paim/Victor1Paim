"""Caminhos e chaves comuns do projeto Médico Explicando (Don Chema)."""
import os, sys
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
RAIZ = PROJ.parent
sys.path.insert(0, str(RAIZ / "scripts"))
from custos import registrar  # noqa: E402,F401


def carregar_env():
    """Chaves: na nuvem o proxy injeta (OPENAI/ELEVENLABS/GEMINI = proxy-injected); no notebook, medico-explicando/.env."""
    env = PROJ / ".env"
    if env.exists():
        for l in env.read_text().splitlines():
            if "=" in l and not l.lstrip().startswith("#"):
                k, v = l.split("=", 1)
                if v.strip():
                    os.environ.setdefault(k.strip(), v.strip())


def chave(nome):
    return os.environ.get(nome, "proxy-injected")


def duracao(arq):
    import subprocess
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(arq)]).strip())
