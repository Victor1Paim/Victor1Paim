"""Torre Eiffel genérica em treliça (vídeo 006) — 300 m + antena, ferro pintado.

Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/torre.py [--sem-render]
Uso (PC):     blender --background --python engenharia-absurda/blender/torre.py [-- --sem-render]
Saídas: video/public/modelos/torre.glb · blender/torre-blender.png

Origem no centro da base, Z para cima (Y no three). Pés nos cantos (±, ±) ao longo das diagonais; arcos decorativos entre
os pés; 1º andar a 57 m, 2º a 115 m, 3º (cabine) a 276 m, topo a 300 m e antena até 324 m. Objetos separados:
  estrutura   pés, eixo e treliça      arcos      os quatro arcos do 1º andar
  andares     plataformas e guarda-corpos      topo    cabine, lanterna e antena
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

import comum as C  # noqa: E402

PNG = os.path.join(C.AQUI, "torre-blender.png")
cena = C.cena_limpa()

H_JUNTA = 115.0   # os quatro pés se juntam no 2º andar
H1, H2, H3, HTOPO = 57.0, 115.0, 276.0, 300.0


def meia(h):
    """Meia largura externa da torre na altura h (perfil exponencial, como a curva dos pés)."""
    return 3.2 + 59.3 * math.exp(-h / 74.0)


def lado_pe(h):
    """Lado da seção quadrada de cada pé até o 2º andar."""
    return 15.0 - 7.0 * (h / H_JUNTA)


def tex_ferro(n=512):
    rng = np.random.default_rng(1889)
    img = C.manchado(n, ("#7a5f45", "#735a41", "#806549", "#6d553e"), rng, fino=0.12)
    C.discos(img, rng, 160, 1.2, 2.4, C.hexrgb("#4f3d2c"))     # cabeças de rebite
    return img


M_FERRO = C.material("ferroTorre", imagem_=C.imagem("ferro_torre", tex_ferro()))
M_ANDAR = C.material("andarTorre", imagem_=C.imagem("andar_torre", C.manchado(256, ("#6a523b", "#634c37", "#705740"), np.random.default_rng(3), fino=0.1)))
M_CABINE = C.material("cabineTorre", cor="#8a6e52")
M_LAMP = C.material("lampadaTorre", cor="#fff1b8", emissao="#ffe2a0")


def barra(bm, a, b, esp):
    """Barra de seção quadrada entre a e b (caixa orientada, 12 triângulos)."""
    a, b = Vector(a), Vector(b)
    d = b - a
    L = d.length
    if L < 1e-4:
        return
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    for v in tmp.verts:
        v.co = Vector((v.co.x * esp, v.co.y * esp, (v.co.z + 0.5) * L))
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(tmp, matrix=rot, verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=a, verts=tmp.verts)
    C._junta(bm, tmp)


def cantos_pe(sx, sy, h):
    """4 cantos (x, y) da seção de um pé no quadrante (sx, sy), na altura h."""
    m = meia(h)
    s = lado_pe(h)
    xo, yo = sx * m, sy * m              # canto externo
    xi, yi = sx * (m - s), sy * (m - s)  # canto interno
    return [(xo, yo), (xi, yo), (xi, yi), (xo, yi)]


def estrutura():
    bm = bmesh.new()
    # --- quatro pés (0 → 115 m), seção quadrada que afina, com X em cada face
    niveis = np.linspace(0, H_JUNTA, 21)
    for sx in (-1, 1):
        for sy in (-1, 1):
            prev = None
            for h in niveis:
                cs = [Vector((x, y, h)) for x, y in cantos_pe(sx, sy, h)]
                if prev is not None:
                    for k in range(4):
                        barra(bm, prev[k], cs[k], 1.1)                                  # montantes
                        j = (k + 1) % 4
                        barra(bm, prev[k], cs[j], 0.45)                                 # X da face
                        barra(bm, prev[j], cs[k], 0.45)
                for k in range(4):                                                       # cinta horizontal
                    barra(bm, cs[k], cs[(k + 1) % 4], 0.5)
                prev = cs
    # --- eixo único (115 → 276 m): 4 montantes nos cantos e X nas faces
    niveis = np.linspace(H_JUNTA, H3, 24)
    prev = None
    for h in niveis:
        m = meia(h)
        cs = [Vector((sx * m, sy * m, h)) for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
        if prev is not None:
            for k in range(4):
                j = (k + 1) % 4
                barra(bm, prev[k], cs[k], 1.0)
                barra(bm, prev[k], cs[j], 0.35)
                barra(bm, prev[j], cs[k], 0.35)
        for k in range(4):
            barra(bm, cs[k], cs[(k + 1) % 4], 0.4)
        prev = cs
    # contraventamento interno entre os pés na altura do 1º andar (vigas mestras)
    for h in (H1 - 3.5, H1):
        m = meia(h)
        s = lado_pe(h)
        for sx, sy, tx, ty in ((1, 1, -1, 1), (-1, 1, -1, -1), (-1, -1, 1, -1), (1, -1, 1, 1)):
            a = Vector((sx * (m - s * 0.5), sy * (m - s * 0.5), h))
            b = Vector((tx * (m - s * 0.5), ty * (m - s * 0.5), h))
            barra(bm, a, b, 1.6)
    return C.objeto(cena, "estrutura", bm, M_FERRO, uv=0.25)


def arcos():
    """Arcos decorativos entre pés vizinhos, nas quatro faces, do chão até ~40 m."""
    bm = bmesh.new()
    for face in range(4):
        ang = face * math.pi / 2
        c, s = math.cos(ang), math.sin(ang)
        pts = []
        for i in range(25):
            t = i / 24
            # arco abatido: parte de dentro de um pé (h≈0) e chega ao outro, alto no meio
            u = -1 + 2 * t
            h = 6 + 33 * (1 - u * u) ** 0.85
            m = meia(h)
            sp = lado_pe(h)
            x = u * (m - sp)               # ao longo da face
            y = meia(h) - 0.6              # rente à face externa
            pts.append(Vector((x * c - y * s, x * s + y * c, h)))
        for a, b in zip(pts, pts[1:]):
            barra(bm, a, b, 1.3)
            barra(bm, a - Vector((0, 0, 2.2)), b - Vector((0, 0, 2.2)), 0.7)
        for k in range(1, 24, 2):          # raios ligando os dois arcos (renda de ferro)
            barra(bm, pts[k], pts[k] - Vector((0, 0, 2.2)), 0.35)
    return C.objeto(cena, "arcos", bm, M_FERRO, uv=0.25)


def andares():
    bm = bmesh.new()
    for h, alt, folga in ((H1, 5.0, 2.0), (H2, 3.5, 1.5)):
        m = meia(h) + folga
        mi = meia(h) - lado_pe(h) * (0.9 if h < H_JUNTA else 0.6)
        # anel quadrado (4 caixas sem sobreposição)
        C.caixa(bm, (-m, -m, h - alt), (m, -mi, h), 0.15)
        C.caixa(bm, (-m, mi, h - alt), (m, m, h), 0.15)
        C.caixa(bm, (-m, -mi, h - alt), (-mi, mi, h), 0.15)
        C.caixa(bm, (mi, -mi, h - alt), (m, mi, h), 0.15)
        # guarda-corpo: montantes e corrimão
        for sx in (-1, 1):
            C.caixa(bm, (sx * m - 0.15, -m, h), (sx * m + 0.15, m, h + 0.2))
            C.caixa(bm, (sx * m - 0.1, -m, h + 1.6), (sx * m + 0.1, m, h + 1.75))
        for sy in (-1, 1):
            C.caixa(bm, (-m + 0.15, sy * m - 0.15, h), (m - 0.15, sy * m + 0.15, h + 0.2))
            C.caixa(bm, (-m + 0.1, sy * m - 0.1, h + 1.6), (m - 0.1, sy * m + 0.1, h + 1.75))
        n = int(2 * m / 3)
        for i in range(n + 1):
            t = -m + 2 * m * i / n
            for p in ((t, -m), (t, m), (-m, t), (m, t)):
                C.caixa(bm, (p[0] - 0.08, p[1] - 0.08, h + 0.2), (p[0] + 0.08, p[1] + 0.08, h + 1.6))
    return C.objeto(cena, "andares", bm, M_ANDAR, uv=0.5)


def topo():
    pai = C.vazio(cena, "topo")
    bm = bmesh.new()
    m = meia(H3) + 1.2
    C.caixa(bm, (-m, -m, H3 - 2.5), (m, m, H3), 0.1)                  # piso do 3º andar
    C.caixa(bm, (-m + 1.4, -m + 1.4, H3), (m - 1.4, m - 1.4, H3 + 5.5), 0.1)   # cabine envidraçada
    C.caixa(bm, (-m + 1.0, -m + 1.0, H3 + 5.5), (m - 1.0, m - 1.0, H3 + 6.5), 0.1)
    # lanterna em degraus até 300 m
    for i, (r, z0, z1) in enumerate(((4.2, H3 + 6.5, H3 + 12), (3.2, H3 + 12, H3 + 17), (2.2, H3 + 17, H3 + 21.5), (1.4, H3 + 21.5, HTOPO))):
        C.cilindro(bm, (0, 0, z0), (0, 0, z1), r, 12)
    C.cilindro(bm, (0, 0, HTOPO), (0, 0, HTOPO + 24), 0.45, 8)     # antena
    C.objeto(cena, "cabine", bm, M_CABINE, pai=pai, uv=0.5)
    bl = bmesh.new()
    C.esfera(bl, (0, 0, HTOPO + 1.5), 1.3, sub=2)
    C.objeto(cena, "farol", bl, M_LAMP, pai=pai)
    return pai


estrutura()
arcos()
andares()
topo()

C.checar(cena, "torre", limite=150_000)
C.exportar(cena, "torre.glb")

if not C.SEM_RENDER:
    chao = bmesh.new()
    C.caixa(chao, (-400, -400, -1), (400, 400, 0))
    C.objeto(cena, "gramado", chao, C.material("gramado", cor="#7fb35a"))
    C.conferencia(cena, PNG, cam_loc=(250, -330, 60), cam_alvo=(0, 0, 145), lente=28,
                  sol=((math.radians(45), 0, math.radians(-40)), 3.2), fundo="#9fd0f0", forca_fundo=0.9)
