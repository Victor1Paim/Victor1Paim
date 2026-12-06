"""Cues de SFX do 006 (tempos em s, palavras de story.ts W). Gera public/eiffel/sfx/cues.json."""
import json
E = "eiffel/sfx/"; L = "sfx/"
def c(s, t, alvo, fi=0.02, fo=0.3, fim=None, _=None, **kw):
    d = {"s": s, "t": round(t, 3), "alvo": alvo, "fi": fi, "fo": fo}
    if fim is not None: d["fim"] = round(fim, 3)
    if _: d["_"] = _
    d.update(kw); return d
def amb(s, a, b, alvo, _=None): return c(s, a, alvo, fi=0.3, fo=0.4, fim=b, _=_)
def cta(inicio, pergunta, chips, comenta, manda):
    return [c(L + "transicoes/whoosh-sobe", inicio - 0.13, -23, fo=0.2, _="Engenheiro entra"),
            c(L + "graficos-ui/pop", pergunta - 0.07, -27, fi=0, fo=0.2, _="pergunta"),
            c(L + "graficos-ui/carimbo", pergunta + 0.16, -27, fi=0.01, _="2ª linha"),
            c(L + "graficos-ui/cta-curte", chips[0] - 0.07, -25, fi=0, fo=0.2, _="chip VERÃO"),
            c(L + "graficos-ui/cta-curte", chips[1] - 0.07, -25, fi=0, fo=0.2, _="chip INVERNO"),
            c(L + "graficos-ui/pop", comenta - 0.07, -28, fi=0, fo=0.2, _="comenta"),
            c(L + "graficos-ui/pop", manda - 0.07, -29, fi=0, fo=0.2, _="ícone curte"),
            c(L + "graficos-ui/cta-segue", manda + 0.1, -26, fi=0, fo=0.2, _="ícone segue"),
            c(L + "graficos-ui/cta-manda", manda + 0.26, -25, fi=0, fo=0.2, _="ícone manda")]
cues = [
    c(E + "trilha-curiosidade", 0.0, -30, fi=0.8, fo=2.5, fim=62.6, _="trilha leve (fica sob a voz)"),
    amb(E + "parque-paris", 0.0, 3.8, -34, "Champ de Mars no verão"),
    c(L + "transicoes/whoosh-sobe", 0.05, -27, _="ELA CRESCE NO VERÃO"),
    c(E + "neve-cai", 3.7, -28, _="vira inverno"),
    amb(E + "vento-inverno", 3.8, 6.9, -31, "inverno"),
    amb(E + "parque-paris", 6.6, 10.6, -34, "volta o verão"),
    c(L + "transicoes/impacto", 8.4, -21, fi=0.01, fo=0.5, destaque=True, baixa=-5, _="+15 cm"),
    c(L + "transicoes/reverse-whoosh", 10.2, -25, _="a câmera mergulha na viga"),
    c(E + "ferro-esquenta", 11.4, -25, fo=0.5, _="o ferro esquenta"),
    c(L + "materiais/metal-dilata", 15.9, -27, fo=0.5, _="a viga estica"),
    c(L + "transicoes/whoosh-sobe", 17.05, -27, _="+3,5 mm"),
    amb(E + "parque-paris", 19.2, 26.8, -35),
    c(L + "graficos-ui/pop", 23.95, -27, _="40 °C"),
    c(L + "graficos-ui/carimbo", 25.27, -24, _="a conta"),
    c(E + "time-lapse", 26.9, -26, fo=0.4, _="o dia passa"),
    amb(L + "ambiente/relogio", 27.2, 33.9, -33, "time-lapse"),
    c(L + "graficos-ui/suspense", 31.8, -25, fo=0.5, _="INCLINA"),
    amb(E + "parque-paris", 34.0, 39.2, -36),
    c(L + "graficos-ui/linha", 36.0, -28, fo=0.3, fim=38.4, _="a curva sendo desenhada"),
    c(L + "plateia/plateia-oooh", 37.0, -29, _="~15 cm"),
    amb(E + "forja", 39.2, 46.2, -30, "a oficina de 1889"),
    c(E + "rebite-martelo", 40.0, -25), c(E + "rebite-martelo", 42.6, -26), c(E + "rebite-martelo", 45.0, -26),
    c(L + "graficos-ui/carimbo", 41.9, -25, _="18 MIL PEÇAS"),
    c(L + "graficos-ui/carimbo", 43.55, -25, _="2,5 MILHÕES"),
    c(L + "transicoes/whoosh-sobe", 46.1, -26, _="volta para a torre"),
    amb(E + "parque-paris", 46.2, 50.6, -35),
    c(L + "materiais/metal-dilata", 47.2, -28, fo=0.6, _="a treliça se mexe"),
    c(E + "neve-cai", 50.5, -28),
    amb(E + "vento-inverno", 50.6, 53.4, -31),
    c(L + "transicoes/reverse-whoosh", 51.9, -26, _="ENCOLHE"),
    amb(E + "parque-paris", 53.3, 62.6, -36),
    c(L + "graficos-ui/pop", 53.4, -27, _="300 METROS"),
] + cta(57.5, 57.82, (59.16, 60.04), 60.92, 61.36)
json.dump({"dir": "public", "cues": cues}, open("public/eiffel/sfx/cues.json", "w"), ensure_ascii=False, indent=1)
print(len(cues), "cues")
