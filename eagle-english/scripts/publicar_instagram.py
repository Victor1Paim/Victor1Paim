#!/usr/bin/env python3
"""Publica um post no @eagle.english.br pela API do Instagram — SÓ depois da aprovação do usuário (pedido 03/12: "deixe pronto e eu aprovo").
Uso (em eagle-english/, com a mídia já commitada e enviada ao GitHub):
  python3 scripts/publicar_instagram.py posts/<post> --so-preparar   # sobe a mídia e confere, NÃO publica (teste)
  python3 scripts/publicar_instagram.py posts/<post>                 # publica + comentário (03/12: o usuário autorizou publicar os posts DIÁRIOS no próprio dia)
Travas: só publica post com a data de hoje no nome; não publica de novo se a 1ª linha da legenda já está num post recente.
Carrossel = slides/*.png · Reels = video/final.mp4 + video/capa.png. Legenda e comentário vêm do legenda.md.
"""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

IG = "17841427307076698"
API = "https://graph.facebook.com/v21.0"
PROJ = Path(__file__).resolve().parents[1]
TOKEN = open(os.environ.get("META_TOKEN_FILE", "/tmp/claude-0/-home-user-Victor1Paim/47b42f0e-b7c1-5615-b6eb-ba2706ed2548/scratchpad/meta.token")).read().strip()


def api(metodo, caminho, **p):
    p["access_token"] = TOKEN
    url = f"{API}/{caminho}"
    req = (urllib.request.Request(url + "?" + urllib.parse.urlencode(p)) if metodo == "GET"
           else urllib.request.Request(url, data=urllib.parse.urlencode(p).encode(), method="POST"))
    try:
        return json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        return {"error": json.loads(e.read() or b"{}").get("error", {"message": str(e)})}


def bloco(md, titulo):
    m = re.search(rf"## {titulo}\s*```\n(.*?)\n```", md, re.S)
    return m.group(1).strip() if m else ""


def url_publica(arq):
    rel = arq.resolve().relative_to(PROJ.parent).as_posix()
    sha = subprocess.run(["git", "log", "-1", "--format=%H", "--", str(arq)], cwd=PROJ, capture_output=True, text=True).stdout.strip()
    if not sha:
        sys.exit(f"{rel} não está commitado: faça commit/push antes")
    u = f"https://raw.githubusercontent.com/Victor1Paim/Victor1Paim/{sha}/{rel}"
    if subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-I", u], capture_output=True, text=True).stdout != "200":
        sys.exit(f"mídia não acessível no GitHub (faça push): {u}")
    return u


def esperar(cid):
    for _ in range(60):
        s = api("GET", cid, fields="status_code").get("status_code")
        if s == "FINISHED":
            return True
        if s in ("ERROR", "EXPIRED"):
            print("  container com erro:", api("GET", cid, fields="status"))
            return False
        time.sleep(5)
    return False


def main():
    post = (PROJ / sys.argv[1]).resolve() if not Path(sys.argv[1]).is_absolute() else Path(sys.argv[1])
    so_preparar = "--so-preparar" in sys.argv
    hoje = (datetime.now(timezone.utc) - timedelta(hours=3)).strftime("%Y-%m-%d")
    if not so_preparar and not post.name.startswith(hoje):
        sys.exit(f"{post.name} não é de hoje ({hoje}): só publico no dia do post")
    md = (post / "legenda.md").read_text()
    legenda, comentario = bloco(md, "Legenda"), bloco(md, "Comentário fixado")
    l1 = legenda.splitlines()[0].strip() if legenda else ""
    for m in api("GET", f"{IG}/media", fields="caption,permalink", limit=10).get("data", []):
        if l1 and (m.get("caption") or "").strip().startswith(l1):
            print(f"JÁ PUBLICADO (não publico de novo): {m.get('permalink')}"); return
    slides = sorted((post / "slides").glob("*.png"))
    if slides:
        filhos = []
        for s in slides[:10]:   # carrossel aceita até 10 itens
            r = api("POST", f"{IG}/media", image_url=url_publica(s), is_carousel_item="true")
            if "error" in r:
                sys.exit(f"erro no slide {s.name}: {r['error'].get('message')}")
            filhos.append(r["id"])
        if len(slides) > 10:
            print(f"  aviso: {len(slides)} slides, o Instagram aceita 10 — só os 10 primeiros entraram")
        r = api("POST", f"{IG}/media", media_type="CAROUSEL", children=",".join(filhos), caption=legenda)
    else:
        r = api("POST", f"{IG}/media", media_type="REELS", video_url=url_publica(post / "video/final.mp4"),
                cover_url=url_publica(next(c for c in [post / "video/capa.png", post / "capa.png"] if c.exists())), caption=legenda, share_to_feed="true")
    if "error" in r:
        sys.exit(f"erro ao preparar: {r['error'].get('message')}")
    cid = r["id"]
    if not esperar(cid):
        sys.exit("a mídia não ficou pronta no Instagram")
    print(f"pronto no Instagram (container {cid}), ainda NÃO publicado")
    if so_preparar:
        return
    pub = api("POST", f"{IG}/media_publish", creation_id=cid)
    if "error" in pub:
        sys.exit(f"erro ao publicar: {pub['error'].get('message')}")
    mid = pub["id"]
    if comentario:
        c = api("POST", f"{mid}/comments", message=comentario)
        print("  comentário:", "ok (fixe no app)" if "id" in c else c.get("error", {}).get("message"))
    link = api("GET", mid, fields="permalink").get("permalink")
    print(f"PUBLICADO: {link}")


if __name__ == "__main__":
    main()
