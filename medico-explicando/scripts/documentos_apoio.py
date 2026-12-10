#!/usr/bin/env python3
"""Gera os dois PDFs de apoio para quem produz no Muse:

  python3 scripts/documentos_apoio.py referencias              -> entregas/Seu-Tiao_Referencias-Visuais.pdf
  python3 scripts/documentos_apoio.py comandos posts/<post>    -> entregas/Seu-Tiao_Comandos-Muse_<post>.pdf
  python3 scripts/documentos_apoio.py video posts/<post>       -> entregas/Seu-Tiao_Biblia-Video_<post>.pdf
  python3 scripts/documentos_apoio.py tudo posts/<post>

Grátis (só reportlab + Pillow, sem API). Rodar de novo sempre que mudar a bíblia, uma imagem ou o post."""
import io
import os
import json
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (Image as RLImage, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
                                Table, TableStyle)

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ  # noqa: E402

REF = PROJ / "persona" / "referencias"
SAIDA = PROJ / "entregas"
FONTES = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("Sans", str(FONTES / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("Sans-B", str(FONTES / "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFont(TTFont("Mono", str(FONTES / "DejaVuSansMono.ttf")))
pdfmetrics.registerFontFamily("Sans", normal="Sans", bold="Sans-B", italic="Sans", boldItalic="Sans-B")

PALHA, VERMELHO, JEANS, TINTA, CINZA = (colors.HexColor(c) for c in ("#F2C230", "#B3262E", "#7FA7C9", "#2B2118",
                                                                     "#F3EEE4"))
S = {
    "capa": ParagraphStyle("capa", fontName="Sans-B", fontSize=30, leading=36, textColor=TINTA, alignment=TA_CENTER),
    "sub": ParagraphStyle("sub", fontName="Sans", fontSize=13, leading=18, textColor=TINTA, alignment=TA_CENTER),
    "h1": ParagraphStyle("h1", fontName="Sans-B", fontSize=18, leading=23, textColor=VERMELHO, spaceAfter=6),
    "h2": ParagraphStyle("h2", fontName="Sans-B", fontSize=12.5, leading=16, textColor=TINTA, spaceBefore=6,
                         spaceAfter=3),
    "p": ParagraphStyle("p", fontName="Sans", fontSize=10, leading=14, textColor=TINTA, spaceAfter=3),
    "pq": ParagraphStyle("pq", fontName="Sans", fontSize=8.6, leading=11.5, textColor=TINTA),
    "mono": ParagraphStyle("mono", fontName="Mono", fontSize=7.9, leading=10.6, textColor=TINTA),
    "leg": ParagraphStyle("leg", fontName="Sans", fontSize=7.5, leading=9, textColor=TINTA, alignment=TA_CENTER),
}
LARG = A4[0] - 30 * mm


def P(txt, st="p"):
    return Paragraph(txt, S[st])


def foto(nome, larg=None, alt=None):
    """Imagem da bíblia reduzida a JPEG (o PNG original tem ~2,5 MB) e encaixada na caixa larg × alt."""
    im = Image.open(nome if isinstance(nome, Path) else REF / f"{nome}.png").convert("RGB")
    im.thumbnail((1100, 1100))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=82)
    buf.seek(0)
    w, h = im.size
    esc = min((larg or 1e9) / w, (alt or 1e9) / h)
    return RLImage(buf, w * esc, h * esc)


def tabela(linhas, larguras, cab=True, fonte=8.8):
    st = ParagraphStyle("t", parent=S["pq"], fontSize=fonte, leading=fonte * 1.32)
    dados = [[Paragraph(str(c), st) for c in ln] for ln in linhas]
    t = Table(dados, colWidths=larguras, repeatRows=1 if cab else 0)
    estilo = [("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CDBFA6")), ("VALIGN", (0, 0), (-1, -1), "TOP"),
              ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4)]
    if cab:
        estilo += [("BACKGROUND", (0, 0), (-1, 0), PALHA)]
    t.setStyle(TableStyle(estilo))
    return t


def caixa(conteudo, fundo=CINZA, larg=None):
    t = Table([[conteudo]], colWidths=[larg or LARG])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), fundo), ("BOX", (0, 0), (-1, -1), 0.6,
                                                                       colors.HexColor("#CDBFA6")),
                           ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                           ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    return t


