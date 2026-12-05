"""Túnel do Banco Central (teste do Blender) — trecho de 12 m.

Uso:  blender --background --python engenharia-absurda/blender/tunel.py
Saídas:
  engenharia-absurda/video/public/modelos/tunel.glb   (glTF binário para o pipeline Remotion + three.js)
  engenharia-absurda/blender/tunel-blender.png         (render de comparação, Eevee, 1080×1920)

Convenções: metros; eixo +X ao longo do túnel; origem no começo do trecho, no centro do piso.
No Blender o Z é para cima; o exportador glTF converte para Y para cima (three.js).
"""
import math
import os
import random
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, ".."))
GLB = os.path.join(RAIZ, "video", "public", "modelos", "tunel.glb")
PNG = os.path.join(AQUI, "tunel-blender.png")
SEM_RENDER = "--sem-render" in sys.argv

COMP = 12.0          # comprimento do trecho
LARG = 1.9           # largura da seção
ALT = 1.98           # altura da escavação (vão livre sob as vigas ≈ 1,72 m)
PASSO_ESCORA = 1.6
PASSO_LAMPADA = 4.0
TINTA = (0x14 / 255, 0x12 / 255, 0x17 / 255)

random.seed(2005)
np.random.seed(2005)


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


# ---------------------------------------------------------------- cena limpa
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
cena.unit_settings.system = "METRIC"
cena.unit_settings.scale_length = 1.0


# ---------------------------------------------------------------- texturas (pintadas em numpy, repetíveis)
def ruido_periodico(n, celulas, rng):
    """Ruído de valor bilinear que repete nas bordas (textura tileável)."""
    g = rng.random((celulas, celulas))
    t = np.arange(n) * celulas / n
    i0 = np.floor(t).astype(int) % celulas
    i1 = (i0 + 1) % celulas
    f = t - np.floor(t)
    f = f * f * (3 - 2 * f)
    a = g[i0][:, i0] * (1 - f)[None, :] + g[i0][:, i1] * f[None, :]
    b = g[i1][:, i0] * (1 - f)[None, :] + g[i1][:, i1] * f[None, :]
    return a * (1 - f)[:, None] + b * f[:, None]


def fbm(n, rng, oitavas=((4, 0.5), (8, 0.25), (16, 0.15), (32, 0.1))):
    return sum(ruido_periodico(n, c, rng) * p for c, p in oitavas)


def discos(img, n, rng, qtd, rmin, rmax, cor, contorno=None, achatar=1.0):
    yy, xx = np.mgrid[0:n, 0:n]
    for _ in range(qtd):
        cx, cy = rng.random() * n, rng.random() * n
        r = rmin + rng.random() * (rmax - rmin)
        dx = (xx - cx + n / 2) % n - n / 2      # distância com repetição
        dy = (yy - cy + n / 2) % n - n / 2
        d = np.sqrt(dx * dx + (dy / achatar) ** 2)
        if contorno is not None:
            img[d < r + 2.5] = contorno
        img[d < r] = cor


def imagem(nome, arr):
    n_y, n_x, _ = arr.shape
    im = bpy.data.images.new(nome, n_x, n_y, alpha=False)
    rgba = np.concatenate([arr, np.ones((n_y, n_x, 1))], axis=2).astype(np.float32)
    # Blender guarda as linhas de baixo para cima; as cores vêm em sRGB (a imagem é sRGB)
    im.pixels.foreach_set(rgba[::-1].ravel())
    im.file_format = "PNG"
    im.pack()
    return im


def tex_terra(n=1024):
    rng = np.random.default_rng(5)
    v = fbm(n, rng)
    v = (v - v.min()) / (v.max() - v.min())
    tons = np.array([hexrgb(c) for c in ("#6e4428", "#7a4c2c", "#8a5a36", "#9a6a42", "#a57650")])
    idx = np.clip((v * len(tons)).astype(int), 0, len(tons) - 1)   # manchas em degraus: cara de pintado à mão
    img = tons[idx]
    fino = ruido_periodico(n, 128, rng)[..., None]
    img = img * (0.93 + 0.12 * fino)
    discos(img, n, rng, 260, 1.5, 4, hexrgb("#5a3820"))                         # torrões escuros
    discos(img, n, rng, 45, 5, 11, hexrgb("#b8a48a"), contorno=TINTA, achatar=0.7)  # pedrinhas pintadas
    return np.clip(img, 0, 1)


