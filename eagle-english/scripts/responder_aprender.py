#!/usr/bin/env python3
"""Responde quem comenta "APRENDER" (pedido do usuário 03/12): 1) direct (resposta privada ao comentário) com o link do teste;
2) resposta pública no comentário avisando que mandou no direct. Rodar várias vezes por dia (avisos 8h50/11h50/17h50).
Uso (em eagle-english/): python3 scripts/responder_aprender.py [--dias 7] [--teste]   (--teste só lista, não envia)
Token: <scratchpad>/meta.token (env META_TOKEN_FILE). Estado (quem já foi respondido) fica FORA do git (tem nome de usuário).
"""
import json, os, random, re, sys, time, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

IG = "17841427307076698"
API = "https://graph.facebook.com/v21.0"
TOKEN = open(os.environ.get("META_TOKEN_FILE", "/tmp/claude-0/-home-user-Victor1Paim/47b42f0e-b7c1-5615-b6eb-ba2706ed2548/scratchpad/meta.token")).read().strip()
ESTADO = os.environ.get("APRENDER_ESTADO", os.path.join(os.path.dirname(os.environ.get("META_TOKEN_FILE", "/tmp/claude-0/-home-user-Victor1Paim/47b42f0e-b7c1-5615-b6eb-ba2706ed2548/scratchpad/meta.token")), "aprender_respondidos.json"))
LINK = "https://eagle-viagem.vercel.app/?utm_source=instagram&utm_medium=dm&utm_campaign=aprender"
PUBLICAS = [
    "Te mandei no direct a solução pra destravar seu inglês 📩🦅",
    "Acabei de te enviar no direct o caminho pra destravar o inglês! Corre lá 📩",
    "Mandei no seu direct! 📩 Lá tem o jeito mais fácil pra destravar seu inglês 🇺🇸",
    "Bora destravar esse inglês! 💪 Te enviei tudo no direct 📩",
    "Enviado! 📩 Dá uma olhada no direct, tem a solução pra você destravar 🦅",
]
VELHOS = [
    "Oi! 🦅 O teste de 1 minuto pra descobrir onde você trava no inglês tá no link da bio 👆",
    "Bora destravar! 💪 O link do teste rápido tá na nossa bio 👆🦅",
    "Tá no link da bio! 👆 Faz o teste de 1 minuto e descobre onde você trava 🇺🇸",
]
DIRECT = ("Oi! 🦅 Que bom que você quer aprender! Faz esse teste rápido de 1 minuto e descobre onde você trava no inglês "
          "e o jeito mais fácil pra destravar, sem decoreba e sem mensalidade 👇\n" + LINK)


def api(metodo, caminho, **params):
    params["access_token"] = TOKEN
    url = f"{API}/{caminho}"
    if metodo == "GET":
        req = urllib.request.Request(url + "?" + urllib.parse.urlencode(params))
    else:
        req = urllib.request.Request(url, data=urllib.parse.urlencode(params).encode(), method="POST")
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        return {"error": json.loads(e.read() or b"{}").get("error", {"message": str(e)})}


CFG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "respostas_instagram.json")))


def classificar(txt):
    """Devolve a chave (dict do respostas_instagram.json) que o comentário pede, ou None."""
    t = unicodedata.normalize("NFKD", (txt or "").lower()).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-z]", "", t)
    if not t:
        return None
    for k in CFG["chaves"]:
        if len(t) > k.get("max_letras", 20):
            continue
        exatas = set(k.get("palavra_exata", []))
        if t in exatas or any(p in t for p in k["palavras"] if p not in exatas):
            return k
    import difflib
    if len(t) <= 20 and difflib.SequenceMatcher(None, t, "aprender").ratio() >= 0.75:
        return CFG["chaves"][-1]
    return None


def montar_direct(k):
    return k["direct"].replace("{link}", CFG["links"][k["link"]].replace("{campanha}", k["nome"]))


def eh_aprender(txt):
    t = unicodedata.normalize("NFKD", txt.lower()).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-z]", "", t)
    if not t or len(t) > 20:   # comentário longo = conversa, responder à mão
        return False
    import difflib
    return "aprend" in t or difflib.SequenceMatcher(None, t, "aprender").ratio() >= 0.75


