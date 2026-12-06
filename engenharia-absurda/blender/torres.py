"""Torres Gêmeas genéricas (vídeo 007) + trecho em corte para diagramas + aviões genéricos (707 e 767, sem marcas).

Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/torres.py [--sem-render]
Saídas: video/public/modelos/torres.glb · blender/torres-blender.png

Nós do glTF (cada um com origem própria, o pipeline posiciona):
  torre_norte  (com antena)   torre_sul     planta 63,4 × 63,4 m, 110 andares (~417 m), origem no centro da base
  corte        trecho de 10 andares aberto: fachada em grade (2 faces), núcleo, pisos de treliça; origem no centro do piso
  a707 / a767  silhuetas de avião (4 e 2 motores), frente para +X, origem no centro da fuselagem
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import comum as C  # noqa: E402

PNG = os.path.join(C.AQUI, "torres-blender.png")
cena = C.cena_limpa()
LADO, ANDARES, PE = 63.4, 110, 3.66
ALT = ANDARES * PE + 14.0   # ~417 m com a coroa


def tex_fachada(n=1024):
    """Tile = 8 colunas × 8 andares (8 m × 29 m): colunas de aço claras, fresta escura de janela entre elas,
    faixa de andar técnico a cada tile alternado (desenhada no fim de cada tile)."""
    rng = np.random.default_rng(1973)
    img = np.ones((n, n, 3)) * np.array(C.hexrgb("#c9ccd1"))
    img *= (0.95 + 0.06 * C.ruido_periodico(n, 32, rng))[..., None]
    cols, lin = 8, 8
    cw, lh = n // cols, n // lin
    for i in range(cols):
        x0 = i * cw + int(cw * 0.42)
        img[:, x0:x0 + int(cw * 0.36)] = C.hexrgb("#3a4452")                 # janela estreita
        img[:, x0 + int(cw * 0.36):x0 + int(cw * 0.36) + 3] = C.hexrgb("#9aa0aa")
    for j in range(lin):
        y = j * lh
        img[y:y + 6] = C.hexrgb("#b3b7be")                                     # linha do piso
    img *= (0.96 + 0.05 * rng.random((n, 1, 1)))
    return img


M_FACHADA = C.material("fachadaTorre", imagem_=C.imagem("fachada_torre", tex_fachada()))
M_TOPO = C.material("topoTorre", cor="#8e939b")
M_ACO = C.material("acoTorre", cor="#b8bcc4")
M_NUCLEO = C.material("nucleoTorre", cor="#7a7f88")
M_PISO = C.material("pisoTorre", cor="#a9a297")
M_TRELICA = C.material("trelicaTorre", cor="#c5833d")
M_AVIAO = C.material("aviaoSilhueta", cor="#3b4049")


def barra(bm, a, b, esp):
    a, b = Vector(a), Vector(b)
    d = b - a
    if d.length < 1e-4:
        return
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    for v in tmp.verts:
        v.co = Vector((v.co.x * esp, v.co.y * esp, (v.co.z + 0.5) * d.length))
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(tmp, matrix=rot, verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=a, verts=tmp.verts)
    C._junta(bm, tmp)


def torre(nome, antena):
    pai = C.vazio(cena, nome)
    h = LADO / 2
    bm = bmesh.new()
    C.caixa(bm, (-h, -h, 8.0), (h, h, ALT))
    # UV da fachada: U pela largura (8 m por tile), V pela altura (29,3 m por tile)
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        for l in f.loops:
            co = l.vert.co
            if abs(n.z) > 0.7:
                l[uv].uv = (co.x / 8, co.y / 8)
            else:
                l[uv].uv = ((co.y if abs(n.x) > 0.5 else co.x) / 8, co.z / 29.3)
    C.objeto(cena, nome + "_fachada", bm, M_FACHADA, pai=pai, uv=False)
    # base: arcos góticos ("tridentes") a cada 3 colunas, colunas mais grossas embaixo
    bb = bmesh.new()
    for face in range(4):
        ang = face * math.pi / 2
        c, s = math.cos(ang), math.sin(ang)
        for i in range(21):
            t = -h + 1.5 + i * (LADO - 3) / 20
            x, y = t * c - (h - 0.4) * s, t * s + (h - 0.4) * c
            barra(bb, (x, y, 0), (x, y, 8.0), 1.6)
            if i < 20:
                t2 = -h + 1.5 + (i + 1) * (LADO - 3) / 20
                x2, y2 = t2 * c - (h - 0.4) * s, t2 * s + (h - 0.4) * c
                xm, ym = (x + x2) / 2, (y + y2) / 2
                barra(bb, (x, y, 8.0), (xm, ym, 11.0), 0.9)
                barra(bb, (x2, y2, 8.0), (xm, ym, 11.0), 0.9)
    C.caixa(bb, (-h + 2, -h + 2, 0), (h - 2, h - 2, 8.0))                      # saguão recuado
    C.objeto(cena, nome + "_base", bb, M_ACO, pai=pai)
    bt = bmesh.new()
    C.caixa(bt, (-h - 0.3, -h - 0.3, ALT), (h + 0.3, h + 0.3, ALT + 1.2), 0.2)  # coroa
    C.caixa(bt, (-12, -18, ALT + 1.2), (12, 18, ALT + 6))                       # casa de máquinas
    if antena:
        C.cilindro(bt, (0, 0, ALT + 6), (0, 0, ALT + 30), 3.0, 10)
        C.cilindro(bt, (0, 0, ALT + 30), (0, 0, ALT + 110), 1.0, 8)
    C.objeto(cena, nome + "_topo", bt, M_TOPO, pai=pai)
    return pai


def corte():
    """10 andares abertos: fachada em grade em duas faces (as outras duas ficam abertas), núcleo e pisos de treliça."""
    pai = C.vazio(cena, "corte")
    h = LADO / 2
    n_and = 10
    bf, bn, bp, bt = bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new()
    for k in range(61):                                                     # 61 colunas por face (1,02 m entre eixos)
        t = -h + 0.5 + k * (LADO - 1) / 60
        barra(bf, (t, h - 0.25, 0), (t, h - 0.25, n_and * PE), 0.36)        # face de trás (+Y)
        barra(bf, (-h + 0.25, t, 0), (-h + 0.25, t, n_and * PE), 0.36)      # face da esquerda (−X)
    for j in range(n_and + 1):                                              # vigas de borda (spandrels)
        z = j * PE
        C.caixa(bf, (-h, h - 0.5, z - 0.6), (h, h, z), 0.05)
        C.caixa(bf, (-h, -h, z - 0.6), (-h + 0.5, h - 0.5, z), 0.05)
    C.objeto(cena, "corte_fachada", bf, M_ACO, pai=pai)
    nx, ny = 26.5, 41.8                                                     # núcleo retangular
    for i in range(6):
        for j in range(8):
            x = -nx / 2 + i * nx / 5
            y = -ny / 2 + j * ny / 7
            C.caixa(bn, (x - 0.5, y - 0.5, 0), (x + 0.5, y + 0.5, n_and * PE))
    C.objeto(cena, "corte_nucleo", bn, M_NUCLEO, pai=pai)
    for j in range(1, n_and + 1):                                           # lajes finas
        z = j * PE
        C.caixa(bp, (-h + 0.5, -h + 0.5, z - 0.1), (h - 0.5, h - 0.5, z), 0.0)
    C.objeto(cena, "corte_lajes", bp, M_PISO, pai=pai)
    # treliças dos pisos: do núcleo até a fachada, em dois sentidos, a cada 2 m (banzo de cima, de baixo e diagonais)
    for j in range(1, n_and + 1):
        z = j * PE - 0.1
        for xi in np.arange(-h + 1.5, h - 1.0, 2.04):
            if -nx / 2 - 1 < xi < nx / 2 + 1:
                continue
            for (y0, y1) in ((-h + 0.5, h - 0.5),):
                barra(bt, (xi, y0, z - 0.75), (xi, y1, z - 0.75), 0.08)
                n_d = 14
                for d in range(n_d):
                    ya = y0 + (y1 - y0) * d / n_d
                    yb = y0 + (y1 - y0) * (d + 1) / n_d
                    barra(bt, (xi, ya, z - 0.75), (xi, yb, z - 0.12), 0.06)
    C.objeto(cena, "corte_trelicas", bt, M_TRELICA, pai=pai)
    return pai


def aviao(nome, motores, comp):
    """Silhueta de jato genérica: fuselagem, asas enflechadas, estabilizadores e motores sob as asas."""
    pai = C.vazio(cena, nome)
    bm = bmesh.new()
    r = comp * 0.055
    C.cilindro(bm, (-comp / 2 + r * 2, 0, 0), (comp / 2 - r * 2.2, 0, 0), r, 16)
    C.cilindro(bm, (comp / 2 - r * 2.2, 0, 0), (comp / 2, 0, -r * 0.2), r, 16, r2=r * 0.15)        # nariz
    C.cilindro(bm, (-comp / 2, 0, r * 0.4), (-comp / 2 + r * 2, 0, 0), r * 0.25, 16, r2=r)         # cauda
    env = comp * 0.95
    for s in (-1, 1):
        C.prisma(bm, [(comp * 0.05, 0, -r * 0.3), (comp * 0.18, 0, -r * 0.3), (comp * 0.18, s * 0.01, -r * 0.2), (comp * 0.05, s * 0.01, -r * 0.2)],
                 [(-comp * 0.12, s * env / 2, -r * 0.1), (-comp * 0.06, s * env / 2, -r * 0.1), (-comp * 0.06, s * env / 2 + s * 0.01, 0), (-comp * 0.12, s * env / 2 + s * 0.01, 0)])
        C.prisma(bm, [(-comp * 0.40, 0, r * 0.3), (-comp * 0.33, 0, r * 0.3), (-comp * 0.33, s * 0.01, r * 0.35), (-comp * 0.40, s * 0.01, r * 0.35)],
                 [(-comp * 0.49, s * comp * 0.17, r * 0.5), (-comp * 0.45, s * comp * 0.17, r * 0.5), (-comp * 0.45, s * comp * 0.17 + s * 0.01, r * 0.55), (-comp * 0.49, s * comp * 0.17 + s * 0.01, r * 0.55)])
        pos = (0.22, 0.42) if motores == 4 else (0.3,)
        for p in pos:
            y = s * env / 2 * p
            x = comp * 0.1 - abs(y) * 0.45
            C.cilindro(bm, (x + comp * 0.06, y, -r * 0.9), (x - comp * 0.04, y, -r * 0.9), r * (0.32 if motores == 2 else 0.22), 12)
    C.prisma(bm, [(-comp * 0.36, -0.2, r), (-comp * 0.27, -0.2, r), (-comp * 0.27, 0.2, r), (-comp * 0.36, 0.2, r)],
             [(-comp * 0.5, -0.15, r + comp * 0.16), (-comp * 0.45, -0.15, r + comp * 0.16), (-comp * 0.45, 0.15, r + comp * 0.16), (-comp * 0.5, 0.15, r + comp * 0.16)])
    C.objeto(cena, nome + "_corpo", bm, M_AVIAO, pai=pai)
    return pai


tn = torre("torre_norte", True)
ts = torre("torre_sul", False)
ts.location = (90, -40, 0)
cr = corte()
cr.location = (-160, 0, 0)
a7 = aviao("a707", 4, 46.6)
a7.location = (0, -160, 250)
a76 = aviao("a767", 2, 48.5)
a76.location = (0, -160, 200)

C.checar(cena, "torres", limite=150_000, abertos=())
# exporta com cada nó na origem (o pipeline posiciona)
for o in (tn, ts, cr, a7, a76):
    o["pos_conferencia"] = tuple(o.location)
    o.location = (0, 0, 0)
C.exportar(cena, "torres.glb")

if not C.SEM_RENDER:
    for o in (tn, ts, cr, a7, a76):
        o.location = o["pos_conferencia"]
    chao = bmesh.new()
    C.caixa(chao, (-800, -800, -1), (800, 800, 0))
    C.objeto(cena, "chao_conf", chao, C.material("chaoConf", cor="#9a9c9e"))
    C.conferencia(cena, PNG, cam_loc=(380, -620, 120), cam_alvo=(0, 0, 210), lente=26,
                  sol=((math.radians(50), 0, math.radians(-35)), 3.0), fundo="#9fd0f0", forca_fundo=0.9)