def tex_madeira(n=512):
    rng = np.random.default_rng(7)
    yy, xx = np.mgrid[0:n, 0:n] / n
    desvio = ruido_periodico(n, 6, rng) * 0.08 + ruido_periodico(n, 24, rng) * 0.015
    veio = np.sin((yy + desvio) * 2 * math.pi * 14)                # veios correm ao longo de U (x da imagem)
    base = np.array(hexrgb("#b88a5a"))
    claro = np.array(hexrgb("#c99a68"))
    escuro = np.array(hexrgb("#8d6440"))
    t = (veio[..., None] + 1) / 2
    img = base * (1 - t) + claro * t
    linhas = np.abs(np.sin((yy + desvio) * 2 * math.pi * 7)) < 0.06
    img[linhas] = escuro
    discos(img, n, rng, 3, 5, 9, hexrgb("#6e4a2e"), contorno=hexrgb("#4a3020"), achatar=0.5)  # nós
    img *= 0.95 + 0.08 * ruido_periodico(n, 64, rng)[..., None]
    return np.clip(img, 0, 1)


def tex_metal(n=256):
    rng = np.random.default_rng(9)
    img = np.ones((n, n, 3)) * np.array(hexrgb("#e6e3da"))
    img *= (0.94 + 0.08 * fbm(n, rng))[..., None]
    return np.clip(img, 0, 1)


def material(nome, cor=None, imagem_=None, emissao=None, rugosidade=0.9):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rugosidade
    bsdf.inputs["Metallic"].default_value = 0.0
    if cor is not None:
        bsdf.inputs["Base Color"].default_value = (*cor, 1)
    if imagem_ is not None:
        no = m.node_tree.nodes.new("ShaderNodeTexImage")
        no.image = imagem_
        m.node_tree.links.new(no.outputs["Color"], bsdf.inputs["Base Color"])
    if emissao is not None:
        bsdf.inputs["Emission Color"].default_value = (*emissao, 1)
        bsdf.inputs["Emission Strength"].default_value = 4.0
    return m


def srgb_lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


M_TERRA = material("terra", imagem_=imagem("terra_difusa", tex_terra()))
M_MADEIRA = material("madeira", imagem_=imagem("madeira_difusa", tex_madeira()))
M_ARCOND = material("arCondicionado", imagem_=imagem("arcond_difusa", tex_metal()), rugosidade=0.6)
M_GRADE = material("grade", cor=srgb_lin(hexrgb("#9a9890")))
M_PRETO = material("fio", cor=srgb_lin(hexrgb("#1d1d24")))
M_BOCAL = material("bocal", cor=srgb_lin(hexrgb("#3a3a40")))
M_LAMP = material("lampada", cor=srgb_lin(hexrgb("#fff1b8")), emissao=srgb_lin(hexrgb("#ffe2a0")), rugosidade=0.3)
M_PEDRAS = [material(f"pedra{i}", cor=srgb_lin(hexrgb(c)))
            for i, c in enumerate(("#9a8f80", "#b8a48a", "#7d7468"))]


# ---------------------------------------------------------------- utilidades de malha
def objeto(nome, bm, mat, liso=False):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = liso
    me.materials.append(mat)
    ob = bpy.data.objects.new(nome, me)
    cena.collection.objects.link(ob)
    return ob


def uv_caixa(bm, escala=1.0, eixo_longo=0):
    """Projeção de caixa em metros; U segue o eixo longo da peça quando ele está no plano da face."""
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        dom = max(range(3), key=lambda k: abs(n[k]))
        outros = [k for k in range(3) if k != dom]
        if eixo_longo in outros:
            a, b = eixo_longo, [k for k in outros if k != eixo_longo][0]
        else:
            a, b = outros
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = (co[a] * escala, co[b] * escala)


