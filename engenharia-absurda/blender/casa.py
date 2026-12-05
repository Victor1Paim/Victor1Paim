"""Casa da "grama sintética" (Fortaleza, 2005) e o quarto com o poço.

Uso (PC):     blender --background --python engenharia-absurda/blender/casa.py [-- --sem-render]
Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/casa.py [--sem-render]
Saídas: video/public/modelos/casa.glb · blender/casa-blender.png

Dois nós independentes no glTF (o pipeline usa cada um num cenário):
  casa    fachada 12 × 10 m, origem no centro do piso, frente para +Y do Blender (−Z do three), calçada e rolos de grama.
          placa_face: retângulo com UV 0..1 em branco, o pipeline pinta "GRAMA SINTÉTICA".
  quarto  interior 8 × 7 m, origem no centro do poço (1 × 1 m), fundo em +Y (−Z do three), frente aberta.
          quarto_teto (sem sombra no pipeline) e sacos (só na parte 2) são filhos que o pipeline liga/desliga.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

import comum as C  # noqa: E402

PNG = os.path.join(C.AQUI, "casa-blender.png")
random.seed(2005)
cena = C.cena_limpa()

CX, CY, H = 6.0, 5.0, 3.2       # meia largura, meia profundidade, altura das paredes
CUME = 4.7


# ---------------------------------------------------------------- texturas
def tex_reboco(n=512, cor=("#efd88f", "#ead28a", "#f2dd99", "#e5cc82"), barrado="#5f8a6b", alt=3.2, h_barrado=0.6, semente=13):
    """Tile = alt × alt metros; faixa de barrado embaixo; descascados e manchas de chuva."""
    rng = np.random.default_rng(semente)
    img = C.manchado(n, cor, rng, fino=0.08)
    hb = int(n * h_barrado / alt)
    bar = C.manchado(n, (barrado, barrado, "#6a957a", "#557f61"), rng, fino=0.06)
    img[n - hb:] = bar[n - hb:]
    img[n - hb - 3:n - hb] = C.hexrgb("#3d5a45")
    # descascados (reboco cru aparecendo)
    C.discos(img, rng, 9, 6, 16, C.hexrgb("#d7c6a0"), contorno=C.hexrgb("#b8a47c"), achatar=0.6)
    # escorridos de chuva vindos de cima
    for _ in range(14):
        x = rng.integers(n)
        comp = rng.integers(n // 8, n // 3)
        img[:comp, x:x + rng.integers(2, 5)] *= 0.92
    return img


def tex_telha(n=512):
    """Telha cerâmica capa-canal: 0,25 m entre canais, 0,4 m por fiada (tile = 1 × 1,2 m)."""
    rng = np.random.default_rng(17)
    img = np.zeros((n, n, 3))
    yy, xx = np.mgrid[0:n, 0:n] / n
    canal = (xx * 4) % 1.0                     # 4 canais por tile
    fiada = (yy * 3) % 1.0                     # 3 fiadas por tile
    luz = 0.75 + 0.35 * np.sin(canal * math.pi)      # telha abaulada
    base = C.manchado(n, ("#c8643a", "#bd5a33", "#d06f43", "#b5532f"), rng, fino=0.1)
    img = base * luz[..., None]
    img[fiada > 0.93] *= 0.55                 # sombra da sobreposição da fiada
    img[(canal < 0.035) | (canal > 0.965)] = C.hexrgb("#6e2e1a")
    C.discos(img, rng, 25, 3, 9, C.hexrgb("#7d6a4a"))   # limo / manchas
    return img


def tex_calcada(n=512):
    rng = np.random.default_rng(19)
    return C.tex_concreto(n, semente=19, juntas=2, tons=("#b9b4a8", "#c1bcb0", "#b2ada0", "#c8c3b6"))


def tex_grama(n=256):
    rng = np.random.default_rng(23)
    img = C.manchado(n, ("#3f9a3e", "#47a845", "#368c36", "#4fb24c"), rng, fino=0.25)
    for _ in range(900):                      # fios
        x, y = rng.integers(n), rng.integers(n)
        l = rng.integers(4, 12)
        img[y:y + l, x] = C.hexrgb("#6fcf62") if rng.random() < 0.5 else C.hexrgb("#2b7a2c")
    return img


def tex_espiral(n=256):
    yy, xx = np.mgrid[0:n, 0:n] / n - 0.5
    r = np.sqrt(xx * xx + yy * yy) * 2
    a = np.arctan2(yy, xx) / (2 * math.pi)
    img = np.ones((n, n, 3)) * np.array(C.hexrgb("#3f9a3e"))
    img[((r * 9 + a) % 1.0) < 0.18] = C.hexrgb("#1f5a22")       # espiral do rolo
    img[r > 0.97] = C.hexrgb("#1f5a22")
    img[r < 0.14] = C.hexrgb("#c9b48a")                         # tubo de papelão no meio
    return img


def tex_taco(n=512):
    """Taco em 'cesto': tile 0,6 m com 4 quadrados de 3 tacos alternando a direção."""
    rng = np.random.default_rng(29)
    img = np.zeros((n, n, 3))
    q = n // 2
    tons = [C.hexrgb(c) for c in ("#a8703c", "#b57d46", "#9a6434", "#bd8750", "#a26a38")]
    for qi in range(2):
        for qj in range(2):
            vert = (qi + qj) % 2 == 0
            for k in range(3):
                t = np.array(tons[rng.integers(len(tons))])
                a, b = k * q // 3, (k + 1) * q // 3
                if vert:
                    blk = img[qj * q:(qj + 1) * q, qi * q + a:qi * q + b]
                else:
                    blk = img[qj * q + a:qj * q + b, qi * q:(qi + 1) * q]
                blk[:] = t
                blk *= (0.93 + 0.1 * rng.random(blk.shape[:2]))[..., None] ** 0.3
                blk[:2] = blk[:, :2] = C.hexrgb("#5a3a1e")
    return img


def tex_sacos(n=256):
    rng = np.random.default_rng(37)
    img = C.manchado(n, ("#e9e4d6", "#e2dccb", "#efeadd"), rng, fino=0.05)
    yy, xx = np.mgrid[0:n, 0:n]
    img[(xx % 6) < 1] *= 0.9
    img[(yy % 6) < 1] *= 0.9
    img[(yy > n * 0.42) & (yy < n * 0.5)] = C.hexrgb("#3f6aa8")   # faixa azul da ráfia
    return img


M_REBOCO = C.material("casaReboco", imagem_=C.imagem("casa_reboco", tex_reboco()))
M_REBOCO_INT = C.material("quartoParede", imagem_=C.imagem("quarto_parede", tex_reboco(
    cor=("#c3cfa6", "#bccaa0", "#c9d4ad", "#b4c299"), barrado="#8a9a72", alt=3.0, h_barrado=0.0, semente=41)))
M_TELHA = C.material("telha", imagem_=C.imagem("telha", tex_telha()))
M_CALCADA = C.material("calcada", imagem_=C.imagem("calcada", tex_calcada()))
M_MADEIRA = C.material("madeiraPorta", imagem_=C.imagem("madeira_porta", C.tex_madeira(256, base="#7a4a2a", claro="#8a5834", escuro="#5a341c", semente=43)))
M_MADEIRA_CLARA = C.material("madeiraEscada", imagem_=C.imagem("madeira_escada", C.tex_madeira(256, semente=47)))
M_FERRO = C.material("grade", cor="#2a2e33", rugosidade=0.6)
M_VIDRO = C.material("vidroEscuro", cor="#2e3a44", rugosidade=0.2)
M_PLACA_MOLD = C.material("placaMoldura", cor="#e9e6dc")
M_PLACA = C.material("placaFace", cor="#ffffff")
M_GRAMA = C.material("gramaRolo", imagem_=C.imagem("grama_rolo", tex_grama()))
M_ESPIRAL = C.material("gramaPonta", imagem_=C.imagem("grama_ponta", tex_espiral()))
M_TACO = C.material("taco", imagem_=C.imagem("taco", tex_taco()))
M_TERRA = C.material("terraQuarto", imagem_=C.imagem("terra_quarto", C.tex_terra(512, semente=51)))
M_ESCURO = C.material("fundoPoco", cor="#1a1410")
M_METAL = C.material("metalPa", cor="#8a8f99", rugosidade=0.5)
M_SACO = C.material("saco", imagem_=C.imagem("saco", tex_sacos()))
M_FIO = C.material("fioQuarto", cor="#1d1d24")
M_LAMP = C.material("lampadaQuarto", cor="#fff1b8", emissao="#ffe2a0", rugosidade=0.3)
M_BALDE = C.material("balde", cor="#2f6fb0", rugosidade=0.5)


def uv_parede(bm, alt):
    """U = coordenada horizontal / alt, V = z / alt (o barrado fica sempre embaixo)."""
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        horiz = 1 if abs(n.x) > abs(n.y) else 0
        for l in f.loops:
            co = l.vert.co
            if abs(n.z) > 0.7:
                l[uv].uv = (co.x / alt, co.y / alt)
            else:
                l[uv].uv = (co[horiz] / alt, co.z / alt)


def piso_com_furo(bm, x0, y0, x1, y1, furo, z0, z1):
    """Laje retangular com furo poligonal (lista de (x, y)), preenchida sem emendas."""
    for z, para_baixo in ((z1, False), (z0, True)):
        ext = [bm.verts.new((x, y, z)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        inn = [bm.verts.new((x, y, z)) for x, y in furo]
        arestas = [bm.edges.new((ext[i], ext[(i + 1) % 4])) for i in range(4)]
        arestas += [bm.edges.new((inn[i], inn[(i + 1) % len(inn)])) for i in range(len(inn))]
        r = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=arestas)
        for f in [g for g in r["geom"] if isinstance(g, bmesh.types.BMFace)]:
            f.normal_update()
            if (f.normal.z < 0) != para_baixo:
                f.normal_flip()
        if z == z1:
            topo, topo_i = ext, inn
        else:
            fundo, fundo_i = ext, inn
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((topo[j], topo[i], fundo[i], fundo[j]))
    for i in range(len(furo)):
        j = (i + 1) % len(furo)
        bm.faces.new((topo_i[i], topo_i[j], fundo_i[j], fundo_i[i]))
    bm.normal_update()


# ================================================================= CASA (fachada)
casa = C.vazio(cena, "casa")


def corpo():
    bm = bmesh.new()
    C.caixa(bm, (-CX, -CY, 0), (CX, CY, H))
    # oitões (empenas triangulares) nas laterais, com o cume ao longo de X
    for s in (-1, 1):
        x0, x1 = (s * CX - 0.0, s * CX - s * 0.15)
        tmp = bmesh.new()
        a = [tmp.verts.new((x0, -CY, H)), tmp.verts.new((x0, CY, H)), tmp.verts.new((x0, 0, CUME - 0.1))]
        b = [tmp.verts.new((x1, -CY, H)), tmp.verts.new((x1, CY, H)), tmp.verts.new((x1, 0, CUME - 0.1))]
        tmp.faces.new(a)
        tmp.faces.new(b[::-1])
        for i in range(3):
            j = (i + 1) % 3
            tmp.faces.new((a[i], b[i], b[j], a[j]))
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        C._junta(bm, tmp)
    uv_parede(bm, H)
    return C.objeto(cena, "paredes", bm, M_REBOCO, pai=casa, uv=False)


def telhado():
    bm = bmesh.new()
    beiral, esp = 0.5, 0.08
    for s in (-1, 1):   # duas águas: frente (+Y) e fundo (−Y)
        yb = s * (CY + beiral)
        zb = H - beiral * (CUME - H) / CY
        base = [(-CX - beiral, 0, CUME), (CX + beiral, 0, CUME), (CX + beiral, yb, zb), (-CX - beiral, yb, zb)]
        if s < 0:
            base = base[::-1]
        topo = [(x, y, z + esp) for x, y, z in base]
        C.prisma(bm, base, topo)
    # UV: U ao longo de X, V pela inclinação (metros)
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = (co.x, math.hypot(co.y, co.z - CUME) * 1.0 / 1.2)
    C.objeto(cena, "telhado", bm, M_TELHA, pai=casa, uv=False)
    bc = bmesh.new()
    C.cilindro(bc, (-CX - 0.55, 0, CUME + 0.08), (CX + 0.55, 0, CUME + 0.08), 0.13, 10)   # cumeeira
    C.objeto(cena, "cumeeira", bc, M_TELHA, pai=casa, uv=1.0)


def fachada():
    yf = CY
    bm = bmesh.new()   # porta e janelas (madeira) saindo 3 cm da parede
    C.caixa(bm, (-3.0, yf - 0.02, 0.0), (-1.9, yf + 0.04, 2.15), 0.01)                       # porta
    for k in range(3):
        C.caixa(bm, (-2.92, yf + 0.04, 0.15 + k * 0.68), (-1.98, yf + 0.06, 0.7 + k * 0.68), 0.008)  # almofadas
    C.caixa(bm, (-3.12, yf - 0.02, 0.0), (-1.78, yf + 0.07, 2.27), 0.0)                       # batente
    for x in (0.6, 3.4):
        C.caixa(bm, (x - 0.05, yf - 0.02, 0.95), (x + 1.35, yf + 0.06, 2.15), 0.0)             # marco
    batente = C.objeto(cena, "esquadrias", bm, M_MADEIRA, pai=casa)
    bv = bmesh.new()
    for x in (0.6, 3.4):
        C.caixa(bv, (x + 0.03, yf + 0.06, 1.03), (x + 1.27, yf + 0.075, 2.07))                # vidro escuro
    C.objeto(cena, "vidros", bv, M_VIDRO, pai=casa)
    bg = bmesh.new()   # grades de ferro na frente das janelas
    for x in (0.6, 3.4):
        for k in range(8):
            xx = x + 0.08 + k * 0.17
            C.cilindro(bg, (xx, yf + 0.14, 0.97), (xx, yf + 0.14, 2.13), 0.012, 6)
        for z in (1.02, 1.55, 2.08):
            C.caixa(bg, (x - 0.02, yf + 0.125, z - 0.015), (x + 1.32, yf + 0.155, z + 0.015))
        for k in range(4):   # chumbadores
            C.caixa(bg, (x - 0.02 + k * 0.44, yf, 2.07), (x + 0.01 + k * 0.44, yf + 0.14, 2.1))
    C.objeto(cena, "grades", bg, M_FERRO, pai=casa)
    # placa da fachada (em branco: o pipeline escreve) com moldura
    bp = bmesh.new()
    C.caixa(bp, (-3.6, yf, 2.32), (3.6, yf + 0.1, 3.1), 0.015)
    C.objeto(cena, "placa", bp, M_PLACA_MOLD, pai=casa)
    bf = bmesh.new()
    v = [bf.verts.new(p) for p in ((-3.5, yf + 0.11, 2.4), (3.5, yf + 0.11, 2.4), (3.5, yf + 0.11, 3.02), (-3.5, yf + 0.11, 3.02))]
    f = bf.faces.new(v)
    uv = bf.loops.layers.uv.verify()
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[uv].uv = c
    f.normal_update()
    if f.normal.y < 0:
        f.normal_flip()
    C.objeto(cena, "placa_face", bf, M_PLACA, pai=casa, uv=False)
    # medidor de luz e número (sem marcas)
    bm2 = bmesh.new()
    C.caixa(bm2, (5.0, yf, 1.3), (5.45, yf + 0.18, 1.85), 0.015)
    C.objeto(cena, "medidor", bm2, M_PLACA_MOLD, pai=casa)
    return batente


def calcada():
    bm = bmesh.new()
    C.caixa(bm, (-CX - 1.0, CY, 0.0), (CX + 1.0, CY + 2.6, 0.15))
    C.caixa(bm, (-3.15, CY, 0.15), (-1.75, CY + 0.45, 0.3), 0.01)    # degrau da porta
    C.objeto(cena, "calcada", bm, M_CALCADA, pai=casa, uv=0.5)
    bg = bmesh.new()
    C.caixa(bg, (-CX - 1.0, CY + 2.6, -0.05), (CX + 1.0, CY + 2.78, 0.17), 0.02)   # meio-fio
    C.objeto(cena, "meio_fio", bg, M_CALCADA, pai=casa, uv=0.7)


def ponta(bm, c, r, d, lados=20):
    """Disco da ponta do rolo (plano XZ) com UV 0..1 para a textura da espiral."""
    tmp = bmesh.new()
    uv = tmp.loops.layers.uv.verify()
    vs = [tmp.verts.new((c.x + r * math.cos(2 * math.pi * k / lados), c.y, c.z + r * math.sin(2 * math.pi * k / lados))) for k in range(lados)]
    f = tmp.faces.new(vs if d < 0 else vs[::-1])
    for l in f.loops:
        l[uv].uv = (0.5 + (l.vert.co.x - c.x) / (2 * r), 0.5 + (l.vert.co.z - c.z) / (2 * r))
    C._junta(bm, tmp)


def rolos():
    br, bp = bmesh.new(), bmesh.new()
    r, comp = 0.36, 1.7
    pos = [(3.2 + i * 0.74, 0) for i in range(3)] + [(3.57 + i * 0.74, 1) for i in range(2)] + [(3.94, 2)]
    for x, nivel in pos:
        y = CY + 1.3
        z = 0.15 + r + nivel * r * 1.73
        a, b = Vector((x, y - comp / 2, z)), Vector((x, y + comp / 2, z))
        C.cilindro(br, a, b, r, 20)
        for p, d in ((a, -1), (b, 1)):
            ponta(bp, p + Vector((0, d * 0.004, 0)), r * 0.985, d)
    # rolo deitado e meio desenrolado na calçada (o tapete verde)
    x, y = 1.0, CY + 1.3
    C.cilindro(br, (x, y - 0.85, 0.15 + 0.28), (x, y + 0.85, 0.15 + 0.28), 0.28, 18)
    C.caixa(br, (x - 1.6, y - 0.85, 0.15), (x - 0.05, y + 0.85, 0.175))
    C.objeto(cena, "rolos_grama", br, M_GRAMA, pai=casa, uv=1.5)
    C.objeto(cena, "rolos_pontas", bp, M_ESPIRAL, pai=casa, uv=False)


corpo()
telhado()
fachada()
calcada()
rolos()


# ================================================================= QUARTO (interior, nó independente)
quarto = C.vazio(cena, "quarto")
QX, Y0, Y1, QH = 4.0, -5.0, 2.0, 3.0      # largura ±4, frente aberta em y −5, fundo em y +2
FURO = 0.5                                # poço 1 × 1 m


def quarto_piso():
    bm = bmesh.new()
    piso_com_furo(bm, -QX, Y0, QX, Y1, [(-FURO, -FURO), (FURO, -FURO), (FURO, FURO), (-FURO, FURO)], -0.15, 0.0)
    C.objeto(cena, "piso_taco", bm, M_TACO, pai=quarto, uv=1 / 0.6)
    bp = bmesh.new()
    e = 0.15
    C.caixa(bp, (-QX - e, Y0, -0.15), (-QX, Y1 + e, QH))
    C.caixa(bp, (QX, Y0, -0.15), (QX + e, Y1 + e, QH))
    C.caixa(bp, (-QX, Y1, -0.15), (QX, Y1 + e, QH))
    uv_parede(bp, QH)
    C.objeto(cena, "paredes_quarto", bp, M_REBOCO_INT, pai=quarto, uv=False)
    # janela fechada (venezianas) na parede da direita e rodapé
    bj = bmesh.new()
    C.caixa(bj, (QX - 0.06, -1.9, 1.0), (QX, -0.7, 2.2), 0.01)
    for k in range(10):
        C.caixa(bj, (QX - 0.09, -1.85, 1.06 + k * 0.11), (QX - 0.06, -0.75, 1.13 + k * 0.11), 0.004)
    for x0, x1, y0, y1 in ((-QX, -QX + 0.03, Y0, Y1), (QX - 0.03, QX, Y0, -1.95), (QX - 0.03, QX, -0.65, Y1), (-QX, QX, Y1 - 0.03, Y1)):
        C.caixa(bj, (x0, y0, 0), (x1, y1, 0.1))
    C.objeto(cena, "janela_quarto", bj, M_MADEIRA, pai=quarto)


def poco():
    prof = 3.0
    bm = bmesh.new()
    # paredes de terra do poço (normais para dentro)
    a = [bm.verts.new((x, y, -0.15)) for x, y in ((-FURO, -FURO), (FURO, -FURO), (FURO, FURO), (-FURO, FURO))]
    b = [bm.verts.new((x, y, -prof)) for x, y in ((-FURO, -FURO), (FURO, -FURO), (FURO, FURO), (-FURO, FURO))]
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(b[::-1])
    bm.normal_update()
    for f in bm.faces:
        if f.normal.dot(Vector((0, 0, -prof / 2)) - f.calc_center_median()) < 0:
            f.normal_flip()
    C.objeto(cena, "poco", bm, M_TERRA, pai=quarto, uv=1.0)
    bf = bmesh.new()
    C.caixa(bf, (-FURO + 0.02, -FURO + 0.02, -prof + 0.01), (FURO - 0.02, FURO - 0.02, -prof + 0.04))
    C.objeto(cena, "poco_fundo", bf, M_ESCURO, pai=quarto)
    # boca de madeira (4 vigas em volta do furo) + quadros de escora descendo
    bw = bmesh.new()
    e = 0.12
    C.caixa(bw, (-FURO - e, -FURO - e, 0), (FURO + e, -FURO, 0.12), 0.012)
    C.caixa(bw, (-FURO - e, FURO, 0), (FURO + e, FURO + e, 0.12), 0.012)
    C.caixa(bw, (-FURO - e, -FURO, 0), (-FURO, FURO, 0.11), 0.012)
    C.caixa(bw, (FURO, -FURO, 0), (FURO + e, FURO, 0.11), 0.012)
    for z in (-0.9, -1.8, -2.6):
        for s in (-1, 1):
            C.caixa(bw, (-FURO + 0.01, s * FURO - (0.07 if s > 0 else -0.01) - 0.0, z), (FURO - 0.01, s * FURO + (-0.01 if s > 0 else 0.07), z + 0.1), 0.008)
    pe, topo = Vector((0, -0.25, -prof + 0.05)), Vector((0, 0.33, 0.9))   # escada: apoiada no fundo, sai ~0,9 m
    C.objeto(cena, "boca_poco", bw, M_MADEIRA_CLARA, pai=quarto, uv=None)
    # a escada vai num objeto à parte, inclinada pela matriz de rotação
    be = bmesh.new()
    L = (topo - pe).length
    for s in (-1, 1):
        C.caixa(be, (s * 0.22 - 0.035, -0.03, 0), (s * 0.22 + 0.035, 0.03, L), 0.008)
    k = 0.3
    while k < L - 0.1:
        C.caixa(be, (-0.22, -0.025, k), (0.22, 0.025, k + 0.05), 0.006)
        k += 0.3
    ang = math.atan2(topo.y - pe.y, topo.z - pe.z)
    from mathutils import Matrix
    m = Matrix.Translation(pe) @ Matrix.Rotation(-ang, 4, "X")
    bmesh.ops.transform(be, matrix=m, verts=be.verts)
    C.objeto(cena, "escada", be, M_MADEIRA_CLARA, pai=quarto, uv=None)


def terra_e_ferramentas():
    rng = random.Random(11)
    bt = bmesh.new()
    for i in range(16):   # monte de terra à esquerda do poço
        c = (rng.uniform(-2.5, -1.1), rng.uniform(-0.5, 1.3), 0.0)
        r = rng.uniform(0.35, 0.7) if i < 8 else rng.uniform(0.15, 0.3)
        C.esfera(bt, c, r, escala=(1.0, rng.uniform(0.8, 1.2), rng.uniform(0.45, 0.8)), sub=2, jitter=0.1, rng=rng)
    for i in range(30):   # torrões espalhados
        a, r = rng.uniform(0, 2 * math.pi), rng.uniform(0.75, 1.6)
        C.esfera(bt, (math.cos(a) * r, math.sin(a) * r, 0.0), rng.uniform(0.04, 0.1), escala=(1, 1, 0.6), sub=1, jitter=0.2, rng=rng)
    C.objeto(cena, "monte_terra", bt, M_TERRA, pai=quarto, uv=0.8)
    # pá cravada no monte, e um balde com corda ao lado do poço
    bp = bmesh.new()
    C.cilindro(bp, (-1.6, 0.2, 0.55), (-1.25, -0.05, 1.75), 0.025, 8)
    C.objeto(cena, "cabo_pa", bp, M_MADEIRA_CLARA, pai=quarto)
    bl = bmesh.new()
    C.caixa(bl, (-0.13, -0.02, 0), (0.13, 0.02, 0.32), 0.005, matriz=None)
    from mathutils import Matrix
    m = Matrix.Translation((-1.66, 0.24, 0.3)) @ Matrix.Rotation(math.radians(-17), 4, "X") @ Matrix.Rotation(math.radians(-55), 4, "Z")
    bmesh.ops.transform(bl, matrix=m, verts=bl.verts)
    C.objeto(cena, "lamina_pa", bl, M_METAL, pai=quarto)
    bb = bmesh.new()
    C.cilindro(bb, (0.95, -0.75, 0.0), (0.95, -0.75, 0.32), 0.15, 16, r2=0.18)
    C.objeto(cena, "balde", bb, M_BALDE, pai=quarto)
    bc = bmesh.new()
    pts = [Vector((0.95, -0.75, 0.33)), Vector((0.75, -0.6, 0.06)), Vector((0.45, -0.42, 0.13)), Vector((0.2, -0.3, 0.14))]
    for p0, p1 in zip(pts, pts[1:]):
        C.cilindro(bc, p0, p1, 0.012, 6)
    C.objeto(cena, "corda", bc, M_FIO, pai=quarto)


def teto_quarto():
    pai = C.vazio(cena, "quarto_teto", pai=quarto)
    bm = bmesh.new()
    C.caixa(bm, (-QX - 0.15, Y0, QH), (QX + 0.15, Y1 + 0.15, QH + 0.12))
    C.objeto(cena, "forro", bm, M_REBOCO_INT, pai=pai, uv=0.33)
    bf = bmesh.new()
    C.cilindro(bf, (0.6, -0.8, QH), (0.6, -0.8, QH - 0.75), 0.008, 6)
    C.cilindro(bf, (0.6, -0.8, QH - 0.75), (0.6, -0.8, QH - 0.83), 0.025, 10)
    C.objeto(cena, "fio_lampada", bf, M_FIO, pai=pai)
    bl = bmesh.new()
    C.esfera(bl, (0.6, -0.8, QH - 0.9), 0.055, escala=(1, 1, 1.15), sub=2)
    C.objeto(cena, "lampada", bl, M_LAMP, pai=pai)


def sacos():
    pai = C.vazio(cena, "sacos", pai=quarto)
    rng = random.Random(5)
    bm = bmesh.new()
    k = 0
    for nivel, qtd in ((0, 5), (1, 4), (2, 2)):
        for i in range(qtd):
            c = (1.5 + i * 0.68 + nivel * 0.34 + rng.uniform(-0.05, 0.05), 1.1 + rng.uniform(-0.1, 0.1) - nivel * 0.05, 0.26 + nivel * 0.42)
            C.esfera(bm, c, 0.4, escala=(0.85, 0.62, 0.62), sub=2, jitter=0.06, rng=rng)
            k += 1
    for i in range(3):   # alguns soltos na frente, perto do poço
        C.esfera(bm, (1.3 + i * 0.7, 0.2 - i * 0.2, 0.25), 0.4, escala=(0.6, 0.85, 0.6), sub=2, jitter=0.06, rng=rng)
    C.objeto(cena, "sacos_rafia", bm, M_SACO, pai=pai, uv=1.0)


quarto_piso()
poco()
terra_e_ferramentas()
teto_quarto()
sacos()

C.checar(cena, "casa", abertos=("poco", "placa_face", "rolos_pontas"))
C.exportar(cena, "casa.glb")

if not C.SEM_RENDER:
    # conferência: a fachada à esquerda (de dia) e o quarto, afastado, só aparece no render da parte 2 do script
    if "--quarto" in sys.argv:
        casa.location.x = 40
        for o in cena.objects:
            if o.name in ("forro",):
                o.hide_render = True
        C.conferencia(cena, PNG.replace(".png", "-quarto.png"), cam_loc=(2.2, -4.6, 2.3), cam_alvo=(-0.4, 0.6, 0.2), lente=16,
                      luzes=[((0, -1, 2.9), 220, "#fff1d0", "AREA"), ((-2, -3, 2.6), 90, "#dfe8ff", "AREA")],
                      sol=((math.radians(40), 0, math.radians(30)), 0.6), forca_fundo=0.25)
    else:
        quarto.location.x = -40
        C.conferencia(cena, PNG, cam_loc=(5.5, 15.5, 1.9), cam_alvo=(0.6, 4.5, 2.0), lente=20,
                      sol=((math.radians(50), 0, math.radians(160)), 3.2), fundo="#9fd0f0", forca_fundo=0.9)
