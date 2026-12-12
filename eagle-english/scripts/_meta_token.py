"""Token da Meta (nunca no git).
Ordem: META_TOKEN_FILE → meta.token em qualquer scratchpad de /tmp/claude-0 (o caminho muda a cada container).
Sem arquivo: ler() devolve "" e os scripts não mandam access_token; o proxy da nuvem injeta o token salvo
como Network secret do ambiente (host graph.facebook.com, header Authorization: Bearer)."""
import glob, os

def padrao():
    env = os.environ.get("META_TOKEN_FILE")
    if env:
        return env
    achados = sorted(glob.glob("/tmp/claude-0/**/scratchpad/meta.token", recursive=True), key=os.path.getmtime, reverse=True)
    if achados:
        return achados[0]
    pastas = sorted(glob.glob("/tmp/claude-0/**/scratchpad", recursive=True))
    base = pastas[0] if pastas else os.path.expanduser("~/.eagle_meta")
    os.makedirs(base, exist_ok=True)
    return os.path.join(base, "meta.token")   # pode não existir: o estado (respondidos) fica nesta pasta

def ler():
    p = padrao()
    return open(p).read().strip() if os.path.exists(p) else ""
