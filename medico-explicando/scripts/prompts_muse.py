#!/usr/bin/env python3
"""Monta posts/<post>/PROMPT_MUSE.md: bloco fixo + um prompt por clipe, com os segundos de boca mexendo
calculados pela duração real da fala (rodar depois do voz.py gerar).

  python3 scripts/prompts_muse.py posts/<post>

No post.json, a "acao" do clipe usa {fala} onde entra o trecho de fala, ex.:
  "Medium shot behind the counter, he looks into the lens and {fala}; then a proud smile."
Voz em off (plano sem rosto, ex.: de cima): use {fala_dur} em vez de {fala} — vira a duração da fala, sem boca.
O {fala} vira: "talks to the camera from 1.0s to X.Xs (clear natural mouth movement, small nods, hand gestures),
then stops talking, mouth closed". Clipe sem fala recebe "Mouth closed." no fim."""
import os
import json, math, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ  # noqa: E402

MAX = 10


def bloco_fixo():
    txt = (PROJ / "biblia" / "COMANDOS_MUSE.md").read_text(encoding="utf-8")
    return re.search(r"## 2\. Bloco fixo.*?```\n(.*?)```", txt, re.S).group(1).strip()


def clipes(post):
    """Lista de clipes prontos: id, n (s), plano, anexos, fala, dur_fala, boca, resumo, prompt completo."""
    post = Path(post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    dur_arq = post / "audio" / "duracoes.json"
    durs = json.loads(dur_arq.read_text()) if dur_arq.exists() else {}
    fixo = bloco_fixo()
    lista = []
    so = set(os.environ.get("SO_CLIPES", "").split()) or None  # SO_CLIPES="B2": pacote só de correção
    for c in p["clipes"]:
        if so and c["id"] not in so:
            continue
        if c.get("fonte") == "heygen":  # plano falado com lip-sync: vai pro HeyGen (foto = quadro + áudio da fala), não pro Muse
            continue
        acao, fala, d, fim = c["acao"], None, None, None
        narrador = p.get("formato") == "narrador"
        if narrador:
            # Narrador (12/12): ele nunca fala no clipe; a duração é a do plano, a voz entra por cima na montagem.
            n = min(MAX, c.get("dur", 7))
            if c.get("fala"):
                fala = c["fala"]["texto"]; d = durs.get(c["fala"]["id"])
        elif c.get("fala"):
            fid = c["fala"]["id"]
            d = durs.get(fid) or round(len(c["fala"]["texto"].split()) / 2.8, 1)
            fim = 1.0 + d
            n = min(MAX, max(c.get("dur", 0), math.ceil(fim + 1.0)))
            if fim > MAX - 0.5:
                print(f"AVISO {c['id']}: fala de {d}s não cabe em {MAX}s; divida o clipe")
            trecho = (f"talks to the camera from 1.0s to {fim:.1f}s (clear natural mouth movement, small nods, hand "
                      f"gestures), then stops talking, mouth closed")
            em_off = "{fala_dur}" in acao
            acao = acao.replace("{fala}", trecho).replace("{fala_dur}", f"{d:.1f}")  # {fala_dur}: voz em off, sem boca
            fala = c["fala"]["texto"]
            if em_off:
                fim = None
        else:
            n = min(MAX, c.get("dur", 6))
            acao = acao.rstrip(". ") + ". Mouth closed."
        anexos = c.get("anexos", ["01_rosto_base", "02_corpo_figurino", "05_plano_padrao", c.get("cena", "06_cenario_varanda")])
        cab = fixo.replace("{N}", str(n)).split("\n", 1)
        qd = post / "quadros" / f"{c['id']}.png"
        qf = post / "quadros" / f"{c['id']}_fim.png"
        anexos = [a for a in anexos if not a.startswith("quadros/")]
        cab[0] = ("Attachments: " + (f"START FRAME {c['id']}.png (first) + " if qd.exists() else "") +
                  (f"END FRAME {c['id']}_fim.png (the video must END exactly on this image) + " if qf.exists() else "") +
                  " + ".join(a + ".png" for a in anexos) + ".")
        if "No people" in acao:  # plano sem gente: sem descrição do Seu Tião (evita o Muse colocar ele no quadro)
            cab = [cab[0], "The video starts EXACTLY on the first attached image (start frame): same framing, same light, "
                   f"same objects. Photorealistic UGC smartphone video, natural light, vertical 9:16. Duration: {n} seconds "
                   "(max 10). NO PEOPLE in frame. No subtitles, no on-screen text, no logos, no readable labels, no music. "
                   "Smooth continuous motion from the first frame, no sudden camera jumps; keep the last 0.5 second nearly still."]
        elif "No face" in acao or c.get("sem_rosto"):  # POV / detalhe: só as mãos dele (estilo apresentador + POV)
            cab = [cab[0], "The video starts EXACTLY on the first attached image (start frame): same framing, same light, "
                   f"same objects, same hands. Photorealistic UGC smartphone video, natural light, vertical 9:16. Duration: {n} seconds "
                   "(max 10). ONLY HIS HANDS AND FOREARMS in frame: strong sun-tanned hands with smooth firm skin of a fit man who looks about 50 (NOT elderly): even sun-tanned tone, few fine lines, no wrinkled or crepey skin, no age spots, no bulging veins, no bony knuckles (same youthful hands the whole clip), silver ring on the right hand, rolled "
                   "light-blue denim sleeves. NO FACE, no head, no hat. No subtitles, no on-screen text, no logos, no readable labels, "
                   "no music. Every object stays where it is in the start frame unless the hands move it. Smooth continuous motion from "
                   "the first frame, no sudden camera jumps; keep the last 0.5 second nearly still."]
        lista.append(dict(id=c["id"], grupo=c.get("grupo"), n=n, plano=c.get("plano", "?"), anexos=anexos, fala=fala, dur_fala=d,
                          medida=bool(c.get("fala")) and c["fala"]["id"] in durs, boca=fim, resumo=c.get("resumo", ""),
                          prompt="\n".join(cab) + "\n\n" + acao, quadro=qd if qd.exists() else None,
                          narrador=narrador, plano_nome=c.get("plano", "?")))
    return p, fixo, lista


def main(post):
    post = Path(post).resolve()
    p, fixo, lista = clipes(post)
    out = [f"# Muse — {p['tema']} (palavra: {p['palavra']})", "",
           "Cada prompt abaixo já vem completo (bloco fixo + cena): copiar o bloco inteiro. "
           "Entregar como M1.mp4, M2.mp4… em `cenas/`.", "", "## Bloco fixo", "", "```", fixo, "```", ""]
    grupo = None
    for c in lista:
        if c.get("grupo") and c["grupo"] != grupo:
            grupo = c["grupo"]
            out += [f"# Grupo {grupo} — {p.get('grupos', {}).get(grupo, '')}", ""]
        if c["narrador"]:
            linha_fala = (f"*Narração por cima (não é dublagem):* \"{c['fala']}\"" if c["fala"] else "*Plano de apoio, sem narração própria.*")
        elif c["fala"]:
            org = "medida" if c["medida"] else "ESTIMADA (gere a voz antes)"
            linha_fala = f"*Fala ({c['dur_fala']:.2f}s, {org}):* \"{c['fala']}\""
        else:
            linha_fala = "*Sem fala.*"
        fimq = f"quadros/{c['id']}_fim (END FRAME) + " if (post / "quadros" / f"{c['id']}_fim.png").exists() else ""
        out += [f"## {c['id']} — {c['n']} s · plano {c['plano']}", "", f"*Anexos:* {('quadros/' + c['id'] + ' + ') if c['quadro'] else ''}{fimq}{' + '.join(c['anexos'])}",
                linha_fala, "", "```", c["prompt"], "```", ""]
    hg = [c for c in p["clipes"] if c.get("fonte") == "heygen" and not os.environ.get("SO_CLIPES")]
    if hg:
        out += ["# HeyGen — planos falados (Avatar IV, lip-sync)", "",
                "Foto = quadro do plano (1080x1920); áudio = a fala já gerada (voz Iapetus). Não vão pro Muse.", ""]
        for c in hg:
            out += [f"## {c['id']} — {c.get('resumo', '')}", "", f"*Foto:* quadros/{c['id']}.png · *Áudio:* audio/{c['fala']['id']}.wav",
                    f"*Fala:* \"{c['fala']['texto']}\"", f"*Movimento:* {c.get('heygen', 'natural head nods, small hand gestures, warm smile')}", ""]
    so = os.environ.get("SO_CLIPES", "").split()
    nome = f"PROMPT_MUSE_correcao-{'-'.join(so)}.md" if so else "PROMPT_MUSE.md"
    (post / nome).write_text("\n".join(out), encoding="utf-8")
    print("ok", (post / nome).relative_to(PROJ))


if __name__ == "__main__":
    main(sys.argv[1])