def horario_ok():
    h = (datetime.now(timezone.utc) - timedelta(hours=3)).hour   # horário de Brasília
    return 8 <= h < 22   # 03/12: nada de mensagem de madrugada (só 8h às 22h)


def main():
    teste = "--teste" in sys.argv
    if not teste and not horario_ok():
        print("Fora do horário (8h às 22h de Brasília): nada enviado, fica para o próximo aviso.")
        return
    dias = int(next((a.split("=")[1] for a in sys.argv if a.startswith("--dias=")), 2))   # só comentários recentes
    maximo = int(next((a.split("=")[1] for a in sys.argv if a.startswith("--max=")), 80))   # até 80 por rodada (anti-spam)
    desde = datetime.now(timezone.utc) - timedelta(days=dias)
    feitos = set(json.load(open(ESTADO))) if os.path.exists(ESTADO) else set()
    # 03/12: filtra pela data do COMENTÁRIO (antes filtrava pela data do post e perdia APRENDER em posts antigos)
    midia = api("GET", f"{IG}/media", fields="id,caption", limit=60).get("data", [])
    pend = []
    for m in midia:
        for c in api("GET", f"{m['id']}/comments", fields="id,text,username,timestamp,replies{username}", limit=100).get("data", []):
            if c["id"] in feitos or c.get("username") == "eagle.english.br" or not classificar(c.get("text", "")):
                continue
            if any(r.get("username") == "eagle.english.br" for r in c.get("replies", {}).get("data", [])):
                feitos.add(c["id"]); continue
            pend.append(c)
    # primeiro os que ainda cabem no direct (até 7 dias), do mais antigo pro mais novo; depois os velhos (só resposta pública)
    pend.sort(key=lambda c: (c["timestamp"] < desde.strftime("%Y-%m-%dT%H:%M:%S"), c["timestamp"]))
    novos = enviados = 0
    for c in pend:
        if enviados >= maximo:
            break
        velho = datetime.strptime(c["timestamp"], "%Y-%m-%dT%H:%M:%S%z") < desde
        if velho:   # 03/12: o usuário pediu para focar só nos comentários novos; os antigos ficam sem resposta
            feitos.add(c["id"]); continue
        novos += 1
        print(f"- {c['timestamp'][:16]} [{classificar(c.get('text',''))['nome']}] {c.get('text','')[:60]!r}")
        if teste:
            continue
        if velho:   # passou de 7 dias: a Meta não deixa mandar direct, só responde em público apontando a bio
            pub = api("POST", f"{c['id']}/replies", message=random.choice(VELHOS))
            if "error" in pub:
                print("  resposta pública NÃO foi:", pub["error"].get("message", "")[:120]); continue
        else:
            k = classificar(c.get("text", ""))
            dm = api("POST", f"{IG}/messages", recipient=json.dumps({"comment_id": c["id"]}), message=json.dumps({"text": montar_direct(k)}))
            if "error" in dm:
                print("  direct NÃO foi:", dm["error"].get("message", "")[:120])
                if dm["error"].get("code") in (4, 17, 32, 613):   # limite de chamadas da Meta: para e continua na próxima rodada
                    print("  limite da Meta atingido, paro aqui"); break
                continue   # sem direct não responde em público dizendo que mandou
            pub = api("POST", f"{c['id']}/replies", message=random.choice(k["publicas"]))
            if "error" in pub:
                print("  resposta pública NÃO foi:", pub["error"].get("message", "")[:120])
        feitos.add(c["id"]); enviados += 1
        json.dump(sorted(feitos), open(ESTADO, "w"))
        time.sleep(random.uniform(4, 9))   # ritmo humano, evita bloqueio por spam
    json.dump(sorted(feitos), open(ESTADO, "w"))
    print(f"{novos} comentário(s) APRENDER novo(s); {enviados} respondido(s){' (teste: nada enviado)' if teste else ''}.")


if __name__ == "__main__":
    main()