def rodape(titulo):
    def desenhar(canv, doc):
        canv.saveState()
        canv.setFillColor(PALHA)
        canv.rect(0, A4[1] - 6, A4[0], 6, stroke=0, fill=1)
        canv.setFont("Sans", 7.5)
        canv.setFillColor(colors.HexColor("#8A7B66"))
        canv.drawString(15 * mm, 9 * mm, f"Seu Tião | Receitas sem Sermão · {titulo}")
        canv.drawRightString(A4[0] - 15 * mm, 9 * mm, f"pág. {doc.page}")
        canv.restoreState()
    return desenhar


def montar(arquivo, titulo, historia):
    SAIDA.mkdir(exist_ok=True)
    doc = SimpleDocTemplate(str(arquivo), pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=14 * mm,
                            bottomMargin=16 * mm, title=titulo, author="Seu Tião | Receitas sem Sermão")
    doc.build(historia, onFirstPage=rodape(titulo), onLaterPages=rodape(titulo))
    print("ok", arquivo.relative_to(PROJ), f"{arquivo.stat().st_size / 1e6:.1f} MB")


# --------------------------------------------------------------------------------------------- referências visuais
FICHAS = [
    ("01_rosto_base", "Rosto base (aprovado)", "Anexar em <b>todo</b> clipe do Muse.",
     ["Barba curta branca e cinza, bem aparada; bigode", "Cabelo grisalho curto sob o chapéu",
      "Olhos castanhos com marcas de riso; pele morena de sol", "Sorriso confiante e maroto"]),
    ("02_corpo_figurino", "Corpo e figurino", "Anexar em todo clipe em que o corpo aparece.",
     ["Chapéu de palha natural, gasto, faixa preta fina", "Camisa jeans azul-clara desbotada, toda aberta",
      "Mangas dobradas até o cotovelo", "Calça jeans desbotada; cinto de couro marrom com fivela oval",
      "Anel de prata na mão <b>direita</b>", "Físico: ombros largos, peito e abdômen definidos, postura reta"]),
    ("03_expressoes", "Folha de expressões", "Consulta de atuação. Anexar só quando o Muse errar a expressão.",
     ["Gancho: concentrado, sobrancelha erguida", "Promessa: olho na lente, sorriso de canto",
      "Segredo: olha para os lados, inclina, piscadela", "CTA: sorriso aberto, gesto de \"vem cá\""]),
    ("04_maos", "Mãos", "Anexar nos closes de mão e no plano de cima (ex.: M3b).",
     ["Mãos grossas de quem trabalha na roça", "Unhas curtas e limpas", "Anel de prata na mão direita",
      "Cinco dedos; o objeto não troca de mão no meio do clipe"]),
    ("05_plano_padrao", "Plano padrão (médio)", "Anexar em todo clipe de fala: é o enquadramento da série.",
     ["Da cintura para cima, atrás da mesa", "Rosto no terço de cima; mesa e copo na frente",
      "Seu Tião no centro-esquerda; copo/liquidificador à direita", "Luz do sol vindo da esquerda"]),
    ("06_cenario_varanda", "Cenário C1: mesa do sítio (principal)", "Fala, preparo e CTA. Anexar como cena.",
     ["Mesa rústica de madeira clara envelhecida, ao ar livre", "Fundo: paiol/galpão de madeira, cerca, verde desfocado",
      "Manhã de sol, luz da esquerda"]),
    ("07_cenario_cima", "Cenário de cima (top-down)", "Plano de receita só com as mãos (R2). Anexar com 04_maos.",
     ["Câmera a 90°, apontada para baixo", "Liquidificador, copo, tábua redonda, faca, moringa, pano xadrez",
      "Sombras para a direita (sol da esquerda)"]),
    ("08_cenario_fogao", "Cenário C2: cozinha do fogão a lenha", "Chás e bebidas quentes (pilar B).",
     ["Fogão a lenha aceso, panelas de ferro e barro", "Chaleira esmaltada, réstia de alho, janela",
      "Fim de tarde, luz quente da janela à esquerda"]),
    ("09_cenario_horta", "Cenário C3: horta", "Gancho colhendo o ingrediente.",
     ["Canteiros, pé de limão, bananeira ao fundo", "Sol da manhã"]),
    ("11_cenario_varanda_banco", "Cenário C4: varanda do banco", "Servir, tomar, CTA. Troca de cenário depois da cozinha.",
     ["Casa caiada com janelas azuis, banco comprido de madeira, rede listrada", "Gerânios vermelhos em vasos de barro",
      "Pasto e morros ao fundo, sol da manhã pela esquerda"]),
    ("12_objetos_cha", "Kit do chá (objetos)", "Anexar em todo clipe de preparo: mantém os objetos iguais.",
     ["Chaleira de ferro preta; caneca esmaltada branca de borda azul", "Panelinha esmaltada branca com tampa; coador de pano",
      "Pau de canela, cravos na tigelinha de madeira, laranja e casca em espiral, moringa de barro"]),
    ("13_cenario_bancada_janela", "Cenário C5: bancada da janela", "Detalhes bonitos com contraluz (caneca, vapor, laranja).",
     ["Bancada de madeira sob a janela aberta", "Fogão a lenha à direita; réstia de alho e ervas penduradas",
      "Raios de sol entrando pela esquerda"]),
    ("14_cenario_cozinha_mesa", "Cenário C6: cozinha da mesa (apresentador)", "Estilo apresentador + POV: gancho, reação e CTA de frente pra lente.",
     ["Mesa de madeira clara; armários verdes; filtro de barro na prateleira", "Pia esmaltada, pano xadrez; fogão a lenha com chaleira preta à direita",
      "Janela à esquerda, luz suave da manhã; liquidificador e fruteira na mesa"]),
    ("15_cenario_mesa_cima", "Cenário C7: mesa vista de cima (POV)", "Estilo apresentador + POV: preparo com as mãos dele, um ingrediente por clipe.",
     ["Visto de cima, a borda de baixo é a borda da mesa (ponto de vista dele)", "Liquidificador à esquerda; tábua redonda no centro; jarra com gelo e copo à direita",
      "Pano xadrez vermelho; piso de lajota no topo; luz da esquerda"]),
    ("16_cenario_mesa_cima_mamao", "Cenário C7b: mesa de cima, kit da vitamina", "POV do post 03: mamão, ameixa, aveia, linhaça.",
     ["Mesma mesa e mesmo liquidificador do C7", "Tábua com meio mamão e duas fatias; tigelinhas de aveia e ameixa; potinho de linhaça",
      "Jarra de água, copo alto, pano xadrez; luz da esquerda"]),
    ("10_retrato_perfil", "Foto de perfil", "Foto do Instagram. <b>Não</b> anexar no Muse.",
     ["Recorte redondo: rosto e chapéu centralizados"]),
]


