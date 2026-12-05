#!/usr/bin/env python3
"""Formato "LISTA 12" (ref. do usuário 19/11, padrão novo SEM mascote): fundo do mar em vídeo, selo do perfil, palavra falada
da vez em verde gigante (legenda palavra por palavra), lista 1)…12) que se completa e cronômetro vertical na contagem.

Sequência por item: "Como se diz X?" → cronômetro (contagem) → resposta em inglês entra na lista (falada uma vez).
Re-ganchos falados depois de alguns itens (curtir / seguir / comentar com emoji) e CTA no fim.

Uso: python3 scripts/montar_lista12.py posts/<post>

posts/<post>/lista.json:
{ "selo": "@eagle.english.br", "fundo_video": "maldivas", "fundo_inicio": 25, "contagem": 2.5,
  "capa": "Como se diz…\\nem inglês? 🤔",
  "itens": [{"en": "Sit down", "q": "q1", "r": "r1"}, …],          # q/r = ids em falas.json (áudio em audio/<id>.wav)
  "reganchos": {"3": "rg1", "6": "rg2", "11": "rg3"},             # fala tocada DEPOIS do item N
  "cta": "cta",
  "repetir": 2,          # (04/12) resposta em inglês falada N vezes, para fixar
  "traducao": true,      # (04/12) tradução ("pt" do item) ao lado da resposta na lista
  "personagem": true,    # (04/12, pedido do usuário) personagem próprio (jeans) no canto narrando: boca pelo volume da voz
  "decrescente": false,  # (05/12) TOP 5: numera 5) 4) 3)… (contagem regressiva)
  "max_dur": 80 }        # (05/12) limite da auditoria (Aula 55, Lista 80, VIAGEM 60, TOP 5 55): avisa se passar
Cada item pode ter "pron" (pronúncia escrita simples) → aparece embaixo da linha (05/12: nosso diferencial no nicho).
"""
import json, math, os, re, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_quiz import SR, FPS, sh, dur, sfx  # noqa: E402
from montar_padrao import trilha_fundo, clipes_fundo  # noqa: E402

PROJ = Path(__file__).resolve().parents[1]


def palavras(modelo, arq, texto, lingua):
    """Tempo de cada palavra (Whisper); se a contagem bater com o texto do roteiro, usa a grafia do roteiro."""
    r = modelo.transcribe(str(arq), language=lingua, word_timestamps=True)
    ws = []
    for w in (w for s in r["segments"] for w in s.get("words", [])):
        if ws and w["word"].strip().startswith("-"):      # "sente" + "-se" → uma palavra só
            ws[-1] = {**ws[-1], "end": w["end"]}
        else:
            ws.append(dict(w))
    tx = [w for w in re.findall(r"[\wÀ-ÿ'’-]+", texto) if w.strip("-")]
    if len(ws) == len(tx):
        return [(t, w["start"], w["end"]) for t, w in zip(tx, ws)]
    print(f"  aviso: {arq.name}: whisper {len(ws)} palavras x roteiro {len(tx)} — distribuindo pelo tempo")
    d = dur(arq); n = max(1, len(tx))
    return [(t, d * i / n, d * (i + 1) / n) for i, t in enumerate(tx)]