def caixa(bm, c0, c1, chanfro=0.0):
    """Caixa entre os cantos c0 e c1, com bordas chanfradas (1 segmento)."""
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    lo, hi = Vector(c0), Vector(c1)
    for v in tmp.verts:
        v.co = Vector(lo[k] + (v.co[k] + 0.5) * (hi[k] - lo[k]) for k in range(3))
    if chanfro > 0:
        bmesh.ops.bevel(tmp, geom=list(tmp.edges), offset=chanfro, segments=1, affect="EDGES", profile=0.5)
    me = bpy.data.meshes.new("tmp")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)


def cilindro(bm, a, b, r, lados=8):
    a, b = Vector(a), Vector(b)
    eixo = b - a
    tmp = bmesh.new()
    bmesh.ops.create_cone(tmp, cap_ends=True, segments=lados, radius1=r, radius2=r, depth=eixo.length)
    rot = Vector((0, 0, 1)).rotation_difference(eixo.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(tmp, matrix=rot, verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=(a + b) / 2, verts=tmp.verts)
    me = bpy.data.meshes.new("tmp")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)


# ---------------------------------------------------------------- 1. paredes de terra (tubo aberto, normais para dentro)
def perfil(nseg=96, p=5.0):
    """Superelipse: piso quase plano, cantos arredondados, paredes levemente abauladas."""
    pts = []
    for i in range(nseg):
        t = 2 * math.pi * i / nseg
        c, s = math.cos(t), math.sin(t)
        y = (LARG / 2) * math.copysign(abs(c) ** (2 / p), c)
        z = ALT / 2 + (ALT / 2) * math.copysign(abs(s) ** (2 / p), s)
        pts.append((y, z))
    return pts


def paredes():
    bm = bmesh.new()
    pts = perfil()
    n = len(pts)
    nx = int(COMP / 0.1)
    grade = []
    for i in range(nx + 1):
        x = COMP * i / nx
        anel = []
        for j, (y, z) in enumerate(pts):
            ya, za = pts[j - 1]
            yb, zb = pts[(j + 1) % n]
            ty, tz = yb - ya, zb - za
            l = math.hypot(ty, tz)
            ny, nz = -tz / l, ty / l               # normal 2D (aponta para dentro com o perfil anti-horário)
            if ny * (0 - y) + nz * (ALT / 2 - z) < 0:
                ny, nz = -ny, -nz
            # amplitude: piso quase liso, paredes e teto irregulares
            amp = 0.012 if z < 0.08 else 0.05
            d = amp * noise.noise(Vector((x * 1.1, y * 1.1 + 3.1, z * 1.1 + 7.7)))
            d += amp * 0.35 * noise.noise(Vector((x * 4.0, y * 4.0, z * 4.0 + 1.3)))
            yy, zz = y + ny * d, z + nz * d
            if z > ALT - 0.25:
                zz = max(zz, 1.92)                 # o teto não invade as tábuas (topo 1,89)
            if z < 0.08:
                zz = max(min(zz, 0.02), -0.02)
            anel.append(bm.verts.new((x, yy, zz)))
        grade.append(anel)
    uv = bm.loops.layers.uv.verify()
    # comprimento de arco para o V da textura
    arco = [0.0]
    for j in range(1, n + 1):
        y0, z0 = pts[j - 1]
        y1, z1 = pts[j % n]
        arco.append(arco[-1] + math.hypot(y1 - y0, z1 - z0))
    for i in range(nx):
        for j in range(n):
            vs = (grade[i][j], grade[i + 1][j], grade[i + 1][(j + 1) % n], grade[i][(j + 1) % n])
            f = bm.faces.new(vs)
            us = ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))
            for l, (a, b) in zip(f.loops, us):
                l[uv].uv = (COMP * a / nx / 2.0, arco[b] / 2.0)
    bm.normal_update()
    # garante normais para dentro (face do piso deve apontar para +Z)
    centro = Vector((COMP / 2, 0, ALT / 2))
    fora = sum(1 for f in bm.faces if f.normal.dot(centro - f.calc_center_median()) < 0)
    if fora > len(bm.faces) / 2:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return objeto("Terra", bm, M_TERRA, liso=True)


terra = paredes()


