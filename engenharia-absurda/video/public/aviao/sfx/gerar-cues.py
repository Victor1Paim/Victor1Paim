"""Cues de SFX do 008. Gera public/aviao/sfx/cues.json."""
import json
A = "aviao/sfx/"; L = "sfx/"; E = "eiffel/sfx/"
def c(s, t, alvo, fi=0.02, fo=0.3, fim=None, _=None, **kw):
    d = {"s": s, "t": round(t, 3), "alvo": alvo, "fi": fi, "fo": fo}
    if fim is not None: d["fim"] = round(fim, 3)
    if _: d["_"] = _
    d.update(kw); return d
def amb(s, a, b, alvo, _=None): return c(s, a, alvo, fi=0.3, fo=0.4, fim=b, _=_)
cues = [
    c(E + "trilha-curiosidade", 0.0, -31, fi=0.8, fo=2.5, fim=60.3, _="trilha leve de curiosidade (reuso do 006)"),
    c(L + "transicoes/whoosh-sobe", 1.3, -27, _="400 TONELADAS"),
    c(A + "decolagem-jato", 3.6, -24, fi=0.4, fo=0.8, fim=10.6, destaque=True, baixa=-4, _="a decolagem"),
    c(L + "transicoes/reverse-whoosh", 10.2, -26, _="entra no perfil da asa"),
    amb(L + "agua-vento-fogo/vento-forte", 10.4, 27.0, -34, "o ar passando na asa"),
    c(L + "graficos-ui/pop", 17.3, -28, _="seta AR"), c(L + "graficos-ui/pop", 19.5, -28, _="seta ASA"),
    c(L + "graficos-ui/carimbo", 24.95, -24, _="MITO"),
    amb(A + "janela-carro-vento", 27.0, 33.9, -30, "a mão na janela"),
    c(L + "transicoes/whoosh-sobe", 31.65, -27, _="SOBE"),
    amb(L + "aviacao/cabine-aviao", 33.9, 41.8, -34, "em voo"),
    c(L + "obras/hidraulico", 36.6, -27, fo=0.5, _="flaps"),
    c(L + "aviacao/motor-apagando", 42.2, -25, fo=0.6, destaque=True, baixa=-4, _="se os motores apagarem"),
    amb(L + "aviacao/planeio-vento", 43.5, 50.5, -29, "planando"),
    c(L + "graficos-ui/pop", 47.15, -28, _="selo do Gimli"),
    amb(L + "agua-vento-fogo/vento-forte", 50.5, 60.3, -33, "a esteira"),
    c(L + "transicoes/whoosh-sobe", 55.37, -25, fo=0.2, _="Engenheiro entra"),
    c(L + "graficos-ui/pop", 55.59, -28, fi=0, fo=0.2, _="pergunta"),
    c(L + "graficos-ui/cta-curte", 56.89, -26, fi=0, fo=0.2, _="chip ASA"),
    c(L + "graficos-ui/cta-curte", 57.79, -26, fi=0, fo=0.2, _="chip MOTOR"),
    c(L + "graficos-ui/pop", 58.77, -29, fi=0, fo=0.2, _="comenta"),
    c(L + "graficos-ui/cta-segue", 59.24, -27, fi=0, fo=0.2, _="ícone segue"),
]
json.dump({"dir": "public", "cues": cues}, open("public/aviao/sfx/cues.json", "w"), ensure_ascii=False, indent=1)
print(len(cues), "cues")
