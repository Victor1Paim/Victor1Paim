#!/usr/bin/env python3
"""Gera os dois PDFs de apoio para quem produz no Muse:

  python3 scripts/documentos_apoio.py referencias              -> entregas/Seu-Tiao_Referencias-Visuais.pdf
  python3 scripts/documentos_apoio.py comandos posts/<post>    -> entregas/Seu-Tiao_Comandos-Muse_<post>.pdf
  python3 scripts/documentos_apoio.py tudo posts/<post>

Grátis (só reportlab + Pillow, sem API). Rodar de novo sempre que mudar a bíblia, uma imagem ou o post."""
import io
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
    im = Image.open(REF / f"{nome}.png").convert("RGB")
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
    ("10_retrato_perfil", "Foto de perfil", "Foto do Instagram. <b>Não</b> anexar no Muse.",
     ["Recorte redondo: rosto e chapéu centralizados"]),
]


def referencias():
    h = [Spacer(1, 18 * mm), P("Seu Tião", "capa"), P("Receitas sem Sermão", "sub"), Spacer(1, 3 * mm),
         P("Bíblia visual: referências para gerar no Muse", "sub"), Spacer(1, 8 * mm)]
    nomes = [f[0] for f in FICHAS]
    grade = [[foto(n, 33 * mm, 58 * mm) for n in nomes[i:i + 5]] for i in (0, 5)]
    leg = [[P(n, "leg") for n in nomes[i:i + 5]] for i in (0, 5)]
    t = Table([grade[0], leg[0], grade[1], leg[1]], colWidths=[LARG / 5] * 5)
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
          tabela([["Momento", "Expressão", "Gesto"],
                  ["Gancho (0–3 s)", "Concentrado na ação, sobrancelha erguida", "Mexe no objeto-metáfora; boca fechada"],
                  ["Promessa (3–6 s)", "Olho na lente, sorriso de canto", "Aceno curto de cabeça"],
                  ["Ingredientes", "Olha a mão, volta à lente a cada benefício", "Mostra o ingrediente perto do rosto"],
                  ["Segredo (20–25 s)", "Olha para os lados, voz baixa; piscadela", "Inclina para a câmera"],
                  ["CTA (25–30 s)", "Sorriso aberto", "Ajeita a aba do chapéu com dois dedos (assinatura), depois "
                                                      "\"vem cá\" com a mão"]],
                 [32 * mm, 70 * mm, LARG - 102 * mm]),
          Spacer(1, 4 * mm), foto("03_expressoes", LARG, 110 * mm), PageBreak(),
          P("Planos: a ordem que conta a receita", "h1"),
          tabela([["Plano", "Enquadramento", "Para quê", "Clipe"],
                  ["Médio", "Cintura para cima, atrás da mesa, rosto no terço de cima", "Fala, promessa, CTA", "M2, M5"],
                  ["Médio-close", "Peito para cima, objeto ao lado do rosto", "Segredo, reação, piscadela", "M4"],
                  ["Detalhe", "Mãos e copo, frontal ou 30–45°", "Ingrediente entrando, líquido, cor", "M3"],
                  ["De cima", "Mesa vista de cima, mãos entrando no quadro", "Preparo, ingredientes lado a lado", "M3b"],
                  ["Gancho", "Médio com o objeto-metáfora na frente", "Transformação (açúcar derretendo)", "M1"]],
                 [24 * mm, 64 * mm, 60 * mm, LARG - 148 * mm]),
          Spacer(1, 3 * mm),
          P("Sequência: <b>gancho → médio → detalhe/de cima → médio-close → médio</b>. Nunca dois planos seguidos com a "
            "mesma escala e o mesmo ângulo."),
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