def camada_personagem(v, sons, total, timers, resp, tique):
    """Personagem no canto (templates/personagem_canto.html, 300x580) a 15 qps: boca pelo volume da voz, gestos suaves enquanto
    fala, pensando no cronômetro, joinha depois da resposta; aponta para a lista só na 1ª fala e na última resposta."""
    from montar_abc import envelope
    qps = 15
    env = envelope([(a, t, vol, a != tique) for a, t, vol in sons], total, 1 / qps)
    nq = int(total * qps)
    def base(x, k):
        falando = env[max(0, k - 2):k + 2].max() > 0.02
        if any(a <= x < b for a, b in timers):
            return "pensando"
        if falando and (x < timers[0][0] or resp[-1][0] <= x < resp[-1][1]):
            return "aponta"
        if any(b <= x < b + 0.9 for _, b in resp):
            return "feliz"
        if falando:
            return ["fala1", "fala3", "fala2", "fala4"][int(x / 0.9) % 4]
        return "neutro"
    poses = [base(k / qps, k) for k in range(nq)]
    estados, ant, atual, ini = [], "neutro", None, 0
    for k, p in enumerate(poses):
        if p != atual:
            ant = atual or "neutro"; atual = p; ini = k
        kk = min(1.0, (k - ini) / (0.4 * qps)); kk = round(kk * kk * (3 - 2 * kk), 2)
        e = env[k]; boca = 0 if e < 0.03 else (1 if (e > 0.09 and k % 4 < 2) else 2 if k % 4 < 3 else 1)
        x = k / qps
        estados.append({"pose": p, "pose_ant": ant if kk < 1 else p, "k": kk, "boca": boca,
                        "piscar": (x % 3.3) < 0.14 and p != "feliz", "balanco": round(1.3 * math.sin(x * 1.7) * 4) / 4,
                        "aponta": 0.15})
    q = v / "quadros_p"; q.mkdir(parents=True, exist_ok=True)
    for x in q.glob("*.png"):
        x.unlink()
    unicos, seq = {}, []
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        cam = os.environ.get("CHROMIUM_PATH")
        nav = pw.chromium.launch(executable_path=cam) if cam else pw.chromium.launch()
        pg = nav.new_page(viewport={"width": 300, "height": 580})
        pg.goto((PROJ / "templates" / "personagem_canto.html").as_uri()); pg.wait_for_function("window.pronto === true")
        for st in estados:
            key = json.dumps(st, sort_keys=True)
            if key not in unicos:
                unicos[key] = q / f"p{len(unicos):05d}.png"
                pg.evaluate("s => window.render(s)", st)
                pg.screenshot(path=str(unicos[key]), omit_background=True)
            seq.append(unicos[key])
        nav.close()
    print(f"  personagem: {nq} quadros, {len(unicos)} únicos")
    lst = v / "_pers.txt"
    with open(lst, "w") as f:
        for arq in seq:
            f.write(f"file '{arq}'\nduration {1 / qps:.5f}\n")
        f.write(f"file '{seq[-1]}'\n")
    out = v / "_pers.mov"
    sh("-f", "concat", "-safe", "0", "-i", str(lst), "-vf", f"fps={FPS},format=argb", "-c:v", "qtrle", str(out))
    lst.unlink()
    for x in q.glob("*.png"):
        x.unlink()
    return out