# ---------------------------------------------------------------- 2. escoras de madeira
def escoras():
    bm = bmesh.new()
    xs = []
    x = PASSO_ESCORA / 2
    while x < COMP - 0.2:
        xs.append(x)
        x += PASSO_ESCORA
    ch = 0.015
    for x in xs:
        for s in (-1, 1):                                          # esteios 14×14 cm
            yc = s * 0.83
            caixa(bm, (x - 0.07, yc - 0.07, -0.03), (x + 0.07, yc + 0.07, 1.72), ch)
            caixa(bm, (x - 0.09, yc - 0.06, -0.03), (x + 0.09, yc + 0.06, 0.06), 0.01)  # sapata (pé)
        caixa(bm, (x - 0.08, -0.95, 1.72), (x + 0.08, 0.95, 1.86), ch)                  # viga
    for a, b in zip(xs, xs[1:]):                                   # tábuas de forro sobre as vigas
        for k in range(6):
            y0 = -0.84 + k * 0.29
            caixa(bm, (a - 0.05, y0, 1.86), (b + 0.05 - 0.002, y0 + 0.24, 1.89), 0.006)
    # cada peça é um sólido fechado; a textura corre ao longo do maior eixo da peça
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        dom = max(range(3), key=lambda k: abs(n[k]))
        vs = [v.co for v in f.verts]
        ext = [max(v[k] for v in vs) - min(v[k] for v in vs) for k in range(3)]
        outros = [k for k in range(3) if k != dom]
        a = max(outros, key=lambda k: ext[k])
        b = [k for k in outros if k != a][0]
        for l in f.loops:
            l[uv].uv = (l.vert.co[a] * 0.6, l.vert.co[b] * 0.6 + 0.37 * dom)
    return objeto("Escoras", bm, M_MADEIRA), xs


madeira, XS = escoras()


# ---------------------------------------------------------------- 3. fio elétrico e lâmpadas
def fio_e_lampadas():
    bm = bmesh.new()
    z_fio = 1.70
    pts = []
    apoios = [0.0] + XS + [COMP]
    for a, b in zip(apoios, apoios[1:]):
        for k in range(8):
            t = k / 8
            x = a + (b - a) * t
            pts.append(Vector((x, 0.12, z_fio - 0.035 * math.sin(math.pi * t))))  # barriga entre as vigas
    pts.append(Vector((COMP, 0.12, z_fio)))
    for p0, p1 in zip(pts, pts[1:]):
        cilindro(bm, p0, p1, 0.009, 6)
    ob_fio = objeto("Fio", bm, M_PRETO, liso=True)

    bm_b, bm_l = bmesh.new(), bmesh.new()
    x = PASSO_LAMPADA / 2
    lamps = []
    while x < COMP:
        topo = Vector((x, 0.12, z_fio - 0.035 * math.sin(math.pi * 0.5)))
        cilindro(bm_b, topo, topo + Vector((0, 0, -0.1)), 0.006, 6)                     # rabicho
        cilindro(bm_b, topo + Vector((0, 0, -0.1)), topo + Vector((0, 0, -0.16)), 0.024, 10)  # bocal
        c = topo + Vector((0, 0, -0.215))
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=14, v_segments=10, radius=0.06)
        for v in tmp.verts:
            v.co.z *= 1.15
        bmesh.ops.translate(tmp, vec=c, verts=tmp.verts)
        me = bpy.data.meshes.new("tmp")
        tmp.to_mesh(me)
        tmp.free()
        bm_l.from_mesh(me)
        bpy.data.meshes.remove(me)
        lamps.append(c)
        x += PASSO_LAMPADA
    return ob_fio, objeto("Bocais", bm_b, M_BOCAL, liso=True), objeto("Lampadas", bm_l, M_LAMP, liso=True), lamps


fio, bocais, lampadas, POS_LAMP = fio_e_lampadas()


