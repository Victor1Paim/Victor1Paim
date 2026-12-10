#!/usr/bin/env python3
"""Monta posts/<post>/PROMPT_MUSE.md: bloco fixo + um prompt por clipe, com os segundos de boca mexendo
calculados pela duração real da fala (rodar depois do voz.py gerar).

  python3 scripts/prompts_muse.py posts/<post>

No post.json, a "acao" do clipe usa {fala} onde entra o trecho de fala, ex.:
  "Medium shot behind the counter, he looks into the lens and {fala}; then a proud smile."
Voz em off (plano sem rosto, ex.: de cima): use {fala_dur} em vez de {fala} — vira a duração da fala, sem boca.
O {fala} vira: "talks to the camera from 1.0s to X.Xs (clear natural mouth movement, small nods, hand gestures),
then stops talking, mouth closed". Clipe sem fala recebe "Mouth closed." no fim."""
import json, math, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ  # noqa: E402

MAX = 10


def bloco_fixo():
    txt = (PROJ / "biblia" / "COMANDOS_MUSE.md").read_text(encoding="utf-8")
    return re.search(r"## 2\. Bloco fixo.*?```\n(.*?)```", txt, re.S).group(1).strip()


def main(post):
    post = Path(post).resolve()
    p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    dur_arq = post / "audio" / "duracoes.json"
    durs = json.loads(dur_arq.read_text()) if dur_arq.exists() else {}
    fixo = bloco_fixo()
    out = [f"# Muse — {p['tema']} (palavra: {p['palavra']})", "",
           "Colar o BLOCO FIXO no início de cada prompt, trocando {N} pela duração do clipe. "
           "Entregar como M1.mp4, M2.mp4… em `cenas/`.", "", "## Bloco fixo", "", "```", fixo, "```", ""]
    for c in p["clipes"]:
        acao = c["acao"]
        if c.get("fala"):
            fid = c["fala"]["id"]
            d = durs.get(fid) or round(len(c["fala"]["texto"].split()) / 2.8, 1)
            fim = 1.0 + d
            n = min(MAX, max(c.get("dur", 0), math.ceil(fim + 1.0)))
            if fim > MAX - 0.5:
                print(f"AVISO {c['id']}: fala de {d}s não cabe em {MAX}s; divida o clipe")
            trecho = (f"talks to the camera from 1.0s to {fim:.1f}s (clear natural mouth movement, small nods, hand "
                      f"gestures), then stops talking, mouth closed")
            acao = acao.replace("{fala}", trecho).replace("{fala_dur}", f"{d:.1f}")  # {fala_dur}: voz em off, sem boca
            origem = "medida" if fid in durs else "ESTIMADA (gere a voz antes)"
            linha_fala = f"*Fala ({d:.2f}s, {origem}):* \"{c['fala']['texto']}\""
        else:
            n = min(MAX, c.get("dur", 6))
            acao = acao.rstrip(". ") + ". Mouth closed."
            linha_fala = "*Sem fala.*"
        anexos = " + ".join(c.get("anexos", ["01_rosto_base", "02_corpo_figurino", "05_plano_padrao", c.get("cena", "06_cenario_varanda")]))
        out += [f"## {c['id']} — {n} s · plano {c.get('plano', '?')}", "", f"*Anexos:* {anexos}", linha_fala, "",
                "```", fixo.replace("{N}", str(n)), "", acao, "```", ""]
    (post / "PROMPT_MUSE.md").write_text("\n".join(out), encoding="utf-8")
    print("ok", (post / "PROMPT_MUSE.md").relative_to(PROJ))


if __name__ == "__main__":
    main(sys.argv[1])