def referencias():
    h = [Spacer(1, 18 * mm), P("Seu Tião", "capa"), P("Receitas sem Sermão", "sub"), Spacer(1, 3 * mm),
         P("Bíblia visual: referências para gerar no Muse", "sub"), Spacer(1, 8 * mm)]
    nomes = [f[0] for f in FICHAS]
    linhas = []
    for i in range(0, len(nomes), 5):
        g = nomes[i:i + 5] + [None] * (5 - len(nomes[i:i + 5]))
        linhas += [[foto(n, 31 * mm, 50 * mm) if n else '' for n in g], [P(n, 'leg') if n else '' for n in g]]
    t = Table(linhas, colWidths=[LARG / 5] * 5)
    t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    h += [t, Spacer(1, 8 * mm),
          caixa(P("<b>Como usar:</b> cada página mostra uma referência, quando anexá-la no Muse e o que conferir no "
                  "clipe gerado. No fim estão figurino, cores, objetos, expressões, gestos, planos e movimentos de "
                  "câmera. Se um clipe sair com rosto, chapéu ou camisa diferente, refaça <b>só aquele clipe</b>.")),
          PageBreak()]

    # Identidade
    h += [P("Identidade: o que nunca muda", "h1"),
          tabela([["Item", "Regra"],
                  ["Nome", "Seu Tião (Sebastião), 62 anos, parece ter 50. Criado no sítio."],
                  ["Marca visual", "Chapéu de palha + camisa jeans azul-clara aberta. Nunca trocar."],
                  ["Autoridade", "Tradição do sítio e o próprio corpo. Nunca jaleco, diploma, \"doutor\" ou \"médico\"."],
                  ["Continuidade", "Anel de prata na mão direita; copo e liquidificador sempre à direita da mesa; "
                                   "luz sempre da esquerda."],
                  ["Personalidade", "Confiante, brincalhão, maroto, carinhoso. Nunca dá bronca, nunca dá medo."],
                  ["Proibido na imagem", "Outras pessoas, bandeiras, logos, rótulos legíveis, texto na tela, "
                                         "antes/depois no corpo de alguém, nudez além do figurino."]],
                 [38 * mm, LARG - 38 * mm], fonte=9.5),
          Spacer(1, 5 * mm), P("Paleta da marca", "h2")]
    cores = [("#F2C230", "Amarelo-palha", "palavra falada na legenda"), ("#B3262E", "Vermelho", "selo do CTA"),
             ("#7FA7C9", "Azul jeans", "camisa"), ("#C9A86A", "Palha", "chapéu"), ("#2B2118", "Tinta", "contorno")]
    amostras = Table([[""] * 5, [P(f"<b>{n}</b><br/>{c}<br/>{u}", "leg") for c, n, u in cores]],
                     colWidths=[LARG / 5] * 5, rowHeights=[14 * mm, None])
    amostras.setStyle(TableStyle([("BACKGROUND", (i, 0), (i, 0), colors.HexColor(c)) for i, (c, _, _) in
                                  enumerate(cores)] + [("LINEBEFORE", (1, 0), (-1, 0), 4, colors.white)]))
    h += [amostras, Spacer(1, 5 * mm), P("Objetos fixos de cena", "h2"),
          P("Liquidificador de vidro com base metálica · copo americano e copo alto · moringa de barro · caneca "
            "esmaltada · colher de pau · tábua redonda · faca de cabo de madeira · pano de prato xadrez vermelho."),
          Spacer(1, 4 * mm), P("Âncora de aparência (já vai dentro de todo prompt)", "h2"),
          caixa(P(escape("Seu Tião: Brazilian countryside man, 62 years old but looks younger, very fit and athletic "
                         "for his age (broad shoulders, defined chest and arms, firm abdomen, upright posture), warm "
                         "sun-tanned light-brown skin with sun lines, short salt-and-pepper hair, neat short "
                         "white-and-gray beard and mustache, bright brown eyes with laugh lines, confident playful "
                         "smile. Signature outfit: worn natural straw hat with a thin black band, light-blue faded "
                         "denim work shirt worn fully unbuttoned and open, sleeves rolled to the elbows, faded blue "
                         "jeans, brown leather belt with a simple oval buckle. Silver ring on his right hand."), "mono")),
          PageBreak()]

    # Uma ficha por imagem
    for nome, titulo, uso, conferir in FICHAS:
        h += [P(f"<font color='#8A7B66'>{nome}.png</font> · <b>{titulo}</b>", "h1"),
              caixa(P(f"<b>Quando usar:</b> {uso}"), colors.HexColor("#FBF3D6")), Spacer(1, 3 * mm),
              foto(nome, LARG, 175 * mm), Spacer(1, 3 * mm), P("O que conferir no clipe", "h2"),
              P(" · ".join(conferir)), PageBreak()]

    # Atuação, gestos, planos e câmera
    h += [P("Atuação: expressão por momento do Reel", "h1"),
          tabela([["Momento", "Expressão (sempre boca fechada: ele é o narrador)", "Gesto"],
                  ["Gancho", "Não aparece ou aparece de longe: o detalhe bonito é a estrela", "Mão na chaleira, vapor"],
                  ["Apresentação", "Olho na lente, sorriso de boca fechada", "Aceno curto; abre a mão para a cozinha"],
                  ["Receita", "Concentrado, olha a panela; volta à lente e aprova", "Mostra o ingrediente; mexe com a colher de pau"],
                  ["Segredo", "Olha para os lados, sobrancelha erguida, sorriso maroto", "Inclina para a câmera com o ingrediente ao lado do rosto"],
                  ["Servir", "Olhos fechados de satisfação no gole", "Sopra a caneca, toma um gole, olha o pasto"],
                  ["CTA", "Sorriso aberto de boca fechada, piscadela", "Brinde com a caneca, toca a aba do chapéu, aponta para a câmera (\"segue aí\")"]],
                 [32 * mm, 70 * mm, LARG - 102 * mm]),
          Spacer(1, 4 * mm), foto("03_expressoes", LARG, 110 * mm), PageBreak(),
          P("Planos: a ordem que conta a receita", "h1"),
          tabela([["Plano", "Enquadramento", "Para quê", "Clipe"],
                  ["Aberto", "Casa, varanda, pasto: situa o lugar", "Abertura e troca de cenário", "I1, I9"],
                  ["Médio", "Cintura para cima, rosto no terço de cima", "Apresentação, CTA", "C2, C7"],
                  ["Médio-close", "Peito para cima, objeto ao lado do rosto", "Segredo, reação", "C5, I5"],
                  ["Detalhe", "Mãos e objeto, frontal ou 30–45°", "Ingrediente entrando, líquido, fogo", "C3, I3, I7, I8"],
                  ["Macro / de cima", "Bem perto: vapor, respingo, casca, fervura", "Planos que prendem o olho", "C1, C4, I2, I4, I6, I10"]],
                 [24 * mm, 64 * mm, 60 * mm, LARG - 148 * mm]),
          Spacer(1, 3 * mm),
          P("Alternar escala a cada plano (aberto → detalhe → médio → macro…). Nunca dois planos seguidos com a mesma escala e o mesmo ângulo."),
          P("Ângulo: lente na altura do peito/olhos (1,3–1,6 m), lente de 35–50 mm. Nada de câmera muito baixa ou muito "
            "alta no rosto. Eixo: Seu Tião no centro-esquerda, copo à direita, em todos os clipes do vídeo."),
          Spacer(1, 3 * mm), P("Movimentos de câmera (pedir no Muse)", "h1"),
          tabela([["Movimento", "Quando", "Frase para o prompt"],
                  ["Aproximação lenta (padrão)", "Promessa, segredo, CTA",
                   "slow gentle push-in toward his face, about 8% closer over the clip"],
                  ["Recuo para revelar", "Gancho que revela a metáfora ou o copo pronto",
                   "starts on a close-up of the {object} and slowly pulls back to reveal him behind the table"],
                  ["Celular quase parado", "Detalhe e de cima",
                   "handheld smartphone, almost static, very subtle natural sway"],
                  ["Acompanhar o gesto", "Ingrediente entrando",
                   "the camera gently follows his hand down to the glass"]],
                 [38 * mm, 44 * mm, LARG - 82 * mm]),
          Spacer(1, 3 * mm),
          caixa(P("<b>Nunca pedir:</b> giro, drone, zoom rápido, rotação (o Muse troca o rosto). Transições, "
                  "congelamentos e textos são feitos na montagem, não no Muse."))]
    montar(SAIDA / "Seu-Tiao_Referencias-Visuais.pdf", "Referências visuais", h)


