#!/usr/bin/env python3
"""Capa do Reel (1080x1920) com o título no padrão Seu Tião: Anton itálico, branco + linha de destaque amarela,
contorno preto grosso. O texto fica dentro do recorte 3:4 do feed (1080x1440 central). Também gera a prévia do feed.

  python3 scripts/capa.py <imagem-base> <saida.jpg> "LINHA 1" "LINHA DESTAQUE" ["LINHA 3"] [--desce=260]

--desce=N empurra a foto N px para baixo (o topo é completado com a própria foto desfocada), para o título
não cobrir o rosto quando ele está no terço de cima.

A última linha passada em CAIXA ALTA e com * no começo sai em amarelo (ex.: "*ACORDA O CORPO")."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

PROJ = Path(__file__).resolve().parent.parent
FONTE = PROJ / "assets" / "fontes" / "Anton-Regular.ttf"
MONT = PROJ / "assets" / "fontes" / "Montserrat-Black.ttf"
AMARELO, BRANCO, TINTA, VERMELHO, CREME = (242, 194, 48), (255, 255, 255), (20, 18, 23), (179, 38, 46), (250, 242, 222)
W, H = 1080, 1920
TOPO_FEED = (H - 1440) // 2  # 240: o feed mostra 1080x1440 central


def cobrir(img):
    r = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    x, y = (img.width - W) // 2, (img.height - H) // 2
    return img.crop((x, y, x + W, y + H))


def linha(txt, tam, cor, y, base):
    """Desenha uma linha centralizada em itálico (skew) com contorno; devolve a altura usada."""
    f = ImageFont.truetype(str(FONTE), tam)
    while f.getlength(txt) > W - 120 and tam > 40:
        tam -= 4; f = ImageFont.truetype(str(FONTE), tam)
    larg = int(f.getlength(txt)) + 80; alt = int(tam * 1.25) + 40
    camada = Image.new("RGBA", (larg, alt), (0, 0, 0, 0))
    ImageDraw.Draw(camada).text((40, 10), txt, font=f, fill=cor + (255,), stroke_width=max(6, tam // 14), stroke_fill=TINTA + (255,))
    k = 0.16  # itálico
    camada = camada.transform((larg + int(alt * k), alt), Image.AFFINE, (1, k, -alt * k, 0, 1, 0), Image.BICUBIC)
    sombra = Image.new("RGBA", camada.size, (0, 0, 0, 0)); sombra.putalpha(camada.split()[3].point(lambda a: int(a * 0.55)))
    sombra = sombra.filter(ImageFilter.GaussianBlur(10))
    x = (W - camada.width) // 2
    base.alpha_composite(sombra, (x + 6, y + 10)); base.alpha_composite(camada, (x, y))
    return int(tam * 1.12)


def capa(base_img, saida, linhas, selo="SEU TIÃO · RECEITA DO SÍTIO", desce=0):
    img = cobrir(Image.open(base_img).convert("RGB"))
    if desce:
        fundo = img.crop((0, 0, W, 200)).resize((W, desce + 200)).filter(ImageFilter.GaussianBlur(35))
        tela = Image.new("RGB", (W, H)); tela.paste(fundo, (0, 0))
        m = Image.new("L", (1, H - desce)); suave = 220  # a foto entra com degradê, sem emenda reta
        [m.putpixel((0, y), int(255 * min(1, y / suave))) for y in range(H - desce)]
        tela.paste(img.crop((0, 0, W, H - desce)), (0, desce), m.resize((W, H - desce))); img = tela
    img = img.convert("RGBA")
    # degradê escuro suave no topo para o título ler em qualquer foto
    g = Image.new("L", (1, H)); [g.putpixel((0, y), int(150 * max(0, 1 - y / 900))) for y in range(H)]
    img.alpha_composite(Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [g.resize((W, H))]))
    y = TOPO_FEED + 10
    for t in linhas:
        destaque = t.startswith("*")
        y += linha(t.lstrip("*"), 168 if destaque else 112, AMARELO if destaque else BRANCO, y, img)
    # selo pequeno da marca, dentro do recorte do feed
    d = ImageDraw.Draw(img); f = ImageFont.truetype(str(MONT), 34)
    lw = int(f.getlength(selo)) + 56; x0 = (W - lw) // 2; y0 = TOPO_FEED + 1440 - 150
    d.rounded_rectangle((x0, y0, x0 + lw, y0 + 66), radius=22, fill=VERMELHO + (255,))
    d.text((W // 2, y0 + 33), selo, font=f, fill=CREME, anchor="mm")
    img = img.convert("RGB"); img.save(saida, quality=92)
    feed = img.crop((0, TOPO_FEED, W, TOPO_FEED + 1440))
    feed.save(str(saida).replace(".jpg", "-feed.jpg"), quality=90)
    return saida


if __name__ == "__main__":
    op = [a for a in sys.argv[3:] if a.startswith("--desce=")]
    txt = [a for a in sys.argv[3:] if not a.startswith("--desce=")]
    print(capa(sys.argv[1], sys.argv[2], txt, desce=int(op[0].split("=")[1]) if op else 0))
