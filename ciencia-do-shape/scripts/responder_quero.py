#!/usr/bin/env python3
"""Ciência do Shape: quem comenta QUERO recebe a tabela de proteína/creatina (pedido do usuário 29/12).
Etapa 1: resposta privada (direct de texto) ao comentário + resposta pública curta.
Etapa 2: quando a pessoa responde no direct (abre a janela de 24 h), manda a IMAGEM da tabela.
Uso: python3 ciencia-do-shape/scripts/responder_quero.py [--teste]   (--teste só lista)
Token: <scratchpad>/meta.token. Estado fica FORA do git (tem nome de usuário). Só das 8h às 22h de Brasília."""
import _meta_token, json, os, random, sys, time, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

IG = "17841427307076698"; EU = "cienciadoshape.br"
API = "https://graph.facebook.com/v21.0"; TOKEN = _meta_token.ler()
ESTADO = os.path.join(os.path.dirname(_meta_token.padrao()), "quero_estado.json")
IMG = "https://raw.githubusercontent.com/victor1paim/victor1paim/claude/charming-cerf-y3w346/ciencia-do-shape/materiais/tabela_proteina_creatina.jpg"
DIRECT = ("Oi! Aqui é a Duda 💚 Separei a tabela de proteína e creatina por peso (60 a 120 kg) pra você. "
          "Me responde qualquer coisa aqui, pode ser um 👍, que eu te mando a imagem na hora!")
DEPOIS = "Prontinho! 📌 Salva essa tabela. Ela é educativa: se tiver alguma condição de saúde, confirma com um profissional, tá? 💚"
PUBLICAS = ["Te chamei no direct! 📩", "Mandei no seu direct 💚📩", "Olha o direct! 📩", "Enviado no direct 📌"]

def api(metodo, caminho, **p):
    if TOKEN: p["access_token"] = TOKEN
    url = f"{API}/{caminho}"
    req = urllib.request.Request(url + "?" + urllib.parse.urlencode(p)) if metodo == "GET" else \
          urllib.request.Request(url, data=urllib.parse.urlencode(p).encode(), method="POST")
    try: return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e: return {"error": json.loads(e.read() or b"{}").get("error", {"message": str(e)})}

def norm(s): return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
def eh_quero(t): return "quero" in norm(t)
def horario_ok():
    h = datetime.now(timezone(timedelta(hours=-3))).hour; return 8 <= h < 22

def main():
    teste = "--teste" in sys.argv
    if not teste and not horario_ok(): print("Fora do horário (8h–22h): nada enviado."); return
    st = json.load(open(ESTADO)) if os.path.exists(ESTADO) else {"comentarios": [], "aguardando": {}, "entregues": []}
    desde = (datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y-%m-%dT%H:%M:%S")
    n1 = n2 = 0
    # etapa 1
    for m in api("GET", f"{IG}/media", fields="id,timestamp", limit=30).get("data", []):
        for c in api("GET", f"{m['id']}/comments", fields="id,text,username,timestamp", limit=100).get("data", []):
            if c["id"] in st["comentarios"] or c.get("username") == EU or c["timestamp"] < desde or not eh_quero(c.get("text", "")): continue
            print(f"- QUERO de @{c.get('username')} {c['timestamp'][:16]}")
            if teste: continue
            dm = api("POST", f"{IG}/messages", recipient=json.dumps({"comment_id": c["id"]}), message=json.dumps({"text": DIRECT}))
            if "error" in dm:
                print("  direct NÃO foi:", dm["error"].get("message", "")[:120])
                if dm["error"].get("code") in (4, 17, 32, 613): break
                continue
            api("POST", f"{c['id']}/replies", message=random.choice(PUBLICAS))
            st["comentarios"].append(c["id"]); st["aguardando"][c.get("username", "")] = c["timestamp"]; n1 += 1
            json.dump(st, open(ESTADO, "w")); time.sleep(random.uniform(4, 9))
    # etapa 2: quem respondeu no direct recebe a imagem
    if st["aguardando"]:
        convs = api("GET", f"{IG}/conversations", platform="instagram", fields="participants,messages.limit(5){from,created_time}").get("data", [])
        for cv in convs:
            outro = next((p for p in cv.get("participants", {}).get("data", []) if p.get("username") != EU), None)
            if not outro or outro.get("username") not in st["aguardando"]: continue
            msgs = cv.get("messages", {}).get("data", [])
            if not any(x.get("from", {}).get("username") == outro["username"] for x in msgs): continue
            print(f"- respondeu no direct: @{outro['username']} → enviar tabela")
            if teste: continue
            r = api("POST", f"{IG}/messages", recipient=json.dumps({"id": outro["id"]}),
                    message=json.dumps({"attachment": {"type": "image", "payload": {"url": IMG}}}))
            if "error" in r: print("  imagem NÃO foi:", r["error"].get("message", "")[:120]); continue
            api("POST", f"{IG}/messages", recipient=json.dumps({"id": outro["id"]}), message=json.dumps({"text": DEPOIS}))
            st["aguardando"].pop(outro["username"]); st["entregues"].append(outro["username"]); n2 += 1
            json.dump(st, open(ESTADO, "w")); time.sleep(random.uniform(3, 6))
    json.dump(st, open(ESTADO, "w"))
    print(f"{n1} direct(s) de convite; {n2} tabela(s) entregue(s); aguardando resposta: {len(st['aguardando'])}{' (teste)' if teste else ''}.")

if __name__ == "__main__": main()