# --------------------------------------------------------------------------------------------- comandos do Muse
PLANOS = {"G1": "Gancho (metáfora)", "G2": "Gancho (copo)", "G3": "Gancho (segredo)", "P": "Promessa",
          "R1": "Receita (rosto)", "R2": "Receita (de cima)", "S": "Segredo", "C": "CTA", "B": "Brinde"}


def _clipes(post):
    import prompts_muse
    post = Path(post).resolve()
    p, _, lista = prompts_muse.clipes(post)
    durs = json.loads((post / "audio" / "duracoes.json").read_text()) if (post / "audio" / "duracoes.json").exists() else {}
    return post, p, lista, durs


def _miniaturas(c, larg=28 * mm, alt=44 * mm):
    itens = ([("QUADRO INICIAL " + c["id"], c["quadro"])] if c["quadro"] else []) + [(a, a) for a in c["anexos"]]
    t = Table([[foto(x, larg, alt) for _, x in itens], [P(n, "leg") for n, _ in itens]],
              colWidths=[larg + 3 * mm] * len(itens), hAlign="LEFT")
    t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
                           ("BOX", (0, 0), (0, 1), 1.2, VERMELHO) if c["quadro"] else ("ALIGN", (0, 0), (0, 0), "CENTER")]))
    return t


