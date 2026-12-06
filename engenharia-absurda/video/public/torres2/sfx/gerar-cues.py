"""Cues da parte 2 (007b). Whooshes nos golpes de chicote (mesma lista do story.ts, golpes.json)."""
import json, re
D = "torres2/sfx/"
c = lambda s, t, alvo, fim=None, fi=0.02, fo=0.3, _="", **k: {"s": D + s, "t": t, "alvo": alvo, "fi": fi, "fo": fo, **({"fim": fim} if fim else {}), "_": _, **k}
cues = [
  c("trilha-seria", 0, -29, 69.0, 1.0, 2.5, "trilha séria contínua"),
  c("cidade-manha-rio", 0, -34, 6.6, 0.3, 0.4, "Manhattan, fumaça"),
  c("incendio-andar", 6.6, -31, 14.6, 0.3, 0.3, "andar em chamas"),
  c("placas-soltam", 11.4, -24, None, 0.01, 0.5, "a camada é arrancada", destaque=True, baixa=-6),
  c("incendio-andar", 14.6, -36, 19.0, 0.2, 0.3, "diagrama: andares acendem"),
  c("sinal", 15.0, -31, None, _="andares acendem"),
  c("incendio-andar", 19.0, -31, 24.2, 0.2, 0.3, "o aço esquenta"),
  c("ferro-esquenta", 19.6, -27, None, 0.02, 0.6, "600 graus"),
  c("rebite-martelo", 22.45, -31, None, _="metade da força (barras)"),
  c("aco-cede", 26.6, -24, None, 0.05, 0.8, "pisos cedem e puxam a fachada"),
  c("vento-inverno", 30.3, -36, 33.7, 0.3, 0.2, "a cidade, antes do corte"),
  c("tick-tock", 37.0, -33, 41.3, 0.05, 0.4, "os minutos"),
  c("vento-inverno", 41.3, -35, 46.1, 0.5, 0.6, "memorial à noite"),
  c("cidade-manha-rio", 46.1, -37, 57.3, 0.4, 0.4, "o prédio de hoje"),
  c("pop", 47.6, -29, _="+1 ESCADA"), c("pop", 50.25, -29, _="ELEVADOR"), c("pop", 51.6, -29, _="SINAL"), c("pop", 54.25, -29, _="PROTEÇÃO"),
  c("cidade-manha-rio", 57.3, -34, 69.0, 0.4, 1.5, "amanhecer, as torres"),
  c("suspense", 60.9, -27, None, 0.02, 0.8, "O FOGO DERRUBOU"),
  c("whoosh-sobe", 62.2, -26, _="CTA entra"),
  c("cta-curte", 64.6, -26, None, 0, 0.2, "chip O IMPACTO"),
  c("cta-curte", 65.72, -26, None, 0, 0.2, "chip O FOGO"),
  c("pop", 67.2, -29, None, 0, 0.2, "comenta"),
  c("cta-segue", 67.5, -27, None, 0, 0.2, "ícone"),
]
st = open("src/videos/torres2/story.ts").read()
golpes = [{"t": float(t), "tipo": tp} for t, tp in re.findall(r'\{ t: ([\d.]+), tipo: "(\w+)"', st)]
json.dump(golpes, open("public/torres2/golpes.json", "w"))
for g in golpes:
    if g["tipo"] == "whip": cues.append(c("reverse-whoosh", round(g["t"] - 0.12, 2), -33, _="whip"))
cues.sort(key=lambda x: x["t"])
json.dump({"dir": "public", "cues": cues}, open("public/torres2/sfx/cues.json", "w"), indent=1, ensure_ascii=False)
print(len(cues), "cues,", len(golpes), "golpes")