def comandos(post):
    import prompts_muse
    post = Path(post).resolve()
    p, _, lista = prompts_muse.clipes(post)
    total = sum(c["n"] for c in lista)
    h = [P(f"Comandos do Muse · Post {post.name}", "h1"), P(f"<b>{escape(p['tema'])}</b> · palavra do CTA: "
                                                          f"<b>{p['palavra']}</b> · {len(lista)} clipes · "
                                                          f"{total} s gerados no Muse"),
         Spacer(1, 3 * mm), P("Passo a passo", "h2")]
    passos = ["Abra um clipe por vez (M1, M2…). Anexe <b>exatamente</b> as imagens da linha \"Anexos\" "
              "(estão em <i>persona/referencias/</i> e no PDF de referências).",
              "Copie a caixa cinza <b>inteira</b> (já tem o bloco fixo do Seu Tião + a cena) e cole como prompt.",
              "Ajuste a duração no Muse para o número de segundos do título do clipe (máximo 10 s).",
              "Gere. Confira com a lista do fim deste PDF. Se rosto, chapéu, camisa ou mãos saírem errados, "
              "gere de novo <b>só esse clipe</b>.",
              f"Salve como <b>M1.mp4, M2.mp4…</b> (mesmo nome do título) e mande para mim, ou coloque em "
              f"<i>posts/{post.name}/cenas/</i>. O áudio do Muse é descartado: a voz (Iapetus) já está pronta e "
              f"conferida."]
    h += [P(f"{i}. {t}") for i, t in enumerate(passos, 1)]
    h += [Spacer(1, 3 * mm), P("Por que o tempo de boca importa", "h2"),
          P("Cada clipe começa com <b>1 s quase parado</b> (é cortado na montagem). A boca mexe só no intervalo "
            "indicado (ex.: de 1,0 s a 5,9 s), que vem da duração real da voz gravada. Assim a dublagem encaixa sem "
            "boca mexendo sem som. O último meio segundo fica quase parado para o corte ficar limpo."),
          Spacer(1, 3 * mm), P("Resumo dos clipes", "h2"),
          tabela([["Clipe", "Dur.", "Plano", "O que acontece", "Boca"]] +
                 [[f"<b>{c['id']}</b>", f"{c['n']} s", PLANOS.get(c["plano"], c["plano"]), escape(c["resumo"]),
                   (f"{1.0:.1f}–{c['boca']:.1f} s" if c["boca"] else ("voz em off" if c["fala"] else "fechada"))]
                  for c in lista],
                 [14 * mm, 12 * mm, 28 * mm, LARG - 82 * mm, 28 * mm]),
          PageBreak()]

    for c in lista:
        thumbs = [[foto(a, 30 * mm, 46 * mm) for a in c["anexos"]], [P(a, "leg") for a in c["anexos"]]]
        tt = Table(thumbs, colWidths=[34 * mm] * len(c["anexos"]), hAlign="LEFT")
        tt.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "BOTTOM")]))
        if c["fala"]:
            boca = (f"boca mexe de <b>1,0 s a {c['boca']:.1f} s</b>".replace(".", ",") if c["boca"]
                    else "<b>voz em off</b>: o rosto não aparece")
            fala = (f"<b>Fala dublada</b> ({c['dur_fala']:.2f} s): \"{escape(c['fala'])}\" · {boca}")
        else:
            fala = "<b>Sem fala</b> · boca fechada o clipe inteiro"
        prompt = escape(c["prompt"]).replace("\n\n", "<br/><br/>").replace("\n", " ")
        h += [KeepTogether([
            P(f"{c['id']} · {c['n']} s · {PLANOS.get(c['plano'], c['plano'])}", "h1"),
            P(escape(c["resumo"])), Spacer(1, 2 * mm),
            caixa(P(fala), colors.HexColor("#FBF3D6")), Spacer(1, 3 * mm),
            P("Anexos (nesta ordem)", "h2"), tt, Spacer(1, 3 * mm),
            P("Prompt (copiar a caixa inteira)", "h2"), caixa(P(prompt, "mono"))]), PageBreak()]

    h += [P("Conferência de cada clipe antes de me mandar", "h1")]
    h += [P(f"☐ {t}") for t in [
        "Rosto igual ao 01_rosto_base (barba, olhos, idade aparente).",
        "Chapéu de palha com faixa preta; camisa jeans azul-clara aberta; mangas no cotovelo.",
        "Anel de prata na mão direita; mãos com cinco dedos; objeto não troca de mão.",
        "Copo/liquidificador à direita da mesa; luz vindo da esquerda.",
        "Primeiro segundo quase parado; boca fechada antes de 1,0 s.",
        "Boca mexendo só no intervalo indicado; clipe sem fala com a boca fechada.",
        "Sem texto, legenda, logo, rótulo legível ou outra pessoa no quadro.",
        "Câmera sem giro e sem zoom rápido."]]
    h += [Spacer(1, 6 * mm), P("Planos-modelo para os próximos posts", "h1"),
          P("Frases em inglês que vão depois do bloco fixo. Eu monto os prompts completos de cada post; esta tabela é "
            "só para consulta."),
          tabela([["Plano", "Comando"],
                  ["Gancho metáfora", "Medium shot at the rustic farm table. He slowly pours {ingredient} over "
                                      "{metaphor object}; the object visibly {transformation} as it touches it. He "
                                      "watches with a raised eyebrow. Mouth closed. Static camera."],
                  ["Gancho copo", "Close-up of the table: his hand pours a vivid {color} juice into a tall glass, "
                                  "whole {ingredients} beside it. Slow push-in. No face needed."],
                  ["Promessa", "Medium shot behind the table, he looks straight into the lens and talks from 1.0s to "
                               "{t}s, confident, small nod; then a proud smile."],
                  ["Receita rosto", "Medium shot, he picks up {ingredient} and shows it to the camera while talking "
                                    "from 1.0s to {t}s, then drops it into the blender."],
                  ["Receita de cima", "Top-down shot of the farm table: his hands add {ingredient 1}, then "
                                      "{ingredient 2}, into the glass blender, steady and unhurried. No face."],
                  ["Segredo", "Medium close-up, he looks left and right as if someone could hear, leans in and talks "
                              "from 1.0s to {t}s in a low confidential way, holding {secret ingredient}; then winks."],
                  ["CTA", "Medium shot, he adjusts the brim of his straw hat with two fingers, smiles widely and talks "
                          "from 1.0s to {t}s with a come-here hand gesture toward the camera."],
                  ["Brinde", "Medium shot, he raises the full glass toward the camera, drinks a sip, satisfied face. "
                             "Mouth closed after."]],
                 [30 * mm, LARG - 30 * mm], fonte=8.2)]
    montar(SAIDA / f"Seu-Tiao_Comandos-Muse_{post.name}.pdf", f"Comandos do Muse · {post.name}", h)


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "tudo"
    if modo in ("referencias", "tudo"):
        referencias()
    if modo in ("comandos", "tudo"):
        comandos(sys.argv[2] if len(sys.argv) > 2 else PROJ / "posts" / "01-canela")