def comandos(post):
    post, p, lista, _ = _clipes(post)
    total = sum(c["n"] for c in lista)
    h = [P(f"Comandos do Muse · Post {post.name}", "h1"), P(f"<b>{escape(p['tema'])}</b> · formato <b>narrador</b> · "
                                                          f"{len(lista)} clipes · {total} s gerados no Muse"),
         Spacer(1, 3 * mm), P("Passo a passo", "h2")]
    passos = ["Um clipe por vez, na ordem que quiser (não há limite: dá para gerar de novo e alternar versões).",
              "Anexe <b>primeiro o QUADRO INICIAL</b> (borda vermelha; está em <i>posts/" + post.name + "/quadros/</i>) "
              "e depois as referências da linha de anexos. O Muse começa o vídeo nesse quadro.",
              "Copie a caixa cinza <b>inteira</b> e cole como prompt. Duração: a do título (máximo 10 s).",
              "Ele <b>não fala</b> no vídeo: a narração do Seu Tião entra por cima na montagem. Se a boca mexer como se "
              "falasse, gere de novo.",
              "Salve com o nome do clipe (<b>C1.mp4, I1.mp4…</b>) e me mande. Versões extras: <b>C1b.mp4</b>, <b>C1c.mp4</b>."]
    h += [P(f"{i}. {t}") for i, t in enumerate(passos, 1)]
    if p.get("grupos"):
        h += [Spacer(1, 3 * mm), P("Grupos de cenas", "h2")] + [P(f"<b>{g}</b> · {escape(t)}") for g, t in p["grupos"].items()]
    h += [Spacer(1, 3 * mm), P("Lista de clipes (por grupo)" if p.get("grupos") else "Lista de clipes (ordem de edição)", "h2"),
          tabela([["Clipe", "Dur.", "Plano", "O que acontece", "Narração por cima"]] +
                 [[f"<b>{c['id']}</b>", f"{c['n']} s", escape(str(c["plano_nome"])), escape(c["resumo"]),
                   escape(c["fala"]) if c["fala"] else "<i>(apoio)</i>"] for c in lista],
                 [12 * mm, 11 * mm, 19 * mm, LARG - 102 * mm, 60 * mm], fonte=7.8),
          PageBreak()]
    for c in lista:
        fala = (f"<b>Narração por cima</b> (não é dublagem): \"{escape(c['fala'])}\"" if c["fala"]
                else "<b>Plano de apoio</b>: entra intercalado, por baixo da narração")
        prompt = escape(c["prompt"]).replace("\n\n", "<br/><br/>").replace("\n", " ")
        h += [KeepTogether([
            P(f"{c['id']} · {c['n']} s · {escape(str(c['plano_nome']))}", "h1"), P(escape(c["resumo"])), Spacer(1, 2 * mm),
            caixa(P(fala), colors.HexColor("#FBF3D6")), Spacer(1, 3 * mm),
            P("Anexos (nesta ordem; o 1º é o quadro inicial)", "h2"), _miniaturas(c), Spacer(1, 3 * mm),
            P("Prompt (copiar a caixa inteira)", "h2"), caixa(P(prompt, "mono"))]), PageBreak()]
    h += [P("Conferência de cada clipe antes de me mandar", "h1")]
    h += [P(f"☐ {t}") for t in [
        "Começa no quadro inicial (mesmo enquadramento e luz), sem pulo de câmera.",
        "Rosto igual ao 01_rosto_base; chapéu com faixa preta; camisa jeans azul-clara aberta.",
        "Anel de prata na mão direita; mãos com cinco dedos; objeto não troca de mão.",
        "Boca fechada (ou sorriso de boca fechada) o clipe inteiro.",
        p.get("doc", {}).get("checklist_objetos", "Objetos do kit do chá iguais (chaleira de ferro, caneca branca de borda azul, panelinha esmaltada)."),
        "Sem texto, rótulo legível ou outra pessoa no quadro. Planos 'sem pessoas' sem ninguém."]]
    so = os.environ.get("SO_CLIPES", "").split()
    montar(SAIDA / f"Seu-Tiao_Comandos-Muse_{post.name}{('_correcao-' + '-'.join(so)) if so else ''}.pdf", f"Comandos do Muse · {post.name}", h)


