#!/usr/bin/env python3
"""Responde no direct quem REAGE ou RESPONDE aos stories do @eagle.english.br com o link do teste (03/12).
Só a última mensagem da conversa, se for da pessoa, for resposta a story, tiver menos de 24h e a conta ainda não respondeu.
Só envia das 8h às 22h (Brasília). Roda nos avisos 8h50/11h50/18h50.
Uso (em eagle-english/): python3 scripts/responder_stories.py [--teste]
Token: <scratchpad>/meta.token (gera o token da página na hora). Estado fora do git.
"""
import json, os, random, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

IG = "17841427307076698"
PAGINA = "1468837552975125"
API = "https://graph.facebook.com/v21.0"
TOK_FILE = os.environ.get("META_TOKEN_FILE", "/tmp/claude-0/-home-user-Victor1Paim/47b42f0e-b7c1-5615-b6eb-ba2706ed2548/scratchpad/meta.token")
ESTADO = os.path.join(os.path.dirname(TOK_FILE), "stories_respondidos.json")
LINK = "https://eagle-viagem.vercel.app/?utm_source=instagram&utm_medium=dm&utm_campaign=story"
TEXTOS = [
    "Oi! 🦅 Valeu por responder o story! Quer descobrir onde você trava no inglês? Faz esse teste de 1 minuto, é rapidinho 👇\n" + LINK,
    "Oi! 🦅 Que bom te ver por aqui! Fiz um teste de 1 minuto que mostra onde você trava no inglês e o jeito mais fácil de destravar 👇\n" + LINK,
]


def api(metodo, caminho, token, **p):
    p["access_token"] = token
    url = f"{API}/{caminho}"
    req = (urllib.request.Request(url + "?" + urllib.parse.urlencode(p)) if metodo == "GET"
           else urllib.request.Request(url, data=urllib.parse.urlencode(p).encode(), method="POST"))
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        return {"error": json.loads(e.read() or b"{}").get("error", {"message": str(e)})}


def main():
    teste = "--teste" in sys.argv
    h = (datetime.now(timezone.utc) - timedelta(hours=3)).hour
    if not teste and not 8 <= h < 22:
        print("Fora do horário (8h às 22h de Brasília): nada enviado."); return
    tok = open(TOK_FILE).read().strip()
    pt = next((a["access_token"] for a in api("GET", "me/accounts", tok, fields="id,access_token").get("data", []) if a["id"] == PAGINA), None)
    if not pt:
        sys.exit("sem token da página (token do Instagram sumiu ou perdeu permissão)")
    feitos = set(json.load(open(ESTADO))) if os.path.exists(ESTADO) else set()
    limite = datetime.now(timezone.utc) - timedelta(hours=23)
    convs = api("GET", f"{PAGINA}/conversations", pt, platform="instagram", limit=50,
                fields="updated_time,messages.limit(1){id,from,created_time,story}").get("data", [])
    achados = enviados = 0
    for c in convs:
        if datetime.strptime(c["updated_time"], "%Y-%m-%dT%H:%M:%S%z") < limite:
            break   # vem ordenado do mais novo pro mais antigo
        m = (c.get("messages", {}).get("data") or [None])[0]
        if not m or "story" not in m or m["id"] in feitos or m["from"].get("username") == "eagle.english.br":
            continue
        achados += 1
        print(f"- {m['created_time'][:16]} resposta a story de @{m['from'].get('username')}")
        if teste:
            continue
        r = api("POST", f"{PAGINA}/messages", pt, recipient=json.dumps({"id": m["from"]["id"]}),
                message=json.dumps({"text": random.choice(TEXTOS)}), messaging_type="RESPONSE")
        if "error" in r:
            print("  NÃO foi:", r["error"].get("message", "")[:120]); continue
        feitos.add(m["id"]); enviados += 1
        json.dump(sorted(feitos), open(ESTADO, "w"))
        time.sleep(random.uniform(4, 9))
    print(f"{achados} resposta(s) a story nova(s); {enviados} direct(s) enviado(s){' (teste)' if teste else ''}.")


if __name__ == "__main__":
    main()