# ---------------------------------------------------------------- 4. ar-condicionado de janela na parede
def ar_condicionado():
    x0, x1 = 6.1, 6.75                       # entre as escoras de 5,6 e 7,2
    y_fundo, y_frente = -1.10, -0.62         # embutido na terra, sai ~30 cm da parede
    z0, z1 = 1.05, 1.47
    bm = bmesh.new()
    caixa(bm, (x0, y_fundo, z0), (x1, y_frente, z1), 0.02)
    uv_caixa(bm, 1.2)
    corpo = objeto("ArCondicionado", bm, M_ARCOND)
    bg = bmesh.new()
    for k in range(7):                       # aletas da grade (3 mm à frente do corpo: nada coplanar)
        z = z0 + 0.06 + k * 0.035
        caixa(bg, (x0 + 0.05, y_frente - 0.012, z), (x0 + 0.42, y_frente + 0.003, z + 0.018))
    caixa(bg, (x0 + 0.48, y_frente - 0.01, z0 + 0.22), (x1 - 0.05, y_frente + 0.003, z1 - 0.05))   # painel
    for k in range(2):                       # botões
        cilindro(bg, (x0 + 0.535, y_frente - 0.01, z0 + 0.16 - k * 0.07), (x0 + 0.535, y_frente - 0.03, z0 + 0.16 - k * 0.07), 0.018, 10)
    # cabo do aparelho subindo até o fio
    cilindro(bg, (x1 - 0.03, y_frente - 0.02, z1 - 0.02), (x1 + 0.1, -0.55, 1.62), 0.007, 6)
    cilindro(bg, (x1 + 0.1, -0.55, 1.62), (x1 + 0.3, 0.12, 1.665), 0.007, 6)
    grade = objeto("ArCondicionadoGrade", bg, M_GRADE)
    return corpo, grade


arcond, grade = ar_condicionado()


# ---------------------------------------------------------------- 5. pedrinhas no chão (assentadas no piso real)
def pedrinhas(qtd=170):
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(terra, dg)
    grupos = [bmesh.new() for _ in M_PEDRAS]
    for _ in range(qtd):
        x = random.uniform(0.15, COMP - 0.15)
        y = random.triangular(-0.85, 0.85, 0) if random.random() < 0.7 else random.choice((-1, 1)) * random.uniform(0.55, 0.85)
        hit = bvh.ray_cast(Vector((x, y, 0.5)), Vector((0, 0, -1)))
        if hit[0] is None:
            continue
        r = random.uniform(0.015, 0.055) if random.random() < 0.85 else random.uniform(0.06, 0.1)
        tmp = bmesh.new()
        bmesh.ops.create_icosphere(tmp, subdivisions=1, radius=1.0)
        sx, sy, sz = r * random.uniform(0.9, 1.4), r * random.uniform(0.8, 1.2), r * random.uniform(0.45, 0.75)
        ang = random.uniform(0, math.pi)
        for v in tmp.verts:
            v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
            v.co += v.co.normalized() * r * random.uniform(-0.12, 0.12)       # facetada, irregular
            v.co = Vector((v.co.x * math.cos(ang) - v.co.y * math.sin(ang), v.co.x * math.sin(ang) + v.co.y * math.cos(ang), v.co.z))
        bmesh.ops.translate(tmp, vec=hit[0] + Vector((0, 0, sz * 0.35)), verts=tmp.verts)   # meio enterrada
        me = bpy.data.meshes.new("tmp")
        tmp.to_mesh(me)
        tmp.free()
        grupos[random.randrange(len(grupos))].from_mesh(me)
        bpy.data.meshes.remove(me)
    obs = []
    for i, bm in enumerate(grupos):
        uv_caixa(bm, 4.0)
        obs.append(objeto(f"Pedras{i}", bm, M_PEDRAS[i]))
    return obs


pedras = pedrinhas()


# ---------------------------------------------------------------- checagens: duplicadas, normais, triângulos
MALHAS = [o for o in cena.objects if o.type == "MESH"]
tri_total = 0
for ob in MALHAS:
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    antes = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    # remove faces duplicadas (mesmos vértices)
    vistas, dup = set(), []
    for f in bm.faces:
        k = tuple(sorted(v.index for v in f.verts))
        if k in vistas:
            dup.append(f)
        vistas.add(k)
    if dup:
        bmesh.ops.delete(bm, geom=dup, context="FACES")
    if ob is not terra:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)    # sólidos fechados: normais para fora
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.update()
    ob.data.calc_loop_triangles()
    tri = len(ob.data.loop_triangles)
    tri_total += tri
    print(f"[tunel] {ob.name:22s} tris={tri:7d}  vértices fundidos={antes - len(ob.data.vertices)}  faces dup={len(dup)}")