def biblia_video(post):
    post, p, lista, durs = _clipes(post)
    falas = [(c["id"], c["fala"], durs.get(next(x["fala"]["id"] for x in p["clipes"] if x["id"] == c["id"]))) for c in lista if c["fala"]]
    total_voz = sum(d or 0 for _, _, d in falas)
    doc = p.get("doc", {})
    h = [P(f"Bíblia do vídeo · {post.name}", "h1"), P(f"<b>{escape(p['tema'])}</b>"),
         caixa(P(doc.get("formato", "<b>Formato narrador:</b> Seu Tião narra em off; no vídeo ele atua de boca fechada. Receita completa no "
                 "vídeo. CTA = curtir e seguir. Só sons do que se vê; transições mínimas (corte no gesto; uma fusão na "
                 "troca de cenário)."))),
         Spacer(1, 3 * mm), P("Roteiro da narração (voz Iapetus, conferida)", "h2"),
         tabela([["#", "Sobre o plano", "Texto", "Duração"]] +
                [[str(i), cid, escape(t), f"{d:.1f} s" if d else "—"] for i, (cid, t, d) in enumerate(falas, 1)] +
                [["", "", "<b>Total de voz</b>", f"<b>{total_voz:.1f} s</b>"]],
                [8 * mm, 22 * mm, LARG - 52 * mm, 22 * mm]),
         Spacer(1, 3 * mm), P("Receita (como aparece na tela)", "h2"),
         P(escape(p["receita"]) if p.get("receita") else " → ".join(escape(x["texto"]) for x in p.get("tela", []) if x["tipo"] == "etiqueta")),
         Spacer(1, 3 * mm), P("Cenários e continuidade", "h2"),
         tabela([["Bloco", "Cenário", "Continuidade"]] + doc["continuidade"], [26 * mm, 42 * mm, LARG - 68 * mm]) if doc.get("continuidade") else
         tabela([["Bloco", "Cenário", "Continuidade"],
                 ["Gancho", "Bancada da janela (13)", "Caneca branca de borda azul à direita da chaleira; contraluz da janela"],
                 ["Receita", "Fogão a lenha (08)", "Panelinha esmaltada sempre no centro do fogão; fogo aceso; luz da esquerda"],
                 ["Segredo", "Fogão a lenha (08)", "Casca de laranja em espiral na mão direita; tampa na esquerda"],
                 ["Servir + CTA", "Varanda do banco (11)", "Caneca na mão; rede e gerânios atrás; pasto ao fundo"]],
                [26 * mm, 42 * mm, LARG - 68 * mm]),
         PageBreak(), P("Storyboard: quadros iniciais na ordem de edição", "h1")]
    cel = []
    for c in lista:
        cel.append([foto(c["quadro"], 30 * mm, 50 * mm) if c["quadro"] else "", P(f"<b>{c['id']}</b> · {c['n']} s", "leg"),
                    P(escape(c["resumo"][:90]), "leg")])
    linhas = []
    for i in range(0, len(cel), 5):
        g = cel[i:i + 5] + [["", "", ""]] * (5 - len(cel[i:i + 5]))
        linhas += [[x[0] for x in g], [x[1] for x in g], [x[2] for x in g]]
    t = Table(linhas, colWidths=[LARG / 5] * 5)
    t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    h += [t, PageBreak(), P("Tela, som e transições", "h1"),
          tabela([["Plano", "Texto na tela", "Tipo"]] +
                 [[x.get("clipe", f"{x['t']:.1f} s" if x.get("t") else "montagem"), escape(x["texto"]), x["tipo"]] for x in p.get("tela", [])], [20 * mm, LARG - 50 * mm, 30 * mm]),
          Spacer(1, 3 * mm),
          P(doc["som"]) if doc.get("som") else P("<b>Som:</b> só diegético, no quadro do gesto (medido nos clipes): chá caindo na caneca, fogo de lenha (ambiente "
            "contínuo na cozinha), lenha entrando, água na panelinha, canela caindo, cravos, fervura, colher de pau, faca na "
            "laranja, tampa, chá no coador, gole, passarinhos (ambiente da varanda). Trilha de viola bem baixa (−28 dB). "
            "<b>Sem</b> pop, ding, whoosh."),
          P(doc["transicoes"]) if doc.get("transicoes") else P("<b>Transições:</b> corte seco no gesto dentro da cozinha; <b>uma fusão de 0,4 s</b> na troca cozinha → varanda "
            "(passagem do tempo do \"abafa dez minutos\"); fim em loop na caneca fumegando (I10 → volta ao C1)."),
          P(doc.get("ritmo", "<b>Ritmo:</b> planos de 2–4 s; a narração corre contínua por cima e atravessa os cortes.")),
          Spacer(1, 3 * mm), P("Legenda do post", "h2"), caixa(P(escape("".join(ch for ch in p.get("legenda_post", "") if ord(ch) < 0x2190 or ch == "❤")).replace("\n", "<br/>")))]
    montar(SAIDA / f"Seu-Tiao_Biblia-Video_{post.name}.pdf", f"Bíblia do vídeo · {post.name}", h)


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "tudo"
    if modo in ("referencias", "tudo"):
        referencias()
    alvo = sys.argv[2] if len(sys.argv) > 2 else PROJ / "posts" / "01-cha-canela"
    if modo in ("comandos", "tudo"):
        comandos(alvo)
    if modo in ("video", "tudo"):
        biblia_video(alvo)
