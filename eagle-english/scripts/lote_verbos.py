#!/usr/bin/env python3
"""Produz VÁRIAS Aulas do "1 verbo por dia" em fila (baixo custo de tokens): arquivos do post, vozes (Gemini Achird), vídeo,
chamada do meio no ponto certo (antes de "Agora presta atenção"), CTA do produto e legenda.md.
Uso (em eagle-english/): GEMINI_KEY_FILES=... CHROMIUM_PATH=... python3 scripts/lote_verbos.py [aula ...]
Modelo: posts/2026-11-29_verbo-aula10-think. Frases conferidas contra posts antigos (grep) antes de entrar na lista.
"""
import json, os, re, subprocess, sys
from pathlib import Path

R = Path(__file__).resolve().parents[1]
MOD = R / "posts/2026-11-29_verbo-aula10-think"
NUM = {11: "onze", 12: "doze", 13: "treze", 14: "quatorze", 15: "quinze", 16: "dezesseis", 17: "dezessete", 18: "dezoito", 19: "dezenove", 20: "vinte"}
LEG = {  # linha do Primeira Classe por variante (CLAUDE.md)
    "pc_mae": "👩‍👦 Inglês de verdade pro seu filho, sem mensalidade cara: conheça o Eagle Primeira Classe, link na bio!",
    "pc_nao_so_prova": "📘 Inglês pra usar na vida, não só pra prova: conheça o Eagle Primeira Classe, link na bio!",
    "pc_ja_tentou": "💡 Já fez cursinho e não aprendeu? Conheça o Eagle Primeira Classe, o jeito fácil. Link na bio!",
    "pc_viagem": "✈️ Vai viajar? Eagle Primeira Classe: 10 aulas + 2.100 frases com pronúncia. Link na bio!"}
HASH = "#inglesparabrasileiros #inglesdodiaadia #verbosemingles #aprenderingles #inglesfacil"
# aula: data, verbo, significado (pt falado), SIGNIFICADO na caixa, pron verbo, passado, pron passado,
#       ex1 (en, pron, pt), ex2 (en, pron, pt), exp (en, pron, pt), variante CTA, fundo, dica do comentário (aula seguinte)
AULAS = {
    11: dict(data="2026-11-30", v="COME", sig="vir", SIG="VIR", pv="kâm", p="CAME", pp="kêim", cta="pc_viagem", fundo=13,
             e1=("Come with me.", "kâm uíth mi", "Vem comigo."), e2=("Can you come?", "kén iú kâm?", "Você pode vir?"),
             ep=("He came late.", "rí kêim lêit", "Ele chegou atrasado."), pt10="ele chegou atrasado",
             prox="Aula 12, o verbo WANT 🙋", dica="No dia a dia, \"I want to\" vira \"I wanna\" (ái uóna).", com="He came late"),
    12: dict(data="2026-12-01", v="WANT", sig="querer", SIG="QUERER", pv="uónt", p="WANTED", pp="uóntid", cta="pc_nao_so_prova", fundo=18,
             e1=("I want water.", "ái uónt uóter", "Eu quero água."), e2=("Do you want some?", "du iú uónt sâm?", "Quer um pouco?"),
             ep=("I wanted to help.", "ái uóntid tu rélp", "Eu queria ajudar."), pt10="eu queria ajudar",
             prox="Aula 13, o verbo GIVE 🎁", dica="\"Give me a minute\" é o jeito educado de pedir um tempinho.", com="I wanted to help"),
    13: dict(data="2026-12-02", v="GIVE", sig="dar", SIG="DAR", pv="guív", p="GAVE", pp="guêiv", cta="pc_ja_tentou", fundo=23,
             e1=("Give me a minute.", "guív mi a mínit", "Me dá um minuto."), e2=("Give it to me.", "guív it tu mi", "Me dá isso."),
             ep=("She gave me a gift.", "shi guêiv mi a guíft", "Ela me deu um presente."), pt10="ela me deu um presente",
             prox="Aula 14, o verbo TELL 💬", dica="\"Tell me\" quer dizer \"me conta\". Não existe \"say me\"!", com="She gave me a gift"),
    14: dict(data="2026-12-03", v="TELL", sig="contar, ou dizer", SIG="CONTAR / DIZER", pv="têl", p="TOLD", pp="tôuld", cta="pc_mae", fundo=28,
             e1=("Tell me!", "têl mi!", "Me conta!"), e2=("Tell him I'm here.", "têl rim áim rír", "Diz pra ele que eu tô aqui."),
             ep=("I told you!", "ái tôuld iú!", "Eu te falei!"), pt10="eu te falei",
             prox="Aula 15, o verbo FEEL 💙", dica="\"How do you feel?\" é \"Como você se sente?\".", com="I told you"),
    15: dict(data="2026-12-04", v="FEEL", sig="sentir", SIG="SENTIR", pv="fíl", p="FELT", pp="félt", cta="pc_viagem", fundo=33,
             e1=("I feel good.", "ái fíl gúd", "Eu me sinto bem."), e2=("How do you feel?", "ráu du iú fíl?", "Como você se sente?"),
             ep=("I felt sick.", "ái félt sík", "Eu passei mal."), pt10="eu passei mal",
             prox="Aula 16, o verbo LOOK 👀", dica="\"Look!\" é o jeito rápido de dizer \"Olha!\".", com="I felt sick"),
    16: dict(data="2026-12-05", v="LOOK", sig="olhar", SIG="OLHAR", pv="lúk", p="LOOKED", pp="lúkt", cta="pc_mae", fundo=38,
             e1=("Look at this!", "lúk ét dhís!", "Olha isso!"), e2=("You look tired.", "iú lúk táierd", "Você parece cansado."),
             ep=("I looked everywhere.", "ái lúkt évriuér", "Procurei em todo lugar."), pt10="procurei em todo lugar",
             prox="Aula 17, o verbo NEED 🙏", dica="\"I need help\" é \"Preciso de ajuda\".", com="I looked everywhere"),
    17: dict(data="2026-12-06", v="NEED", sig="precisar", SIG="PRECISAR", pv="níd", p="NEEDED", pp="nídid", cta="pc_ja_tentou", fundo=43,
             e1=("I need help.", "ái níd rélp", "Eu preciso de ajuda."), e2=("Do you need anything?", "du iú níd énithing?", "Precisa de alguma coisa?"),
             ep=("I needed a break.", "ái nídid a brêik", "Eu precisava de uma pausa."), pt10="eu precisava de uma pausa",
             prox="Aula 18, o verbo FIND 🔎", dica="\"No need!\" é o jeito curto de dizer \"Não precisa!\".", com="I needed a break"),
}