def main(pasta):
    post = (PROJ / pasta).resolve() if not Path(pasta).is_absolute() else Path(pasta)
    cfg = json.loads((post / "lista.json").read_text())
    falas = {f["id"]: f for f in json.loads((post / "falas.json").read_text())["falas"]}
    aud = lambda i: post / "audio" / f"{i}.wav"
    import whisper
    modelo = whisper.load_model("turbo")
    fx = sfx()
    itens = cfg["itens"]; n = len(itens); cont = cfg.get("contagem", 2.5)
    sons, falas_t, timers, revela, trechos = [], [], [], [], []

    cache = {}
    def falar(fid, t, texto=None):
        a = aud(fid); d = dur(a)
        f = falas[fid]
        sons.append((a, t, 1.0))
        if fid not in cache:
            cache[fid] = palavras(modelo, a, texto or f["texto"], f["lingua"])
        for w, s, e in cache[fid]:
            falas_t.append((t + s, t + e, w))
        return d
    rep = int(cfg.get("repetir", 2)); resp = []   # resp: (início, fim) de cada resposta (todas as repetições)

    t = 0.15
    for i, it in enumerate(itens):
        t0 = t
        t += falar(it["q"], t) + 0.15
        timers.append((t, t + cont))
        for k in range(int(round(cont))):
            sons.append((fx["tique"], t + k * cont / round(cont), 0.45))
        t += cont
        revela.append(t)
        r0 = t
        for j in range(rep):
            t += falar(it["r"], t, it["en"])
            if j < rep - 1:
                t += 0.6
        resp.append((r0, t))
        t += cfg.get("respiro", 0.55)
        trechos.append((t0, t))
        rg = cfg.get("reganchos", {}).get(str(i + 1))
        if rg:
            t0 = t; t += falar(rg, t) + 0.35; trechos.append((t0, t))
    if cfg.get("cta"):
        t0 = t; t += falar(cfg["cta"], t) + 0.6; trechos.append((t0, t))
    total = t
    print(f"  duração: {total:.1f} s")
    lim = cfg.get("max_dur", 80)
    if total > lim:
        print(f"  AVISO: {total:.1f} s passa do limite de {lim} s (skill, seção 3A). Encurte falas, contagem ou itens.")

    # ESTADOS (o que está na tela em cada instante): palavra da vez, itens revelados, cronômetro
    falas_t.sort()
    def palavra_em(x):
        for k, (s, e, w) in enumerate(falas_t):
            prox = falas_t[k + 1][0] if k + 1 < len(falas_t) else e + 0.3
            fim = prox if prox - e < 0.35 else e + 0.2
            if s <= x < fim:
                return w
        return ""
    def estado(x):
        nrev = sum(1 for r in revela if r <= x + 1e-6)
        tim = None
        for a, b in timers:
            if a <= x < b:
                tim = round((x - a) / (b - a) * 20) / 20
        novo = nrev - 1 if nrev and x - revela[nrev - 1] < 1.2 else -1
        if nrev and x < resp[nrev - 1][1] + 0.3:
            novo = nrev - 1
        e = {"selo": cfg.get("selo", "@eagle.english.br"), "palavra": palavra_em(x),
             "itens": [itens[k]["en"] if k < nrev else "" for k in range(n)], "novo": novo, "timer": tim}
        if cfg.get("traducao", True):
            e["trad"] = [it.get("pt", "") for it in itens]
        if any(it.get("pron") for it in itens):
            e["pron"] = [it.get("pron", "") for it in itens]
        if cfg.get("decrescente"):
            e["decrescente"] = True
        return e
    passo = 1 / 15
    segs = []
    for k in range(int(total / passo) + 1):
        e = estado(k * passo); key = json.dumps(e, ensure_ascii=False, sort_keys=True)
        if segs and segs[-1][0] == key:
            segs[-1][2] += passo
        else:
            segs.append([key, e, passo])
    unicos = {}
    for key, e, _ in segs:
        unicos.setdefault(key, f"e{len(unicos):04d}")
    print(f"  {len(segs)} trechos, {len(unicos)} quadros únicos")

    v = post / "video"; q = v / "quadros"; q.mkdir(parents=True, exist_ok=True)
    for x in q.glob("e*.png"):
        x.unlink()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        cam = os.environ.get("CHROMIUM_PATH")
        nav = pw.chromium.launch(executable_path=cam) if cam else pw.chromium.launch()
        for key, nome in unicos.items():
            pg = nav.new_page(viewport={"width": 1080, "height": 1920})
            pg.add_init_script(f"window.DADOS = {key};")
            pg.goto((PROJ / "templates" / "lista12.html").as_uri())
            pg.wait_for_selector("body[data-pronto='1']")
            pg.screenshot(path=str(q / f"{nome}.png"), omit_background=True); pg.close()
        # capa: quadro do 1º clipe + título, lista vazia
        cap = v / "_capa_fundo.jpg"
        sh("-ss", "3", "-i", str(clipes_fundo(cfg)[0]), "-frames:v", "1", "-vf", "scale=1080:1920", str(cap))
        dc = {"selo": cfg.get("selo", "@eagle.english.br"), "titulo": cfg.get("capa", "Como se diz…\nem inglês?"),
              "itens": [""] * n, "novo": -1, "timer": None, "fundo": cap.as_uri(), "sub": cfg.get("capa_sub", "")}
        if cfg.get("traducao", True):
            dc["trad"] = [""] * n
        if cfg.get("decrescente"):
            dc["decrescente"] = True
        pg2 = nav.new_page(viewport={"width": 1080, "height": 1920})
        pg2.add_init_script(f"window.DADOS = {json.dumps(dc, ensure_ascii=False)};")
        pg2.goto((PROJ / "templates" / "lista12.html").as_uri()); pg2.wait_for_selector("body[data-pronto='1']")
        pg2.screenshot(path=str(v / "capa.png")); cap.unlink()
        nav.close()

    lista = v / "cenas.txt"
    with open(lista, "w") as f:
        for key, _, d in segs:
            f.write(f"file '{q / (unicos[key] + '.png')}'\nduration {d:.4f}\n")
        f.write(f"file '{q / (unicos[segs[-1][0]] + '.png')}'\n")
    ov = v / "_camada.mov"
    sh("-f", "concat", "-safe", "0", "-i", str(lista), "-vf", f"fps={FPS},format=argb", "-c:v", "qtrle", str(ov))
    for _x in q.glob("*.png"):   # libera disco: os quadros já viraram a camada .mov
        _x.unlink()
    bg = trilha_fundo(post, cfg, trechos, total)
    pers = camada_personagem(v, sons, total, timers, resp, fx["tique"]) if cfg.get("personagem", True) else None

    # ÁUDIO: falas + tiques, loudness -14 LUFS em duas passadas
    ent, fil = [], []
    for k, (arq, ini, vol) in enumerate(sons):
        ent += ["-i", str(arq)]; ms = int(round(ini * 1000))
        fil.append(f"[{k}:a]aresample={SR},aformat=channel_layouts=mono,volume={vol},adelay={ms}|{ms}[s{k}]")
    fil.append("".join(f"[s{k}]" for k in range(len(sons))) +
               f"amix=inputs={len(sons)}:normalize=0,apad=whole_dur={total:.3f},atrim=0:{total:.3f}[a]")
    bruto, audio = v / "_bruto.wav", v / "_audio.wav"
    sh(*ent, "-filter_complex", ";".join(fil), "-map", "[a]", "-ar", str(SR), str(bruto))
    alvo = "I=-14:TP=-1.5:LRA=11"
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(bruto), "-af", f"loudnorm={alvo}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    sh("-i", str(bruto), "-af", f"loudnorm={alvo}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
       f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
       "alimiter=limit=0.84:level=false", "-ar", "48000", "-ac", "2", str(audio))

    final = v / "final.mp4"
    ent_p = ["-i", str(pers)] if pers else []
    fc = "[0:v]eq=brightness=-0.07:saturation=1.08[b];[b][1:v]overlay=0:0:shortest=1" + (
        "[c];[c][3:v]overlay=650:1225:eof_action=pass" if pers else "") + ",format=yuv420p[v]"
    sh("-i", str(bg), "-i", str(ov), "-i", str(audio), *ent_p, "-filter_complex", fc,
       "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
       "-t", f"{total:.3f}", "-movflags", "+faststart", str(final))
    for x in (bruto, audio, ov, bg, lista, *( [pers] if pers else [] )):
        x.unlink(missing_ok=True)
    sh("-i", str(final), "-vf", f"fps=1/{max(1, total / 24):.3f},scale=270:480,tile=6x4", "-frames:v", "1", str(v / "contato.jpg"))
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(final), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(r[r.rindex("I:"):].split()[1])
    if abs(lufs + 14) > 0.5:   # o limitador puxa a fala curta para baixo: corrige o ganho e limita de novo
        tmp = final.with_name("_ganho.mp4")
        sh("-i", str(final), "-c:v", "copy", "-af", f"volume={-14 - lufs:.2f}dB,alimiter=limit=0.89:level=false",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp))
        tmp.replace(final)
        r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(final), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    print(f"ok -> {final}  ({total:.1f} s, {r[r.rindex('I:'):].split()[1]} LUFS)")


if __name__ == "__main__":
    main(sys.argv[1])
