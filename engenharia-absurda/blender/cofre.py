"""Sala-forte do Banco Central (Fortaleza, 2005) — 12 × 10 × 4 m.

Uso (PC):     blender --background --python engenharia-absurda/blender/cofre.py [-- --sem-render]
Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/cofre.py [--sem-render]
Saídas: video/public/modelos/cofre.glb · blender/cofre-blender.png

Origem no centro do piso. Paredes em x = ±6 e no fundo (+Y do Blender = −Z do three); a frente (−Y, lado da câmera)
fica aberta. Objetos que o pipeline liga/desliga por parte:
  dinheiro      maços nas paletes (parte 1)
  buraco        o poço aberto no piso, com entulho e vergalhões (parte 2)
  tampa_buraco  o pedaço de piso inteiro que fecha o buraco (parte 1)
  teto          a laje com as luminárias (sem sombra no pipeline)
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

PNG = os.path.join(C.AQUI, "cofre-blender.png")
LX, LY, ALT = 6.0, 5.0, 4.0
BURACO = Vector((0.0, -1.5, 0.0))   # centro do buraco (three: x 0, z +1,5 — na frente das paletes)
R_BURACO = 0.75
random.seed(2005)
cena = C.cena_limpa()


# ---------------------------------------------------------------- texturas
def tex_chapas(n=1024):
    """Chapas de aço 1,25 × 1 m com borda escura e rebites (tile = 2,5 × 2 m)."""
    rng = np.random.default_rng(11)
    img = C.manchado(n, ("#7d8a96", "#84919c", "#8a97a2", "#7a8692"), rng, fino=0.08, m=n)
    h = n  # 2 m na vertical, 2,5 m na horizontal -> imagem quadrada com UV escalado
    cols, lins = 2, 2
    cw, lh = n // cols, h // lins
    esc = np.array(C.hexrgb("#3c444c"))
    for i in range(cols + 1):
        img[:, max(0, i * cw - 3):i * cw + 3] = esc
    for j in range(lins + 1):
        img[max(0, j * lh - 3):j * lh + 3, :] = esc
    yy, xx = np.mgrid[0:n, 0:n]
    for i in range(cols):
        for j in range(lins):
            x0, y0 = i * cw, j * lh
            pts = [(x0 + 18 + k * (cw - 36) / 9, y0 + 18) for k in range(10)] + \
                  [(x0 + 18 + k * (cw - 36) / 9, y0 + lh - 18) for k in range(10)] + \
                  [(x0 + 18, y0 + 18 + k * (lh - 36) / 7) for k in range(1, 7)] + \
                  [(x0 + cw - 18, y0 + 18 + k * (lh - 36) / 7) for k in range(1, 7)]
            for (cx, cy) in pts:
                d = (xx - cx) ** 2 + (yy - cy) ** 2
                img[d < 7.5 ** 2] = esc
                img[d < 5.5 ** 2] = C.hexrgb("#a9b4bd")
                img[(d < 2.5 ** 2)] = C.hexrgb("#c8d0d6")
    # escorridos leves
    img *= (0.95 + 0.07 * C.ruido_periodico(n, 48, rng)[..., None])
    return img


def tex_macos(n=512):
    """Maços genéricos: papel bege/amarelado com cinta. Tile de 0,64 × 0,64 m: 4 × 8 maços de 0,16 × 0,08."""
    rng = np.random.default_rng(21)
    img = np.zeros((n, n, 3))
    cw, ch = n // 4, n // 8
    papel = [C.hexrgb(c) for c in ("#e9dfb8", "#e3d6a8", "#eee5c4", "#dfd09e")]
    cinta = [C.hexrgb(c) for c in ("#c9873a", "#b9463c", "#3f6aa8")]
    for i in range(4):
        for j in range(8):
            x0, y0 = i * cw, j * ch
            img[y0:y0 + ch, x0:x0 + cw] = papel[rng.integers(len(papel))]
            # bordas das notas (riscas finas)
            for k in range(3, ch - 2, 4):
                img[y0 + k, x0 + 3:x0 + cw - 3] *= 0.93
            cx = x0 + cw // 2
            img[y0:y0 + ch, cx - 9:cx + 9] = cinta[rng.integers(len(cinta))]
            img[y0:y0 + ch, cx - 10] = img[y0:y0 + ch, cx + 9] = C.TINTA
            img[y0:y0 + 2, x0:x0 + cw] = C.TINTA
            img[y0:y0 + ch, x0:x0 + 2] = C.TINTA
    return img


def tex_palete(n=256):
    return C.tex_madeira(n, base="#a8794a", claro="#b98a58", escuro="#7d5634", semente=31)


M_CONCRETO = C.material("concretoPiso", imagem_=C.imagem("piso_cofre", C.tex_concreto(1024, juntas=4)))
M_CONCRETO_LISO = C.material("concretoCofre", imagem_=C.imagem("concreto_cofre", C.tex_concreto(512, semente=8)))
M_CHAPA = C.material("chapaAco", imagem_=C.imagem("chapa_aco", tex_chapas()), rugosidade=0.5)
M_ACO = C.material("acoPorta", imagem_=C.imagem("aco_porta", C.manchado(256, ("#a7b0b8", "#9ea8b1", "#b0b8bf"), np.random.default_rng(4))), rugosidade=0.4)
M_ACO_ESC = C.material("acoEscuro", cor="#4a525a", rugosidade=0.5)
M_LATAO = C.material("latao", cor="#c9a64a", rugosidade=0.35)
M_MACOS = C.material("macos", imagem_=C.imagem("macos", tex_macos()))
M_PALETE = C.material("palete", imagem_=C.imagem("palete", tex_palete()))
M_TERRA = C.material("terraBuraco", imagem_=C.imagem("terra_buraco", C.tex_terra(512)))
M_ESCURO = C.material("fundoBuraco", cor="#1a1410")
M_VERGALHAO = C.material("vergalhao", cor="#6b4a34", rugosidade=0.7)
M_LUMINARIA = C.material("luminaria", cor="#d9dcdf")
M_LAMP = C.material("lampadaTubo", cor="#fffbe8", emissao="#fff6d8", rugosidade=0.3)


# ---------------------------------------------------------------- piso (com o furo) + tampa
def contorno_buraco(n=28):
    rng = random.Random(7)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = R_BURACO * (1 + 0.16 * math.sin(3 * a + 0.7) + 0.08 * math.sin(7 * a) + rng.uniform(-0.06, 0.06))
        pts.append(Vector((BURACO.x + r * math.cos(a), BURACO.y + r * math.sin(a), 0)))
    return pts


BORDA = contorno_buraco()


def piso():
    bm = bmesh.new()
    q = 1.2   # quadrado em volta do buraco
    bx, by = BURACO.x, BURACO.y
    # laje em 4 retângulos ao redor do quadrado
    caixa = C.caixa
    caixa(bm, (-LX, -LY, -0.25), (LX, by - q, 0))
    caixa(bm, (-LX, by + q, -0.25), (LX, LY, 0))
    caixa(bm, (-LX, by - q, -0.25), (bx - q, by + q, 0))
    caixa(bm, (bx + q, by - q, -0.25), (LX, by + q, 0))
    # anel quadrado -> contorno irregular (topo e fundo), a parede do furo fica no objeto "buraco"
    n = len(BORDA)
    quad = []
    for i in range(n):
        a = 2 * math.pi * i / n
        c, s = math.cos(a), math.sin(a)
        k = q / max(abs(c), abs(s))
        quad.append(Vector((bx + c * k, by + s * k, 0)))
    tmp = bmesh.new()
    top_q = [tmp.verts.new(p) for p in quad]
    top_b = [tmp.verts.new(p) for p in BORDA]
    bot_q = [tmp.verts.new(p - Vector((0, 0, 0.25))) for p in quad]
    bot_b = [tmp.verts.new(p - Vector((0, 0, 0.25))) for p in BORDA]
    for i in range(n):
        j = (i + 1) % n
        tmp.faces.new((top_q[i], top_q[j], top_b[j], top_b[i]))
        tmp.faces.new((bot_q[j], bot_q[i], bot_b[i], bot_b[j]))
    C._junta(bm, tmp)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    return C.objeto(cena, "piso", bm, M_CONCRETO, uv=0.5)


def tampa():
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in BORDA]
    vb = [bm.verts.new(p - Vector((0, 0, 0.25))) for p in BORDA]
    bm.faces.new(vs)
    bm.faces.new(vb[::-1])
    for i in range(len(vs)):
        j = (i + 1) % len(vs)
        bm.faces.new((vs[i], vb[i], vb[j], vs[j]))
    return C.objeto(cena, "tampa_buraco", bm, M_CONCRETO, uv=0.5)


# ---------------------------------------------------------------- paredes revestidas de chapa, rodapé e frisos
def paredes():
    bm = bmesh.new()
    e = 0.3
    C.caixa(bm, (-LX - e, -LY, -0.25), (-LX, LY + e, ALT))
    C.caixa(bm, (LX, -LY, -0.25), (LX + e, LY + e, ALT))
    C.caixa(bm, (-LX, LY, -0.25), (LX, LY + e, ALT))
    ob = C.objeto(cena, "paredes", bm, M_CHAPA, uv=0.5)   # 1 tile = 2 m (chapas 1,25 × 1 m)
    bf = bmesh.new()
    for x0, x1, y0, y1 in ((-LX, -LX + 0.06, -LY, LY), (LX - 0.06, LX, -LY, LY), (-LX, LX, LY - 0.06, LY)):
        C.caixa(bf, (x0, y0, 0), (x1, y1, 0.22), 0.01)            # rodapé de aço
        C.caixa(bf, (x0, y0, 2.6), (x1, y1, 2.72), 0.01)          # friso horizontal
        C.caixa(bf, (x0, y0, ALT - 0.14), (x1, y1, ALT), 0.01)    # cimalha
    # pilares de canto da boca aberta
    for x0, x1 in ((-LX - 0.3, -LX + 0.35), (LX - 0.35, LX + 0.3)):
        C.caixa(bf, (x0, -LY - 0.05, -0.25), (x1, -LY + 0.45, ALT), 0.02)
    C.objeto(cena, "frisos", bf, M_ACO_ESC)
    return ob


# ---------------------------------------------------------------- porta-cofre circular (fechada) no fundo
def porta():
    bm = bmesh.new()
    y = LY - 0.02
    R = 1.45
    cz = 1.75
    # moldura (anel grosso) + porta (disco) + aldrava de travas
    for r_ext, r_int, y0, y1 in ((R + 0.35, R + 0.05, y - 0.18, y), ):
        lados = 48
        tmp = bmesh.new()
        ext0 = [tmp.verts.new((r_ext * math.cos(2 * math.pi * i / lados), y0, cz + r_ext * math.sin(2 * math.pi * i / lados))) for i in range(lados)]
        int0 = [tmp.verts.new((r_int * math.cos(2 * math.pi * i / lados), y0, cz + r_int * math.sin(2 * math.pi * i / lados))) for i in range(lados)]
        ext1 = [tmp.verts.new((v.co.x, y1, v.co.z)) for v in ext0]
        int1 = [tmp.verts.new((v.co.x, y1, v.co.z)) for v in int0]
        for i in range(lados):
            j = (i + 1) % lados
            tmp.faces.new((ext0[i], ext0[j], int0[j], int0[i]))
            tmp.faces.new((ext0[j], ext0[i], ext1[i], ext1[j]))
            tmp.faces.new((int0[i], int0[j], int1[j], int1[i]))
            tmp.faces.new((ext1[i], int1[i], int1[j], ext1[j]))
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        C._junta(bm, tmp)
    C.cilindro(bm, (0, y - 0.32, cz), (0, y, cz), R, 48)                              # porta
    C.cilindro(bm, (0, y - 0.4, cz), (0, y - 0.31, cz), R - 0.22, 48)                 # degrau frontal
    for i in range(16):                                                               # parafusos na borda
        a = 2 * math.pi * i / 16
        C.cilindro(bm, (math.cos(a) * (R - 0.1), y - 0.36, cz + math.sin(a) * (R - 0.1)), (math.cos(a) * (R - 0.1), y - 0.3, cz + math.sin(a) * (R - 0.1)), 0.045, 8)
    # dobradiça grande do lado direito
    C.caixa(bm, (R - 0.05, y - 0.45, cz - 0.7), (R + 0.3, y - 0.05, cz - 0.3), 0.03)
    C.caixa(bm, (R - 0.05, y - 0.45, cz + 0.3), (R + 0.3, y - 0.05, cz + 0.7), 0.03)
    C.cilindro(bm, (R + 0.18, y - 0.3, cz - 0.85), (R + 0.18, y - 0.3, cz + 0.85), 0.09, 12)
    ob = C.objeto(cena, "porta_cofre", bm, M_ACO, uv=1.0)
    # volante de 4 raios + mostrador de segredo (latão)
    bv = bmesh.new()
    yv = y - 0.62
    C.cilindro(bv, (0, y - 0.4, cz), (0, yv, cz), 0.06, 12)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        C.cilindro(bv, (0, yv, cz), (math.cos(a) * 0.55, yv, cz + math.sin(a) * 0.55), 0.035, 8)
        C.esfera(bv, (math.cos(a) * 0.6, yv, cz + math.sin(a) * 0.6), 0.07, sub=2)
    C.cilindro(bv, (0, yv - 0.03, cz), (0, yv + 0.03, cz), 0.16, 16)
    C.cilindro(bv, (-0.55, y - 0.42, cz + 0.75), (-0.55, y - 0.5, cz + 0.75), 0.13, 20)   # mostrador
    C.cilindro(bv, (-0.55, y - 0.5, cz + 0.75), (-0.55, y - 0.56, cz + 0.75), 0.04, 10)
    C.objeto(cena, "volante", bv, M_LATAO)
    return ob


# ---------------------------------------------------------------- paletes (4 × 3) e maços
PALETES = [(-4.05 + i * 2.7, 1.25 + j * 1.35) for i in range(4) for j in range(3)]


def paletes():
    bm = bmesh.new()
    for (px, py) in PALETES:
        w, d = 0.6, 0.5   # meia largura / meia profundidade (palete 1,2 × 1,0)
        for k in range(5):                                             # tábuas de cima
            x0 = px - w + k * (2 * w - 0.2) / 4
            C.caixa(bm, (x0, py - d, 0.11), (x0 + 0.2, py + d, 0.135), 0.005)
        for k in (-1, 0, 1):                                           # blocos
            for s in (-1, 1):
                C.caixa(bm, (px + k * (w - 0.08) - 0.07, py + s * (d - 0.07) - 0.07, 0), (px + k * (w - 0.08) + 0.07, py + s * (d - 0.07) + 0.07, 0.11), 0.006)
        for s in (-1, 0, 1):                                           # longarinas
            C.caixa(bm, (px - w, py + s * (d - 0.07) - 0.05, 0.085), (px + w, py + s * (d - 0.07) + 0.05, 0.11), 0.004)
    return C.objeto(cena, "paletes", bm, M_PALETE, uv=None)


def dinheiro():
    rng = random.Random(3)
    bm = bmesh.new()
    camada = 0.08
    for (px, py) in PALETES:
        cam_ = rng.choice((5, 6, 7))
        for h in range(cam_ - 1):                                      # camadas inteiras (textura de maços)
            ins = 0.02 * rng.random()
            C.caixa(bm, (px - 0.56 + ins, py - 0.48 + ins, 0.135 + h * camada), (px + 0.56 - ins, py + 0.48 - ins, 0.135 + (h + 1) * camada - 0.002))
        z = 0.135 + (cam_ - 1) * camada
        for i in range(7):                                             # camada de cima: maços soltos
            for j in range(12):
                if rng.random() < 0.18:
                    continue
                x0 = px - 0.56 + i * 0.16 + rng.uniform(-0.006, 0.006)
                y0 = py - 0.48 + j * 0.08
                C.caixa(bm, (x0 + 0.003, y0 + 0.003, z), (x0 + 0.157, y0 + 0.077, z + camada - 0.004), 0.004)
    # alinha a textura: 1 tile = 0,64 m -> escala 1/0,64; maço = 0,16 × 0,08
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        dom = max(range(3), key=lambda k: abs(n[k]))
        a, b = [k for k in range(3) if k != dom]
        for l in f.loops:
            co = l.vert.co
            u = (co[a] + 6.0 - 0.05) / 0.64
            v = (co[b] + 6.0 - 0.135 + 0.0) / 0.64 if b == 2 else (co[b] + 6.0) / 0.64
            l[uv].uv = (u, v)
    return C.objeto(cena, "dinheiro", bm, M_MACOS, uv=False)


# ---------------------------------------------------------------- o buraco (parte 2)
def buraco():
    pai = C.vazio(cena, "buraco")
    rng = random.Random(9)
    n = len(BORDA)
    prof = 1.6
    # parede do poço: concreto (laje) e depois terra, com o fundo escuro
    bc = bmesh.new()
    bt = bmesh.new()
    def anel(bm, z0, z1, enc0, enc1):
        a = [bm.verts.new(BURACO + (p - BURACO) * enc0 + Vector((0, 0, z0))) for p in BORDA]
        b = [bm.verts.new(BURACO + (p - BURACO) * enc1 + Vector((0, 0, z1))) for p in BORDA]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
        return b
    anel(bc, 0.0, -0.25, 1.0, 1.0)
    ultimo = anel(bt, -0.25, -prof, 1.0, 0.85)
    bt.faces.new(ultimo[::-1])
    bmesh.ops.recalc_face_normals(bc, faces=bc.faces)
    bmesh.ops.recalc_face_normals(bt, faces=bt.faces)
    # normais para dentro do poço (vistas de cima)
    for bm in (bc, bt):
        bm.normal_update()
        fora = sum(1 for f in bm.faces if f.normal.dot(BURACO + Vector((0, 0, -0.6)) - f.calc_center_median()) < 0)
        if fora > len(bm.faces) / 2:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
    C.objeto(cena, "buraco_laje", bc, M_CONCRETO_LISO, pai=pai, uv=1.5)
    C.objeto(cena, "buraco_terra", bt, M_TERRA, pai=pai, uv=0.8)
    # fundo escuro (sombra do túnel lá embaixo)
    bf = bmesh.new()
    C.cilindro(bf, BURACO + Vector((0, 0, -prof + 0.02)), BURACO + Vector((0, 0, -prof + 0.06)), R_BURACO * 0.8, 20)
    C.objeto(cena, "buraco_fundo", bf, M_ESCURO, pai=pai)
    # entulho: pedaços de laje quebrada em volta
    be = bmesh.new()
    for i in range(22):
        a = rng.uniform(0, 2 * math.pi)
        r = R_BURACO * rng.uniform(1.15, 1.9)
        tam = rng.uniform(0.07, 0.2) if i > 4 else rng.uniform(0.22, 0.32)
        c = BURACO + Vector((math.cos(a) * r, math.sin(a) * r, tam * 0.3))
        C.esfera(be, c, tam, escala=(1.0, rng.uniform(0.7, 1.1), rng.uniform(0.35, 0.55)), sub=1, jitter=0.15, rng=rng)
    C.objeto(cena, "entulho", be, M_CONCRETO_LISO, pai=pai, uv=2.0)
    # vergalhões saindo da borda da laje e entortados para baixo
    bv = bmesh.new()
    for i in range(0, n, 2):
        p = BORDA[i]
        d = (BURACO - p).normalized()
        for zz in (-0.07, -0.18):
            if rng.random() < 0.35:
                continue
            a = p + Vector((0, 0, zz)) - d * 0.05
            b = a + d * rng.uniform(0.15, 0.32)
            c = b + d * rng.uniform(0.05, 0.12) + Vector((0, 0, -rng.uniform(0.12, 0.35)))
            C.cilindro(bv, a, b, 0.009, 6)
            C.cilindro(bv, b, c, 0.009, 6)
    C.objeto(cena, "vergalhoes", bv, M_VERGALHAO, pai=pai)
    return pai


# ---------------------------------------------------------------- teto com luminárias
def teto():
    pai = C.vazio(cena, "teto")
    bm = bmesh.new()
    C.caixa(bm, (-LX - 0.3, -LY - 0.05, ALT), (LX + 0.3, LY + 0.3, ALT + 0.25))
    C.objeto(cena, "laje", bm, M_CONCRETO_LISO, pai=pai, uv=0.5)
    bl, bt = bmesh.new(), bmesh.new()
    for x in (-3.0, 0.0, 3.0):
        for y in (-2.5, 1.0, 3.8):
            C.caixa(bl, (x - 0.7, y - 0.16, ALT - 0.1), (x + 0.7, y + 0.16, ALT), 0.01)
            for s in (-1, 1):
                C.cilindro(bt, (x - 0.62, y + s * 0.07, ALT - 0.12), (x + 0.62, y + s * 0.07, ALT - 0.12), 0.025, 8)
    C.objeto(cena, "luminarias", bl, M_LUMINARIA, pai=pai)
    C.objeto(cena, "lampadas", bt, M_LAMP, pai=pai)
    return pai


piso()
tampa()
paredes()
porta()
paletes()
dinheiro()
buraco()
teto()

C.checar(cena, "cofre", abertos=("buraco_laje", "buraco_terra"))
C.exportar(cena, "cofre.glb")

if not C.SEM_RENDER:
    cena.objects["tampa_buraco"].hide_render = True   # conferência mostra o buraco aberto
    for o in cena.objects:
        if o.name in ("laje", "luminarias", "lampadas"):
            o.hide_render = True   # sem a laje, para a luz entrar de cima na conferência
    C.conferencia(cena, PNG, cam_loc=(3.2, -7.8, 2.6), cam_alvo=(-0.6, 1.5, 0.9), lente=17,
                  luzes=[((0, -2, 3.8), 900, "#fff3dc", "AREA"), ((-3, 2, 3.8), 600, "#fff3dc", "AREA"),
                         ((3, 2, 3.8), 600, "#fff3dc", "AREA")],
                  sol=((math.radians(35), math.radians(10), math.radians(25)), 2.0), forca_fundo=0.5)
