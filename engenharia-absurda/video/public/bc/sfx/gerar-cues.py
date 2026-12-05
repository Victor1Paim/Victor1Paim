"""Cues de SFX das partes 1 e 2 do BC (tempos em s, das palavras de story.ts). Gera public/bc1/sfx/cues.json e bc2."""
import json, os
B = "bc/sfx/"; L = "sfx/"
def c(s, t, alvo, fi=0.02, fo=0.3, fim=None, _=None, **kw):
    d = {"s": s, "t": round(t, 3), "alvo": alvo, "fi": fi, "fo": fo}
    if fim is not None: d["fim"] = round(fim, 3)
    if _: d["_"] = _
    d.update(kw); return d
def amb(s, a, b, alvo, _=None): return c(s, a, alvo, fi=0.25, fo=0.35, fim=b, _=_)
def cta(inicio, pergunta, chips, comenta, manda):
    return [c(L + "transicoes/whoosh-sobe", inicio - 0.13, -23, fo=0.2, _="Engenheiro entra"),
            c(L + "graficos-ui/pop", pergunta - 0.07, -27, fi=0, fo=0.2, _="pergunta"),
            c(L + "graficos-ui/carimbo", pergunta + 0.16, -27, fi=0.01, _="2ª linha"),
            c(L + "graficos-ui/cta-curte", chips[0] - 0.07, -25, fi=0, fo=0.2, _="chip 1"),
            c(L + "graficos-ui/cta-curte", chips[1] - 0.07, -25, fi=0, fo=0.2, _="chip 2"),
            c(L + "graficos-ui/pop", comenta - 0.07, -28, fi=0, fo=0.2, _="comenta"),
            c(L + "graficos-ui/pop", manda - 0.07, -29, fi=0, fo=0.2, _="ícone curte"),
            c(L + "graficos-ui/cta-segue", manda + 0.1, -26, fi=0, fo=0.2, _="ícone segue"),
            c(L + "graficos-ui/cta-manda", manda + 0.26, -25, fi=0, fo=0.2, _="ícone manda")]

p1 = [
    c(L + "trilhas/tensao-1", 0.0, -31, fi=1.0, fo=2.5, fim=57.2, _="trilha de tensão (fica sob a voz)"),
    amb(B + "avenida-tropical", 0.0, 5.8, -35, "avenida em frente ao banco"),
    c(L + "transicoes/impacto", 2.85, -21, fi=0.01, fo=0.5, destaque=True, baixa=-5, _="R$ 164 MILHÕES"),
    c(L + "transicoes/reverse-whoosh", 5.35, -25, _="a câmera afunda no asfalto"),
    c(B + "terra-cai", 6.0, -31, _="o corte revela o túnel"),
    amb(B + "avenida-tropical", 8.0, 19.1, -36, "vista aérea e a casa"),
    c(L + "graficos-ui/pagina-papel", 8.95, -26, _="calendário 2005"),
    c(L + "transicoes/whoosh-sobe", 14.9, -28, _="O DISFARCE"),
    c(L + "pessoas/assobio", 16.9, -31, fo=0.4, _="vizinho passa assobiando"),
    c(B + "pa-terra", 19.15, -24, fo=0.4, _="o quarto: a pá"),
    c(L + "graficos-ui/carimbo", 20.38, -24, _="LÁ DENTRO"),
    c(B + "picareta", 21.2, -27, _="cavaram"),
    c(L + "transicoes/whoosh-sobe", 22.93, -27, _="80 METROS"),
    c(B + "terra-cai", 24.6, -32),
    amb(B + "tunel-ambiente", 26.9, 31.8, -31, "dentro do túnel"),
    c(L + "graficos-ui/carimbo", 28.02, -26, _="MADEIRA"),
    c(L + "graficos-ui/carimbo", 28.78, -26, _="LUZ"),
    c(B + "ar-condicionado-liga", 30.2, -27, _="ar-condicionado"),
    c(L + "graficos-ui/carimbo", 30.4, -26, _="AR-CONDICIONADO"),
    amb(B + "avenida-tropical", 31.8, 35.0, -36),
    c(L + "graficos-ui/pagina-papel", 31.92, -26, _="3 MESES"),
    c(L + "graficos-ui/carimbo", 33.32, -24, _="NINGUÉM PERCEBEU"),
    amb(B + "tunel-ambiente", 35.0, 37.2, -32),
    c(L + "graficos-ui/suspense", 36.1, -25, fo=0.5, _="O MAIS DIFÍCIL"),
    c(L + "graficos-ui/click-foco", 38.82, -26, _="mira no cofre"),
    c(L + "transicoes/riser", 40.7, -27, fo=0.05, _="sobe até o cofre"),
    amb(B + "cofre-ambiente", 42.7, 48.2, -31, "dentro do cofre"),
    c(L + "transicoes/boom-cinematico", 44.3, -20, fi=0.01, fo=0.8, destaque=True, baixa=-5, _="O MAIOR FURTO"),
    amb(B + "tunel-ambiente", 48.2, 50.8, -33),
    c(L + "graficos-ui/tick-tock", 48.28, -28, fo=0.4, fim=50.8, _="1 FIM DE SEMANA"),
    c(L + "graficos-ui/suspense", 50.9, -23, fo=0.6, _="PARTE 2 AMANHÃ"),
] + cta(53.8, 54.74, (55.42, 56.12), 56.42, 56.52)

