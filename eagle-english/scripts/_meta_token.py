"""Caminho padrão do token da Meta (fora do git). Usa META_TOKEN_FILE se existir; senão procura
meta.token em qualquer scratchpad de /tmp/claude-0 (o caminho muda a cada container)."""
import glob, os

def padrao():
    env = os.environ.get("META_TOKEN_FILE")
    if env:
        return env
    achados = sorted(glob.glob("/tmp/claude-0/**/scratchpad/meta.token", recursive=True), key=os.path.getmtime, reverse=True)
    return achados[0] if achados else "/tmp/claude-0/scratchpad/meta.token"
