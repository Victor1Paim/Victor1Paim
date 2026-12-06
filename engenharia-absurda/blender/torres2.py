"""Peças da parte 2 das Torres Gêmeas (vídeo 007b): o trecho em corte que CEDE (shape keys) e a coluna com a camada
contra fogo em pedaços. Com oclusão assada (AO) para o pipeline.

Uso (nuvem):  venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/torres2.py [--sem-render]
Saídas: video/public/modelos/torres2.glb · blender/torres2-blender.png

Nós:
  corte2   10 andares abertos (fachada em grade em 2 faces, núcleo, pisos de treliça). Shape keys:
           `cede` nas treliças/lajes (embarrigam até 1,2 m no meio do vão) e `curva` na fachada (colunas puxadas
           para dentro até 0,9 m no meio da altura). O pipeline anima morphTargetInfluences 0 → 1.
  coluna   coluna de aço de 1 × 1 × 4 m com a camada contra fogo (spray) em 16 placas separadas (`placa_00`…), que o
           pipeline solta e deixa cair; o aço por baixo fica à vista.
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

PNG = os.path.join(C.AQUI, "torres2-blender.png")
cena = C.cena_limpa()
LADO, PE, N_AND = 63.4, 3.66, 10
H = LADO / 2

M_ACO = C.material("acoTorre2", cor="#b8bcc4")
M_NUCLEO = C.material("nucleoTorre2", cor="#7a7f88")
M_PISO = C.material("pisoTorre2", cor="#a9a297")
M_TRELICA = C.material("trelicaTorre2", cor="#c5833d")
M_ACO_NU = C.material("acoNu", imagem_=C.imagem("aco_nu", C.manchado(256, ("#6d7480", "#636a75", "#757c87"), np.random.default_rng(3), fino=0.1)))
rng_spray = np.random.default_rng(11)
spray = C.manchado(256, ("#d9d2c2", "#cfc7b5", "#e2dccd", "#c8bfab"), rng_spray, fino=0.25)
C.discos(spray, rng_spray, 90, 1, 3, C.hexrgb("#b5ab96"))
M_SPRAY = C.material("protecaoFogo", imagem_=C.imagem("protecao_fogo", spray))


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


def corte2():
    pai = C.vazio(cena, "corte2")
    bf, bn, bp, bt = bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new()
    # fachada: colunas divididas em 6 segmentos na altura (para poderem curvar)
    for k in range(61):
        t = -H + 0.5 + k * (LADO - 1) / 60
        for s in range(6):
            z0, z1 = N_AND * PE * s / 6, N_AND * PE * (s + 1) / 6
            barra(bf, (t, H - 0.25, z0), (t, H - 0.25, z1), 0.36)
            barra(bf, (-H + 0.25, t, z0), (-H + 0.25, t, z1), 0.36)
    for j in range(N_AND + 1):
        z = j * PE
        C.caixa(bf, (-H, H - 0.5, z - 0.6), (H, H, z), 0.05)
        C.caixa(bf, (-H, -H, z - 0.6), (-H + 0.5, H - 0.5, z), 0.05)
    nx, ny = 26.5, 41.8
    for i in range(6):
        for j in range(8):
            x, y = -nx / 2 + i * nx / 5, -ny / 2 + j * ny / 7
            C.caixa(bn, (x - 0.5, y - 0.5, 0), (x + 0.5, y + 0.5, N_AND * PE))
    # lajes subdivididas (para embarrigar) e treliças em segmentos
    for j in range(1, N_AND + 1):
        z = j * PE
        tmp = bmesh.new()
        bmesh.ops.create_grid(tmp, x_segments=16, y_segments=16, size=1.0)
        for v in tmp.verts:
            v.co = Vector((v.co.x * (H - 0.5), v.co.y * (H - 0.5), z))
        bmesh.ops.solidify(tmp, geom=list(tmp.faces), thickness=0.1)
        C._junta(bp, tmp)
        for xi in np.arange(-H + 1.5, H - 1.0, 2.04):
            if -nx / 2 - 1 < xi < nx / 2 + 1:
                continue
            y0, y1, nd = -H + 0.5, H - 0.5, 14
            for d in range(nd):
                ya, yb = y0 + (y1 - y0) * d / nd, y0 + (y1 - y0) * (d + 1) / nd
                barra(bt, (xi, ya, z - 0.85), (xi, yb, z - 0.85), 0.08)
                barra(bt, (xi, ya, z - 0.85), (xi, yb, z - 0.22), 0.06)
    of = C.objeto(cena, "corte2_fachada", bf, M_ACO, pai=pai)
    C.objeto(cena, "corte2_nucleo", bn, M_NUCLEO, pai=pai)
    op = C.objeto(cena, "corte2_lajes", bp, M_PISO, pai=pai)
    ot = C.objeto(cena, "corte2_trelicas", bt, M_TRELICA, pai=pai)
    return pai, of, op, ot


def coluna():
    pai = C.vazio(cena, "coluna")
    bm = bmesh.new()
    C.caixa(bm, (-0.45, -0.45, 0), (0.45, 0.45, 4.0), 0.02)
    C.objeto(cena, "coluna_aco", bm, M_ACO_NU, pai=pai, uv=1.0)
    rnd = random.Random(5)
    k = 0
    for face in range(4):
        for faixa in range(4):
            z0, z1 = faixa * 1.0 + 0.02, faixa * 1.0 + 0.98
            ang = face * math.pi / 2
            c, s = math.cos(ang), math.sin(ang)
            esp = 0.05 + rnd.uniform(0, 0.025)
            pl = C.vazio(cena, f"placa_{k:02d}", pai=pai, loc=(c * 0.5, s * 0.5, (z0 + z1) / 2))
            bp = bmesh.new()
            C.caixa(bp, (-esp / 2, -0.48, -(z1 - z0) / 2), (esp / 2, 0.48, (z1 - z0) / 2), 0.015)
            for v in bp.verts:                                   # irregular, como espuma projetada
                v.co.x += rnd.uniform(-0.012, 0.012)
            m = __import__("mathutils").Matrix.Rotation(ang, 4, "Z")
            bmesh.ops.transform(bp, matrix=m, verts=bp.verts)
            C.objeto(cena, f"placa_{k:02d}_m", bp, M_SPRAY, pai=pl, uv=2.0)
            k += 1
    return pai


pai_c, fach, lajes, trel = corte2()
col = coluna()
col.location = (90, 0, 0)

C.checar(cena, "torres2", limite=150_000, abertos=())


def forma(ob, nome, desloc):
    ob.shape_key_add(name="Basis")
    sk = ob.shape_key_add(name=nome)
    for i, v in enumerate(ob.data.vertices):
        sk.data[i].co = v.co + Vector(desloc(v.co))


ALT = N_AND * PE
# pisos embarrigam: deslocamento para baixo ∝ seno ao longo do vão, maior nos andares do meio (os aquecidos)
forma(trel, "cede", lambda co: (0, 0, -1.2 * math.sin(math.pi * (co.y + H) / LADO) * (0.4 + 0.6 * math.sin(math.pi * co.z / ALT))))
forma(lajes, "cede", lambda co: (0, 0, -1.2 * math.sin(math.pi * (co.y + H) / LADO) * math.sin(math.pi * (co.x + H) / LADO) * (0.4 + 0.6 * math.sin(math.pi * co.z / ALT))))
# fachada puxada para dentro no meio da altura (face +Y vai para −Y; face −X vai para +X)
forma(fach, "curva", lambda co: ((0.9 if co.x < -H + 1.2 else 0) * math.sin(math.pi * co.z / ALT),
                                 (-0.9 if co.y > H - 1.2 else 0) * math.sin(math.pi * co.z / ALT), 0))

# oclusão assada nas peças grandes (a coluna também)
C.assar_ao([fach, lajes, trel], res=2048)
C.assar_ao([o for o in cena.objects if o.type == "MESH" and o.name.startswith("coluna_aco")], res=1024)

col["pos"] = tuple(col.location); col.location = (0, 0, 0)
C.exportar(cena, "torres2.glb")

if not C.SEM_RENDER:
    col.location = col["pos"]
    for ob, nome in ((trel, "cede"), (lajes, "cede"), (fach, "curva")):
        ob.data.shape_keys.key_blocks[nome].value = 1.0
    chao = bmesh.new(); C.caixa(chao, (-200, -200, -1), (200, 200, 0))
    C.objeto(cena, "chao_conf", chao, C.material("chaoConf", cor="#d9dde2"))
    C.conferencia(cena, PNG, cam_loc=(70, -95, 30), cam_alvo=(0, 10, 16), lente=24,
                  sol=((math.radians(55), 0, math.radians(-25)), 3.0), fundo="#cfe3f2", forca_fundo=0.9)