print(f"[tunel] TOTAL triângulos = {tri_total}")
assert tri_total < 200_000, "malha acima de 200 mil triângulos"

# normais da terra: o piso no meio do túnel tem de apontar para cima (para dentro)
terra.data.calc_loop_triangles()
piso_ok = all(p.normal.z > 0.5 for p in terra.data.polygons if abs(p.center.y) < 0.3 and p.center.z < 0.1)
print(f"[tunel] normais da terra para dentro: {piso_ok}")
assert piso_ok

# ---------------------------------------------------------------- exportação glTF binário
os.makedirs(os.path.dirname(GLB), exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
for ob in MALHAS:
    ob.select_set(True)
bpy.context.view_layer.objects.active = terra
bpy.ops.export_scene.gltf(
    filepath=GLB,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_normals=True,
    export_texcoords=True,
    export_materials="EXPORT",
    export_image_format="AUTO",
    export_cameras=False,
    export_lights=False,
    export_animations=False,
)
print(f"[tunel] glb: {GLB}  ({os.path.getsize(GLB) / 1024:.0f} KiB)")

if SEM_RENDER:
    sys.exit(0)

# ---------------------------------------------------------------- render de comparação (Eevee, 1080×1920)
for nome in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        cena.render.engine = nome
        break
    except TypeError:
        pass
cena.render.resolution_x, cena.render.resolution_y = 1080, 1920
cena.render.resolution_percentage = 100
cena.render.filepath = PNG
cena.render.image_settings.file_format = "PNG"
try:
    cena.eevee.taa_render_samples = 64
except AttributeError:
    pass
cena.view_settings.view_transform = "Standard"

mundo = bpy.data.worlds.new("fundo")
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs["Color"].default_value = (*srgb_lin(hexrgb("#2a1a10")), 1)
mundo.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
cena.world = mundo

for i, c in enumerate(POS_LAMP):
    luz = bpy.data.lights.new(f"luz{i}", "POINT")
    luz.energy = 40
    luz.color = hexrgb("#ffd9a0")
    luz.shadow_soft_size = 0.05
    ob = bpy.data.objects.new(f"luz{i}", luz)
    ob.location = c + Vector((0, 0, -0.09))
    cena.collection.objects.link(ob)
pre = bpy.data.lights.new("preenchimento", "AREA")       # luz de preenchimento fria vinda da câmera
pre.energy = 25
pre.size = 1.0
pre.color = hexrgb("#cfe0ff")
ob = bpy.data.objects.new("preenchimento", pre)
ob.location = (-0.3, 0, 1.3)
ob.rotation_euler = (0, math.radians(90), 0)
cena.collection.objects.link(ob)

cam = bpy.data.cameras.new("cam")
cam.lens = 18
cam.sensor_fit = "VERTICAL"
cam.clip_start = 0.02
camob = bpy.data.objects.new("cam", cam)
camob.location = (0.35, -0.25, 1.05)
camob.rotation_euler = (math.radians(88), 0, math.radians(-90 + 4))      # olhando para +X, ao longo do eixo
cena.collection.objects.link(camob)
cena.camera = camob

# contorno de nanquim (Freestyle) para aproximar o visual do canal
try:
    cena.render.use_freestyle = True
    cena.render.line_thickness_mode = "ABSOLUTE"
    cena.render.line_thickness = 2.5
    fs = cena.view_layers[0].freestyle_settings
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("tinta")
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("tinta")
    ls.linestyle.color = srgb_lin(TINTA)
    ls.linestyle.thickness = 2.5
    ls.select_by_visibility = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = False
except Exception as e:  # noqa: BLE001
    print(f"[tunel] Freestyle indisponível: {e}")

t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"[tunel] render: {PNG}  ({time.time() - t0:.1f} s, motor {cena.render.engine})")
