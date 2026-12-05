"""Caminhão-cegonha brasileiro, anos 2000 (blitz em Minas, 2005), com 6 carros e o carro do fundo falso.

Uso (PC):     blender --background --python engenharia-absurda/blender/cegonha.py [-- --sem-render]
Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/cegonha.py [--sem-render]
Saídas: video/public/modelos/cegonha.glb · blender/cegonha-blender.png

Origem no chão, entre os eixos do conjunto; frente para +X. Cavalo mecânico com a cabine avançada e um carro em cima
da cabine; carreta de dois andares (3 carros embaixo, 2 em cima) com rampas. Ao lado (−Y do Blender = +Z do three,
lado da câmera) o carro parado com o porta-malas aberto: o objeto `fundo_falso` é a tampa do compartimento levantada
e os maços dentro. Carros genéricos, sem marca.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import comum as C  # noqa: E402

PNG = os.path.join(C.AQUI, "cegonha-blender.png")
random.seed(2005)
cena = C.cena_limpa()

M_CABINE = C.material("cabineCegonha", imagem_=C.imagem("cabine", C.manchado(256, ("#c8343a", "#c23037", "#cd3a40"), np.random.default_rng(3), fino=0.04)), rugosidade=0.5)
M_FAIXA = C.material("faixaCabine", cor="#f2efe6")
M_CHASSI = C.material("chassi", cor="#2b2e33", rugosidade=0.6)
M_ESTRUT = C.material("metalCegonha", imagem_=C.imagem("metal_cegonha", C.manchado(256, ("#8a8f99", "#848993", "#9095a0"), np.random.default_rng(5), fino=0.06)), rugosidade=0.5)
M_PNEU = C.material("pneu", cor="#1c1c20", rugosidade=0.9)
M_ARO = C.material("aro", cor="#b9bec6", rugosidade=0.4)
M_VIDRO = C.material("vidroCarro", cor="#2e3a44", rugosidade=0.15)
M_FAROL = C.material("farol", cor="#f4f1e0", rugosidade=0.2)
M_LANTERNA = C.material("lanterna", cor="#c0262e", rugosidade=0.3)
M_GRADE = C.material("gradeCabine", cor="#3a3d43")
M_CARPETE = C.material("carpete", cor="#2a2a2e")
M_COMPART = C.material("compartimento", cor="#141216")
M_MACOS = C.material("macosCarro", imagem_=C.imagem("macos_carro", np.clip(C.manchado(256, ("#e9dfb8", "#e3d6a8", "#eee5c4"), np.random.default_rng(7), fino=0.05), 0, 1)))
M_CINTA = C.material("cintaMacos", cor="#c9873a")
CORES = ["#f2efe6", "#2f5f8a", "#e8b830", "#3d6b3a", "#8a8f99", "#b8443a"]
M_CARROS = {c: C.material("carro" + c.strip("#"), cor=c, rugosidade=0.35) for c in CORES + ["#5a5a66"]}


# ---------------------------------------------------------------- rodas
def roda(bp, ba, c, r=0.5, larg=0.3, lado=1, aro=0.6):
    """Pneu (cilindro) + aro levemente saliente do lado de fora."""
    c = Vector(c)
    a, b = c + Vector((0, -larg / 2, 0)), c + Vector((0, larg / 2, 0))
    C.cilindro(bp, a, b, r, 20)
    fora = c + Vector((0, lado * (larg / 2 + 0.004), 0))
    if aro < 0.01:
        return
    C.cilindro(ba, fora, fora + Vector((0, lado * 0.02, 0)), r * aro, 16)
    C.cilindro(ba, fora + Vector((0, lado * 0.02, 0)), fora + Vector((0, lado * 0.06, 0)), r * 0.18, 10)


# ---------------------------------------------------------------- carro genérico
def carro(bms, pos, cor, tipo="seda", ang=0.0, mala_aberta=False):
    """Carro ~4,2 m (sedã) ou picape; `pos` no chão, frente para +X antes de girar `ang` em Z."""
    corpo, vidro, pneu, aro, farol, lant = (bmesh.new() for _ in range(6))
    L, Lg = (4.3, 1.7) if tipo == "seda" else (4.6, 1.72)
    hw = Lg / 2
    if mala_aberta:   # traseira oca: assoalho, laterais e painel traseiro finos, para ver dentro do porta-malas
        C.caixa(corpo, (-L / 2 + 0.95, -hw, 0.28), (L / 2, hw, 0.82), 0.07)
        C.caixa(corpo, (-L / 2, -hw, 0.28), (-L / 2 + 0.97, hw, 0.45), 0.03)
        for s in (-1, 1):
            C.caixa(corpo, (-L / 2, s * hw - (0.06 if s > 0 else 0), 0.45), (-L / 2 + 0.97, s * hw + (0 if s > 0 else 0.06), 0.82), 0.02)
        C.caixa(corpo, (-L / 2, -hw + 0.06, 0.45), (-L / 2 + 0.06, hw - 0.06, 0.82), 0.02)
    else:
        C.caixa(corpo, (-L / 2, -hw, 0.28), (L / 2, hw, 0.82), 0.07)                  # corpo baixo
    if tipo == "seda":
        base = [(-1.05, -hw + 0.08, 0.82), (1.0, -hw + 0.08, 0.82), (1.0, hw - 0.08, 0.82), (-1.05, hw - 0.08, 0.82)]
        topo = [(-0.55, -hw + 0.16, 1.38), (0.35, -hw + 0.16, 1.38), (0.35, hw - 0.16, 1.38), (-0.55, hw - 0.16, 1.38)]
        C.prisma(corpo, base, topo)
        # vidros: laterais e para-brisas, 6 mm para fora da cabine
        for s in (-1, 1):
            y = s * (hw - 0.08 + 0.006)
            C.prisma(vidro, [(-0.95, y - 0.003, 0.88), (0.9, y - 0.003, 0.88), (0.9, y + 0.003, 0.88), (-0.95, y - 0.003 + 0.006, 0.88)],
                     [(-0.6, y - 0.003 - s * 0.075, 1.32), (0.33, y - 0.003 - s * 0.075, 1.32), (0.33, y + 0.003 - s * 0.075, 1.32), (-0.6, y + 0.003 - s * 0.075, 1.32)])
        C.prisma(vidro, [(0.97, -hw + 0.18, 0.86), (1.02, -hw + 0.18, 0.86), (1.02, hw - 0.18, 0.86), (0.97, hw - 0.18, 0.86)],
                 [(0.33, -hw + 0.24, 1.33), (0.38, -hw + 0.24, 1.33), (0.38, hw - 0.24, 1.33), (0.33, hw - 0.24, 1.33)])
        C.prisma(vidro, [(-1.07, -hw + 0.2, 0.86), (-1.02, -hw + 0.2, 0.86), (-1.02, hw - 0.2, 0.86), (-1.07, hw - 0.2, 0.86)],
                 [(-0.6, -hw + 0.26, 1.33), (-0.55, -hw + 0.26, 1.33), (-0.55, hw - 0.26, 1.33), (-0.6, hw - 0.26, 1.33)])
    else:   # picape: cabine curta + caçamba aberta
        C.caixa(corpo, (-0.1, -hw + 0.05, 0.82), (1.05, hw - 0.05, 1.5), 0.05)
        C.caixa(vidro, (1.05, -hw + 0.15, 0.9), (1.07, hw - 0.15, 1.42))
        for s in (-1, 1):
            C.caixa(vidro, (0.05, s * (hw - 0.05) - 0.006, 0.95), (0.95, s * (hw - 0.05) + 0.006, 1.42))
        for s in (-1, 1):
            C.caixa(corpo, (-L / 2, s * hw - (0.06 if s > 0 else 0), 0.82), (-0.15, s * hw + (0 if s > 0 else 0.06), 1.05), 0.01)
        C.caixa(corpo, (-L / 2, -hw, 0.82), (-L / 2 + 0.06, hw, 1.05), 0.01)
    for s in (-1, 1):   # faróis e lanternas
        C.caixa(farol, (L / 2 - 0.02, s * 0.6 - 0.18, 0.6), (L / 2 + 0.01, s * 0.6 + 0.18, 0.72))
        C.caixa(lant, (-L / 2 - 0.01, s * 0.62 - 0.15, 0.6), (-L / 2 + 0.02, s * 0.62 + 0.15, 0.74))
    for x in (L / 2 - 0.85, -L / 2 + 0.85):
        for s in (-1, 1):
            roda(pneu, aro, (x, s * (hw - 0.1), 0.31), r=0.31, larg=0.2, lado=s, aro=0.62)
    m = Matrix.Translation(pos) @ Matrix.Rotation(ang, 4, "Z")
    for bm, chave in ((corpo, "corpo"), (vidro, "vidro"), (pneu, "pneu"), (aro, "aro"), (farol, "farol"), (lant, "lant")):
        bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
        me = bpy_mesh(bm)
        bms[chave if chave != "corpo" else ("corpo", cor)].from_mesh(me)
        import bpy
        bpy.data.meshes.remove(me)


def bpy_mesh(bm):
    import bpy
    me = bpy.data.meshes.new("tmp")
    bm.to_mesh(me)
    bm.free()
    return me


def novo_grupo():
    g = {k: bmesh.new() for k in ("vidro", "pneu", "aro", "farol", "lant")}
    for c in M_CARROS:
        g[("corpo", c)] = bmesh.new()
    return g


def salvar_grupo(g, prefixo, pai=None):
    for k, bm in g.items():
        if len(bm.verts) == 0:
            bm.free()
            continue
        if isinstance(k, tuple):
            C.objeto(cena, f"{prefixo}_{k[1].strip('#')}", bm, M_CARROS[k[1]], pai=pai, uv=1.0)
        else:
            mat = {"vidro": M_VIDRO, "pneu": M_PNEU, "aro": M_ARO, "farol": M_FAROL, "lant": M_LANTERNA}[k]
            C.objeto(cena, f"{prefixo}_{k}", bm, mat, pai=pai, uv=1.0)


# ================================================================= CEGONHA
raiz = C.vazio(cena, "cegonha")
X_CAB = 8.6            # frente da cabine
HW = 1.3               # meia largura (2,6 m)


def cavalo():
    bc, bf, bg, bv, bfa, bl = (bmesh.new() for _ in range(6))
    # cabine avançada (cara chata), com cantos chanfrados
    C.caixa(bc, (X_CAB - 2.3, -HW + 0.05, 1.15), (X_CAB, HW - 0.05, 3.35), 0.12)
    C.caixa(bc, (X_CAB - 0.12, -HW + 0.25, 0.75), (X_CAB + 0.08, HW - 0.25, 1.25), 0.04)    # para-choque
    for s in (-1, 1):                                                                      # para-lamas
        C.caixa(bc, (X_CAB - 1.25, s * HW - 0.2 if s > 0 else -HW, 1.0), (X_CAB - 0.2, HW if s > 0 else -HW + 0.2, 1.2), 0.03)
    C.objeto(cena, "cabine", bc, M_CABINE, pai=raiz, uv=1.0)
    # faixa branca, grade e degraus
    for s in (-1, 1):
        y = s * (HW - 0.05) + s * 0.004
        C.caixa(bf, (X_CAB - 2.2, y - 0.003, 1.75), (X_CAB - 0.05, y + 0.003, 1.88))
    C.caixa(bf, (X_CAB + 0.004, -HW + 0.15, 1.75), (X_CAB + 0.01, HW - 0.15, 1.88))
    C.objeto(cena, "faixa", bf, M_FAIXA, pai=raiz)
    for k in range(5):
        C.caixa(bg, (X_CAB + 0.004, -0.75, 1.3 + k * 0.08), (X_CAB + 0.03, 0.75, 1.34 + k * 0.08))
    for s in (-1, 1):
        for k in range(2):
            C.caixa(bg, (X_CAB - 1.1, s * HW - 0.05 if s > 0 else -HW - 0.12, 0.55 + k * 0.28), (X_CAB - 0.5, HW + 0.12 if s > 0 else -HW + 0.05, 0.6 + k * 0.28))
        # retrovisores
        C.caixa(bg, (X_CAB - 0.3, s * (HW + 0.25) - 0.04, 2.35), (X_CAB - 0.22, s * (HW + 0.25) + 0.04, 2.85), 0.01)
        C.cilindro(bg, (X_CAB - 0.26, s * (HW - 0.05), 2.8), (X_CAB - 0.26, s * (HW + 0.22), 2.8), 0.015, 6)
    C.objeto(cena, "grade_cabine", bg, M_GRADE, pai=raiz)
    C.caixa(bv, (X_CAB + 0.002, -HW + 0.2, 2.25), (X_CAB + 0.02, HW - 0.2, 3.1))          # para-brisa
    for s in (-1, 1):
        y = s * (HW - 0.05)
        C.caixa(bv, (X_CAB - 1.1, y - 0.008, 2.25), (X_CAB - 0.2, y + 0.008, 3.05))       # janelas laterais
    C.objeto(cena, "vidros_cabine", bv, M_VIDRO, pai=raiz)
    for s in (-1, 1):
        C.caixa(bfa, (X_CAB + 0.05, s * 0.95 - 0.16, 0.88), (X_CAB + 0.1, s * 0.95 + 0.16, 1.1))
    C.objeto(cena, "farois_cabine", bfa, M_FAROL, pai=raiz)
    # chassi do cavalo + tanque + quinta roda
    ch = bmesh.new()
    for s in (-1, 1):
        C.caixa(ch, (1.0, s * 0.45 - 0.1, 0.7), (X_CAB - 0.1, s * 0.45 + 0.1, 0.95))
        C.cilindro(ch, (X_CAB - 3.5, s * 1.0, 0.85), (X_CAB - 2.4, s * 1.0, 0.85), 0.3, 16)    # tanques
    C.caixa(ch, (2.2, -0.6, 0.95), (3.4, 0.6, 1.1), 0.02)
    C.objeto(cena, "chassi_cavalo", ch, M_CHASSI, pai=raiz)


def carreta():
    """Carreta de 2 andares de X −13 a 3; o andar de cima avança sobre a cabine até X 8,8."""
    be = bmesh.new()
    # andar de baixo (rebaixado no meio)
    C.caixa(be, (-13.0, -HW, 0.95), (2.0, -HW + 0.12, 1.1))
    C.caixa(be, (-13.0, HW - 0.12, 0.95), (2.0, HW, 1.1))
    for x in np.arange(-12.8, 2.0, 0.9):   # travessas
        C.caixa(be, (x, -HW, 0.95), (x + 0.1, HW, 1.03))
    # andar de cima: vigas laterais e travessas
    for s in (-1, 1):
        C.caixa(be, (-13.0, s * HW - (0.12 if s > 0 else 0), 3.05), (8.9, s * HW + (0 if s > 0 else 0.12), 3.22))
    for x in np.arange(-12.8, 8.8, 0.9):
        C.caixa(be, (x, -HW, 3.05), (x + 0.1, HW, 3.12))
    # colunas
    for x in (-12.9, -8.5, -4.2, 0.2, 2.6, 7.2):
        for s in (-1, 1):
            z0 = 0.95 if x < 3 else 3.0
            if x > 3:
                z0 = 3.35   # sobre a cabine: suportes curtos
                C.caixa(be, (x - 0.08, s * HW - 0.08, 2.6), (x + 0.08, s * HW + 0.08, 3.22))
                continue
            C.caixa(be, (x - 0.08, s * HW - 0.08, z0), (x + 0.08, s * HW + 0.08, 3.22))
    # diagonais (treliça) nos lados
    for xa, xb in ((-12.9, -8.5), (-8.5, -4.2), (-4.2, 0.2)):
        for s in (-1, 1):
            C.cilindro(be, (xa, s * HW, 1.1), (xb, s * HW, 3.05), 0.05, 6)
    # rampas traseiras (abaixadas/encostadas)
    for s in (-1, 1):
        C.caixa(be, (-14.4, s * 0.75 - 0.2, 0.25), (-13.0, s * 0.75 + 0.2, 0.33))
        C.caixa(be, (-14.2, s * 0.75 - 0.2, 2.75), (-13.0, s * 0.75 + 0.2, 2.83))
    # pino-rei e pescoço
    C.caixa(be, (1.8, -0.7, 1.1), (3.4, 0.7, 1.4), 0.02)
    C.objeto(cena, "estrutura", be, M_ESTRUT, pai=raiz, uv=1.0)


def rodas_conjunto():
    bp, ba = bmesh.new(), bmesh.new()
    for x in (7.2, 2.9, 1.6, -9.6, -10.9, -12.2):
        for s in (-1, 1):
            roda(bp, ba, (x, s * (HW - 0.2), 0.5), r=0.5, larg=0.34, lado=s)
            if x < 6:   # rodado duplo
                roda(bp, ba, (x, s * (HW - 0.56), 0.5), r=0.5, larg=0.3, lado=s, aro=0.0001)
    C.objeto(cena, "pneus", bp, M_PNEU, pai=raiz)
    C.objeto(cena, "aros", ba, M_ARO, pai=raiz)


def carros_na_carreta():
    g = novo_grupo()
    for (x, z), cor, tipo in zip(((-10.6, 1.1), (-5.9, 1.1), (-1.3, 1.1), (-9.6, 3.22), (-4.8, 3.22), (5.9, 3.22)),
                                 CORES, ("seda", "seda", "picape", "seda", "seda", "seda")):
        carro(g, Vector((x, 0, z)), cor, tipo)
    salvar_grupo(g, "carros", pai=raiz)


cavalo()
carreta()
rodas_conjunto()
carros_na_carreta()

# ================================================================= carro parado com o fundo falso
solto = C.vazio(cena, "carro_solto", loc=(4.0, -3.2, 0.0))
g = novo_grupo()
carro(g, Vector((0, 0, 0)), "#5a5a66", "seda", ang=math.pi, mala_aberta=True)        # frente para −X: a traseira fica do lado da cegonha
salvar_grupo(g, "solto", pai=solto)
# o porta-malas aberto (tampa levantada) e o compartimento escuro
bt = bmesh.new()
C.caixa(bt, (0.0, -0.78, 0.0), (0.95, 0.78, 0.05), 0.015)
m = Matrix.Translation((1.2, 0, 0.84)) @ Matrix.Rotation(math.radians(-108), 4, "Y")   # passa da vertical: não cobre a mala
bmesh.ops.transform(bt, matrix=m, verts=bt.verts)
C.objeto(cena, "tampa_mala", bt, M_CARROS["#5a5a66"], pai=solto)
bc = bmesh.new()
C.caixa(bc, (1.22, -0.78, 0.45), (2.08, 0.78, 0.47))   # assoalho escuro do compartimento
C.objeto(cena, "mala", bc, M_COMPART, pai=solto)
fundo = C.vazio(cena, "fundo_falso", pai=solto)
bf = bmesh.new()
C.caixa(bf, (0.0, -0.68, 0.0), (0.8, 0.68, 0.03), 0.01)            # tampa do fundo falso, de carpete, levantada
m = Matrix.Translation((1.25, 0, 0.83)) @ Matrix.Rotation(math.radians(-96), 4, "Y")
bmesh.ops.transform(bf, matrix=m, verts=bf.verts)
C.objeto(cena, "tampa_fundo", bf, M_CARPETE, pai=fundo)
bm, bc2 = bmesh.new(), bmesh.new()
rng = random.Random(4)
for i in range(5):
    for j in range(8):
        for k in range(2):
            x0, y0, z0 = 1.3 + i * 0.16, -0.64 + j * 0.16, 0.56 + k * 0.08
            if k == 1 and rng.random() < 0.3:
                continue
            C.caixa(bm, (x0 + 0.004, y0 + 0.004, z0), (x0 + 0.156, y0 + 0.156, z0 + 0.075), 0.004)
            C.caixa(bc2, (x0 + 0.065, y0 + 0.0, z0 - 0.002), (x0 + 0.095, y0 + 0.16, z0 + 0.077))
C.objeto(cena, "macos_carro", bm, M_MACOS, pai=fundo, uv=2.0)
C.objeto(cena, "cintas", bc2, M_CINTA, pai=fundo)

C.checar(cena, "cegonha", abertos=())
C.exportar(cena, "cegonha.glb")

if not C.SEM_RENDER:
    # chão de conferência (não exportado)
    import bpy
    chao = bmesh.new()
    C.caixa(chao, (-40, -30, -0.1), (40, 30, 0.0))
    C.objeto(cena, "asfalto_conf", chao, C.material("asfaltoConf", cor="#4a4b50"))
    C.conferencia(cena, PNG, cam_loc=(17.5, -10.5, 3.0), cam_alvo=(0.5, -0.5, 1.7), lente=17,
                  sol=((math.radians(45), 0, math.radians(-30)), 3.2), fundo="#9fd0f0", forca_fundo=0.9)
