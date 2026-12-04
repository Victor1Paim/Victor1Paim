"""Biblioteca de efeitos sonoros do canal (reaproveitar sem gastar crédito da ElevenLabs).
Junta os efeitos de public/<video>/sfx em public/sfx/<categoria>/<nome>.mp3 (sem duplicar arquivos iguais), com
catálogo (public/sfx/catalogo.json + CATALOGO.md): categoria, descrição (o pedido feito à ElevenLabs), duração,
loudness, onde o som começa/bate o pico, se faz loop e em que vídeo nasceu.
Uso: python3 scripts/biblioteca-sfx.py   (rodar depois de cada produção; é idempotente)"""
import json, glob, os, re, shutil, hashlib, subprocess
import numpy as np
BASE = "public"; LIB = f"{BASE}/sfx"
CAT = {  # nome → categoria
  "ambiente": ["mar", "multidao-murmurio", "museu", "escritorio", "rua1930", "sala90", "espaco", "relogio", "carro"],
  "pessoas": ["corrida", "parada", "multidao-vivas", "multidao-espanto", "passos-tabua", "assobio", "apito"],
  "agua-vento-fogo": ["vento1", "vento2", "velas", "agua-entra", "agua-loop", "afunda", "escorre", "lancamento", "tchibum", "canoa", "copo", "atrito", "entrada"],
  "maquinas-estruturas": ["rangido-balanco", "portinholas", "salva", "guindaste", "macaco", "predio-anda", "propulsor", "mesa-arrasta", "telefone-toca", "sinal", "reta", "alerta", "sino", "fanfarra"],
  "transicoes": ["whoosh-sobe", "whoosh-digital", "impacto", "giro-rapido", "fantasma"],
  "graficos-ui": ["pop", "carimbo", "ouro", "traco", "linha", "ideia", "acerto", "errado", "linha-cai", "suspense", "cta-curte", "cta-segue", "cta-manda"],
}
cat_of = {n: c for c, ns in CAT.items() for n in ns}
def medir(f):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    e = 20 * np.log10(np.sqrt(np.mean(a[: len(a) // 160 * 160].reshape(-1, 160) ** 2, axis=1)) + 1e-9)
    r = subprocess.run(["ffmpeg", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    L = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    return {"dur": round(len(a) / 16000, 2), "onset": round(float(np.argmax(e > e.max() - 25)) * 0.01, 2), "pico": round(float(e.argmax()) * 0.01, 2), "lufs": float(L[-1]) if L else None}
cat = json.load(open(f"{LIB}/catalogo.json")) if os.path.exists(f"{LIB}/catalogo.json") else {}
pedidos = {}
for lj in glob.glob(f"{BASE}/*/sfx/lista*.json") + glob.glob(f"{LIB}/_desejos/lista*.json"):
    for it in json.load(open(lj)):
        pedidos[it["nome"]] = {"texto": it["texto"], "loop": bool(it.get("loop")), "video": "biblioteca (lista de desejos)" if "_desejos" in lj else lj.split("/")[1], "cat": it.get("cat")}
hashes = {v["md5"]: k for k, v in cat.items()}
novos = 0
for f in sorted(glob.glob(f"{BASE}/*/sfx/*.mp3")) + sorted(glob.glob(f"{LIB}/_desejos/*.mp3")):
    nome, video = os.path.basename(f)[:-4], ("desejos" if "_desejos" in f else f.split("/")[1])
    md5 = hashlib.md5(open(f, "rb").read()).hexdigest()
    if md5 in hashes:
        if "_desejos" in f: os.remove(f)  # já está na categoria
        continue  # mesmo arquivo já catalogado (cópias entre vídeos)
    chave = nome if nome not in cat else f"{nome}-{video}"
    c = pedidos.get(nome, {}).get("cat") or cat_of.get(nome, "outros"); os.makedirs(f"{LIB}/{c}", exist_ok=True)
    dst = f"{LIB}/{c}/{chave}.mp3"; shutil.copy2(f, dst)
    p = pedidos.get(nome, {"texto": "sintetizado (ffmpeg)" if nome == "reta" else "", "loop": False, "video": video})
    cat[chave] = {"arquivo": dst[len(BASE) + 1:], "categoria": c, "descricao": p["texto"], "loop": p["loop"], "origem": p.get("video", video), "md5": md5, **medir(dst)}
    hashes[md5] = chave; novos += 1
    if "_desejos" in f: os.remove(f)  # a lista de desejos só guarda o pedido; o som fica na categoria
json.dump(dict(sorted(cat.items())), open(f"{LIB}/catalogo.json", "w"), ensure_ascii=False, indent=1)
linhas = ["# Biblioteca de efeitos sonoros", "", "Gerada por `scripts/biblioteca-sfx.py`. Para usar num vídeo novo: no `cues.json`, ponha `\"dir\": \"public/sfx\"` e",
          "`\"s\": \"<categoria>/<nome>\"` (ex.: `transicoes/whoosh-sobe`). Pico = onde o som bate mais forte (alinhe ao quadro do evento).", ""]
for c in list(CAT) + ["trilhas", "plateia", "aviacao", "guerra", "espaco", "materiais", "obras", "outros"]:
    itens = [(k, v) for k, v in cat.items() if v["categoria"] == c]
    if not itens: continue
    linhas += [f"## {c} ({len(itens)})", "", "| nome | dur | pico | loop | origem | descrição |", "|---|---|---|---|---|---|"]
    linhas += [f"| `{k}` | {v['dur']} s | {v['pico']} s | {'sim' if v['loop'] else ''} | {v['origem']} | {v['descricao'][:110]} |" for k, v in sorted(itens)]
    linhas.append("")
open(f"{LIB}/CATALOGO.md", "w").write("\n".join(linhas))
print(f"{novos} novos · {len(cat)} na biblioteca")
