"""Cues de SFX da parte 1 do 007 (tom sério: sem explosões, carimbos discretos). Gera public/torres1/sfx/cues.json."""
import json
T = "torres/sfx/"; L = "sfx/"
def c(s, t, alvo, fi=0.02, fo=0.3, fim=None, _=None, **kw):
    d = {"s": s, "t": round(t, 3), "alvo": alvo, "fi": fi, "fo": fo}
    if fim is not None: d["fim"] = round(fim, 3)
    if _: d["_"] = _
    d.update(kw); return d
def amb(s, a, b, alvo, _=None): return c(s, a, alvo, fi=0.4, fo=0.5, fim=b, _=_)
cues = [
    c(T + "trilha-seria", 0.0, -29, fi=1.2, fo=2.5, fim=65.0, _="trilha séria contínua"),
    amb(T + "cidade-manha-rio", 0.0, 5.9, -33, "o Hudson ao amanhecer"),
    amb(T + "obra-anos60", 5.9, 13.1, -32, "a obra"),
    c(L + "graficos-ui/pagina-papel", 6.3, -28, _="ANOS 60"),
    c(L + "graficos-ui/pop", 10.6, -29, _="110 ANDARES"),
    amb(L + "agua-vento-fogo/vento-forte", 13.1, 20.3, -37, "o diagrama no alto"),
    c(L + "transicoes/whoosh-sobe", 19.3, -28, _="UM TUBO"),
    amb(T + "escritorio-anos60", 20.3, 26.4, -32, "o escritório"),
    c(L + "graficos-ui/suspense", 23.85, -26, fo=0.6, _="E SE UM AVIÃO BATER?"),
    amb(T + "neblina-vento", 26.4, 36.8, -32, "neblina"),
    c(T + "jato-longe", 27.0, -30, fo=1.0, _="o 707 passa devagar"),
    c(L + "graficos-ui/carimbo", 33.65, -27, _="APROVADO"),
    amb(T + "cidade-manha-rio", 36.8, 46.4, -35, "2001"),
    c(L + "graficos-ui/pagina-papel", 38.35, -28, _="11 de setembro"),
    c(T + "jato-longe", 39.6, -29, fo=1.0, _="os 767 cruzam alto"),
    c(L + "transicoes/reverse-whoosh", 46.2, -29, _="volta ao diagrama"),
    c(L + "materiais/metal-dilata", 47.5, -28, fo=0.6, _="o peso passa pras vizinhas"),
    amb(L + "agua-vento-fogo/vento-forte", 51.7, 56.4, -36, "a pergunta"),
    c(L + "graficos-ui/suspense", 55.0, -25, fo=0.8, _="POR QUE CAÍRAM?"),
    amb(T + "cidade-manha-rio", 56.4, 65.0, -34, "fecho ao amanhecer"),
    c(L + "transicoes/whoosh-sobe", 56.55, -27, _="PARTE 2 AMANHÃ"),
    c(L + "transicoes/whoosh-sobe", 60.27, -25, fo=0.2, _="Engenheiro entra"),
    c(L + "graficos-ui/pop", 60.61, -28, fi=0, fo=0.2, _="pergunta"),
    c(L + "graficos-ui/cta-curte", 61.95, -26, fi=0, fo=0.2, _="chip IMPACTO"),
    c(L + "graficos-ui/cta-curte", 62.7, -26, fi=0, fo=0.2, _="chip OUTRA COISA"),
    c(L + "graficos-ui/pop", 63.33, -29, fi=0, fo=0.2, _="comenta"),
    c(L + "graficos-ui/cta-segue", 63.6, -27, fi=0, fo=0.2, _="ícone segue"),
]
json.dump({"dir": "public", "cues": cues}, open("public/torres1/sfx/cues.json", "w"), ensure_ascii=False, indent=1)
print(len(cues), "cues")
