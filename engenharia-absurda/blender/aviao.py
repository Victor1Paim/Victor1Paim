"""Jato de passageiros genérico de 4 motores (vídeo 008, ~70 m, sem marca nem pintura de companhia) + perfil de asa.

Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/aviao.py [--sem-render]
Saídas: video/public/modelos/aviao.glb · blender/aviao-blender.png

Nós: `jato` (frente para +X, origem no chão sob o centro da asa; filhos `flap_e` e `flap_d` com pivô na borda de fuga,
`trem` com as rodas) e `aerofolio` (perfil curvo extrudado, corda 6 m, envergadura 3 m, origem no bordo de ataque).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

import comum as C  # noqa: E402

PNG = os.path.join(C.AQUI, "aviao-blender.png")
cena = C.cena_limpa()
L, R0, Z0 = 70.0, 3.25, 6.2      # comprimento, raio da fuselagem, altura do eixo da fuselagem


def tex_fuselagem(n=1024):
    img = np.ones((n, n, 3)) * np.array(C.hexrgb("#f2f1ec"))
    img[int(n * 0.62):] = C.hexrgb("#c9ccd2")                                  # barriga cinza
    img[int(n * 0.55):int(n * 0.58)] = C.hexrgb("#2f5f8a")                     # faixa azul genérica
    for i in range(0, n, 22):                                                  # janelas
        img[int(n * 0.40):int(n * 0.45), i + 6:i + 14] = C.hexrgb("#2b3340")
    return img


M_FUS = C.material("fuselagemJato", imagem_=C.imagem("fuselagem_jato", tex_fuselagem()))
M_ASA = C.material("asaJato", cor="#d9dbe0")
M_MOTOR = C.material("motorJato", cor="#c4c7cd")
M_ESCURO = C.material("pneuJato", cor="#1d1d24")
M_JANELA = C.material("cabineJato", cor="#2b3340")
M_PERFIL = C.material("perfilAsa", cor="#d9dbe0")


def fuselagem(bm):
    segs, lados = 40, 24
    aneis = []
    for i in range(segs + 1):
        x = -L / 2 + L * i / segs
        u = i / segs
        if u < 0.1:                                       # cauda afinando e subindo
            r = R0 * (0.25 + 0.75 * (u / 0.1) ** 0.7); dz = 1.6 * (1 - u / 0.1)
        elif u > 0.88:                                    # nariz
            k = (u - 0.88) / 0.12; r = R0 * math.sqrt(max(0.0, 1 - k * k)) * 0.98 + 0.02; dz = -0.4 * k
        else:
            r = R0; dz = 0
        aneis.append([bm.verts.new((x, r * math.cos(2 * math.pi * j / lados), Z0 + dz + r * math.sin(2 * math.pi * j / lados))) for j in range(lados)])
    uv = bm.loops.layers.uv.verify()
    for i in range(segs):
        for j in range(lados):
            jj = (j + 1) % lados
            f = bm.faces.new((aneis[i][j], aneis[i + 1][j], aneis[i + 1][jj], aneis[i][jj]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[uv].uv = (a / segs * 8, 1 - ((b / lados + 0.25) % 1.0))
    bm.faces.new(aneis[0][::-1])
    bm.faces.new(aneis[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)


def asa_plana(bm, raiz, ponta, corda_r, corda_p, esp, enfl, diedro=0.0):
    """Asa (ou estabilizador) como prisma afinando: raiz em y=0, ponta em y=±env/2."""
    for s in (-1, 1):
        x0, y0, z0 = raiz
        xp = x0 - enfl
        base = [(x0, s * y0, z0), (x0 - corda_r, s * y0, z0), (xp - corda_p, s * ponta, z0 + diedro), (xp, s * ponta, z0 + diedro)]
        topo = [(x, y, z + esp) for x, y, z in base]
        if s < 0:
            base, topo = base[::-1], topo[::-1]
        C.prisma(bm, base, topo)


jato = C.vazio(cena, "jato")
bm = bmesh.new(); fuselagem(bm); C.objeto(cena, "fuselagem", bm, M_FUS, pai=jato, uv=False)
ba = bmesh.new()
asa_plana(ba, (8.0, 2.5, Z0 - 2.2), 32.0, 14.0, 4.0, 0.7, 17.0, diedro=2.2)      # asas
asa_plana(ba, (-26.0, 1.5, Z0 + 0.8), 11.0, 7.0, 2.5, 0.35, 7.0, diedro=0.8)      # estabilizador horizontal
C.prisma(ba, [(-24.0, -0.3, Z0 + R0 - 0.3), (-34.0, -0.3, Z0 + R0 - 0.3), (-34.0, 0.3, Z0 + R0 - 0.3), (-24.0, 0.3, Z0 + R0 - 0.3)],
         [(-31.5, -0.2, Z0 + 15.5), (-36.5, -0.2, Z0 + 15.5), (-36.5, 0.2, Z0 + 15.5), (-31.5, 0.2, Z0 + 15.5)])       # deriva
C.objeto(cena, "asas", ba, M_ASA, pai=jato)
bmo = bmesh.new()
for s in (-1, 1):
    for frac in (0.36, 0.66):
        y = s * (2.5 + frac * 29.5)
        x = 8.0 - abs(y) * 17.0 / 32.0 + 3.5
        z = Z0 - 2.2 + frac * 2.2 - 2.0
        C.cilindro(bmo, (x + 3.0, y, z), (x - 3.2, y, z), 1.25, 16)
        C.cilindro(bmo, (x + 1.0, y, z + 1.1), (x - 2.0, y, z + 1.6), 0.25, 6)      # pilone
C.objeto(cena, "motores", bmo, M_MOTOR, pai=jato)
bc = bmesh.new()
C.esfera(bc, (L / 2 - 4.2, 0, Z0 + 1.0), 1.6, escala=(1.0, 1.0, 0.45), sub=2)        # para-brisa escuro
C.objeto(cena, "cabine_vidro", bc, M_JANELA, pai=jato)
# flaps: placas na borda de fuga, pivô na borda (o pipeline gira em torno do eixo y local)
for s, nome in ((-1, "flap_e"), (1, "flap_d")):
    pv = C.vazio(cena, nome, pai=jato, loc=(8.0 - 14.0 - 4.0, s * 9.0, Z0 - 2.1))
    bf = bmesh.new()
    C.prisma(bf, [(0, 0, 0), (-3.0, 0, -0.1), (-3.0 - 2.5, s * 16, 0.6), (-2.5, s * 16, 0.7)],
             [(0, 0, 0.35), (-3.0, 0, 0.2), (-3.0 - 2.5, s * 16, 0.85), (-2.5, s * 16, 0.95)])
    C.objeto(cena, nome + "_placa", bf, M_ASA, pai=pv)
# trem de pouso
trem = C.vazio(cena, "trem", pai=jato)
bt = bmesh.new()
for x, y in ((L / 2 - 9, 0), (2, 3.5), (2, -3.5), (-2, 5.5), (-2, -5.5)):
    C.cilindro(bt, (x, y, Z0 - R0), (x, y, 1.3), 0.25, 8)
    for dx in (-0.9, 0.9):
        C.cilindro(bt, (x + dx, y - 0.45, 0.65), (x + dx, y + 0.45, 0.65), 0.65, 14)
C.objeto(cena, "rodas", bt, M_ESCURO, pai=trem)


def aerofolio():
    """Perfil curvo (NACA 4412 aproximado), corda 6 m, extrudado 3 m em Y."""
    pai = C.vazio(cena, "aerofolio")
    bm = bmesh.new()
    m, p, t, c = 0.04, 0.4, 0.12, 6.0
    pts_u, pts_l = [], []
    for i in range(41):
        x = (1 - math.cos(math.pi * i / 40)) / 2
        yt = 5 * t * (0.2969 * math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4)
        yc = m / p ** 2 * (2 * p * x - x * x) if x < p else m / (1 - p) ** 2 * ((1 - 2 * p) + 2 * p * x - x * x)
        pts_u.append((x * c, (yc + yt) * c)); pts_l.append((x * c, (yc - yt) * c))
    perfil = pts_u[::-1] + pts_l[1:-1]
    a = [bm.verts.new((-x, -1.5, z)) for x, z in perfil]
    b = [bm.verts.new((-x, 1.5, z)) for x, z in perfil]
    n = len(perfil)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(a[::-1]); bm.faces.new(b)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    C.objeto(cena, "aerofolio_corpo", bm, M_PERFIL, pai=pai)
    return pai


af = aerofolio()
af.location = (0, 40, 8)
C.checar(cena, "aviao", limite=150_000)
af["pos"] = tuple(af.location); af.location = (0, 0, 0)
C.exportar(cena, "aviao.glb")

if not C.SEM_RENDER:
    af.location = af["pos"]
    chao = bmesh.new()
    C.caixa(chao, (-200, -200, -1), (200, 200, 0))
    C.objeto(cena, "pista_conf", chao, C.material("pistaConf", cor="#5a5b62"))
    C.conferencia(cena, PNG, cam_loc=(70, -70, 22), cam_alvo=(0, 0, 6), lente=24,
                  sol=((math.radians(50), 0, math.radians(-30)), 3.0), fundo="#9fd0f0", forca_fundo=0.9)