p2 = [
    c(L + "trilhas/tensao-2", 0.0, -31, fi=1.0, fo=2.5, fim=68.8, _="trilha de tensão"),
    amb(B + "tunel-ambiente", 0.0, 8.4, -32, "o túnel no fim de semana"),
    c(B + "broca-concreto", 1.9, -25, fo=0.3, fim=3.05, _="furaram o piso"),
    c(B + "concreto-quebra", 3.0, -21, fi=0.01, fo=0.5, destaque=True, baixa=-5, _="o piso cede"),
    c(L + "transicoes/whoosh-sobe", 4.58, -27, _="9 HORAS"),
    c(B + "macos-dinheiro", 6.1, -27, _="as notas"),
    c(B + "contadora-notas", 8.45, -26, _="R$ 164 MILHÕES (o quarto cheio de sacos)"),
    c(B + "sacos-arrastam", 9.6, -30),
    amb(B + "avenida-tropical", 11.9, 14.4, -35, "segunda-feira na avenida"),
    c(L + "graficos-ui/pagina-papel", 12.02, -26, _="calendário 8/8"),
    amb(B + "cofre-ambiente", 14.4, 18.2, -31, "abrem o cofre"),
    c(L + "transicoes/boom-cinematico", 17.03, -20, fi=0.01, fo=0.8, destaque=True, baixa=-5, _="UM BURACO"),
    c(L + "graficos-ui/carimbo", 17.06, -25),
    c(L + "plateia/plateia-aaah", 17.25, -29, _="espanto"),
    amb(B + "tunel-ambiente", 18.2, 22.4, -33),
    c(B + "sirene-policia", 18.3, -29, fo=0.8, _="a polícia entra no túnel"),
    amb(B + "avenida-tropical", 22.4, 35.5, -36),
    c(L + "graficos-ui/suspense", 24.3, -25, fo=0.5, _="O MAIS ABSURDO"),
    c(B + "bate-porta", 26.9, -26, _="PM bate na porta"),
    c(L + "graficos-ui/carimbo", 27.32, -26),
    c(B + "bate-porta", 29.1, -27, _="companhia de energia"),
    c(L + "graficos-ui/carimbo", 29.54, -26),
    c(L + "graficos-ui/carimbo", 30.44, -26, _="vigilância sanitária"),
    c(L + "graficos-ui/carimbo", 34.0, -23, _="NINGUÉM VIU"),
    c(L + "pessoas/assobio", 34.4, -32, fo=0.4),
    c(B + "digital-scan", 37.9, -25, _="DIGITAIS"),
    amb(B + "estrada-ambiente", 40.1, 50.1, -33, "a estrada em Minas"),
    c(B + "caminhao-freia", 41.2, -25, _="o caminhão-cegonha para na blitz"),
    c(L + "transicoes/whoosh-sobe", 44.06, -27, _="10 CARROS"),
    c(B + "porta-malas", 46.85, -25, _="abrem o porta-malas"),
    c(L + "transicoes/impacto", 47.15, -21, fi=0.01, fo=0.5, destaque=True, baixa=-5, _="R$ 3 MILHÕES"),
    amb(B + "avenida-tropical", 50.1, 53.4, -36),
    c(B + "cela-fecha", 52.2, -22, fi=0.01, fo=0.5, destaque=True, baixa=-4, _="119 CONDENADOS"),
    amb(B + "cofre-ambiente", 53.4, 57.2, -32),
    c(L + "graficos-ui/linha", 54.05, -28, fo=0.3, fim=55.6, _="as barras crescem"),
    amb(B + "tunel-ambiente", 57.2, 62.3, -32),
    c(B + "digital-scan", 61.08, -24, _="o dedo na parede"),
    c(L + "graficos-ui/suspense", 61.5, -25, fo=0.6),
] + cta(62.3, 62.5, (64.51, 65.75), 66.99, 67.45)

for nome, cues in (("bc1", p1), ("bc2", p2)):
    os.makedirs(f"public/{nome}/sfx", exist_ok=True)
    json.dump({"dir": "public", "cues": cues}, open(f"public/{nome}/sfx/cues.json", "w"), ensure_ascii=False, indent=1)
    print(nome, len(cues), "cues")