def sh(*a, **k):
    return subprocess.run(a, cwd=R, **k)


def montar(n, d):
    post = R / f"posts/{d['data']}_verbo-aula{n:02d}-{d['v'].lower()}"
    post.mkdir(parents=True, exist_ok=True)
    f = json.loads((MOD / "falas.json").read_text())
    pt = {"pt1": f"Um verbo por dia, cem dias seguidos. Aula {NUM[n]}.", "pt3": f"Que quer dizer {d['sig']}. Repita comigo:",
          "pt5": d["e1"][2], "pt7": d["e2"][2], "pt10": f"Por exemplo: {d['pt10']}!"}
    en = {"en1": d["v"].capitalize() + ".", "en2": d["e1"][0], "en3": d["e2"][0], "en4": d["p"].capitalize() + ".", "en5": d["ep"][0]}
    for x in f["falas"]:
        if x["id"] in pt: x["texto"] = pt[x["id"]]
        if x["id"] in en: x["texto"] = en[x["id"]]
        if x["id"] == "falas_en": x["texto"] = "\n\n".join(en[k] + "...." for k in ["en1", "en2", "en3", "en4"]) + "\n\n" + en["en5"]
    (post / "falas.json").write_text(json.dumps(f, ensure_ascii=False, indent=1))
    s = (MOD / "verbo.json").read_text()
    for a, b in [("PASSADO DE THINK", f"PASSADO DE {d['v']}"),
                 ("ái dônt thínk sôu", d["e1"][1]), ("thínk abáut it", d["e2"][1]), ("ái thót sôu!", d["ep"][1]),
                 ("I don't think so.", d["e1"][0]), ("Think about it.", d["e2"][0]), ("I thought so!", d["ep"][0]),
                 ("Acho que não", d["e1"][2].rstrip(".")), ("Pensa nisso", d["e2"][2].rstrip(".")), ("Foi o que eu pensei!", d["ep"][2]),
                 ("PENSAR / ACHAR", d["SIG"]), ("THINK", d["v"]), ("THOUGHT", d["p"]), ("thínk", d["pv"]), ("thót", d["pp"])]:
        s = s.replace(a, b)
    v = json.loads(s); v["aula"] = n; v["fundo_inicio"] = d["fundo"]
    (post / "verbo.json").write_text(json.dumps(v, ensure_ascii=False, indent=1))
    return post


def vozes(post):
    env = dict(os.environ)
    sh("python3", "scripts/vozes.py", "gerar", str(post), "--so", *[f"pt{i}" for i in range(1, 12)], env=env)
    for e in ["en1", "en2", "en3", "en4", "en5"]:
        sh("python3", "scripts/vozes.py", "gerar", str(post), "--so", e, env=env)


def ponto_meio(post, modelo):
    r = modelo.transcribe(str(post / "video/final.mp4"), fp16=False, language="pt")
    for s in r["segments"]:
        if "presta" in s["text"].lower():
            return max(10.0, s["start"] - 0.4)
    return None


def legenda(post, n, d):
    from cta_comentario import escolher   # 03/12: pedido de comentário varia (APRENDER, QUERO, TESTE…)
    prox = d["prox"]
    hora = "09h" if int(d["data"][-2:]) % 2 else "19h"   # teste 04/12: dia ímpar 9h, par 19h
    (post / "legenda.md").write_text(f"""# "1 verbo por dia · 100 dias" — AULA {n}: {d['v']} · {d['data']} ({hora}) · CTA: {d['cta']}

## Legenda
```
Aula {n} de 100: o verbo {d['v']} 🇺🇸

{escolher(d['data'], hora)[0]}
Segue pra não perder a próxima aula 👇

{LEG[d['cta']]}

{HASH}
```

## Comentário fixado
```
Amanhã: {prox} Dica: {d['dica']} Comenta "{d['com']}" se você já sabia 👇
```
""")


if __name__ == "__main__":
    import whisper
    modelo = whisper.load_model("small")
    for n in ([int(a) for a in sys.argv[1:]] or sorted(AULAS)):
        d = AULAS[n]; print(f"=== AULA {n} {d['v']}", flush=True)
        post = montar(n, d); vozes(post)
        sh("python3", "scripts/montar_verbo.py", str(post))
        t = None   # 29/11: regra do usuário — só o CTA final, sem chamada do meio
        sh("python3", "scripts/montar_cta_produto.py", "anexar", str(post), d["cta"])
        legenda(post, n, d)
        print(f"=== FIM AULA {n} (meio em {t})", flush=True)
    print("LOTE_FIM", flush=True)
