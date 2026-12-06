"""Utilidades comuns dos scripts de modelagem (cofre, casa, cegonha). Mesmo padrão do tunel.py.

Convenções: metros; no Blender o Z é para cima e o exportador glTF converte para Y para cima (three.js):
Blender (x, y, z) -> three (x, z, -y). Ou seja, o lado −Y do Blender é o +Z do three (onde fica a câmera).
"""
import math
import os
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, ".."))
MODELOS = os.path.join(RAIZ, "video", "public", "modelos")
SEM_RENDER = "--sem-render" in sys.argv
TINTA = (0x14 / 255, 0x12 / 255, 0x17 / 255)


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def srgb_lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def cena_limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    c = bpy.context.scene
    c.unit_settings.system = "METRIC"
    c.unit_settings.scale_length = 1.0
    return c


# ---------------------------------------------------------------- texturas (numpy, tileáveis)
def ruido_periodico(n, celulas, rng, m=None):
    m = m or n
    g = rng.random((celulas, celulas))

    def eixo(k):
        t = np.arange(k) * celulas / k
        i0 = np.floor(t).astype(int) % celulas
        f = t - np.floor(t)
        return i0, (i0 + 1) % celulas, f * f * (3 - 2 * f)

    iy0, iy1, fy = eixo(n)
    ix0, ix1, fx = eixo(m)
    a = g[iy0][:, ix0] * (1 - fx)[None, :] + g[iy0][:, ix1] * fx[None, :]
    b = g[iy1][:, ix0] * (1 - fx)[None, :] + g[iy1][:, ix1] * fx[None, :]
    return a * (1 - fy)[:, None] + b * fy[:, None]


def fbm(n, rng, oitavas=((4, 0.5), (8, 0.25), (16, 0.15), (32, 0.1)), m=None):
    return sum(ruido_periodico(n, c, rng, m) * p for c, p in oitavas)


def discos(img, rng, qtd, rmin, rmax, cor, contorno=None, achatar=1.0):
    n_y, n_x = img.shape[:2]
    yy, xx = np.mgrid[0:n_y, 0:n_x]
    for _ in range(qtd):
        cx, cy = rng.random() * n_x, rng.random() * n_y
        r = rmin + rng.random() * (rmax - rmin)
        dx = (xx - cx + n_x / 2) % n_x - n_x / 2
        dy = (yy - cy + n_y / 2) % n_y - n_y / 2
        d = np.sqrt(dx * dx + (dy / achatar) ** 2)
        if contorno is not None:
            img[d < r + 2.0] = contorno
        img[d < r] = cor


def imagem(nome, arr):
    n_y, n_x, _ = arr.shape
    im = bpy.data.images.new(nome, n_x, n_y, alpha=False)
    rgba = np.concatenate([np.clip(arr, 0, 1), np.ones((n_y, n_x, 1))], axis=2).astype(np.float32)
    im.pixels.foreach_set(rgba[::-1].ravel())
    im.file_format = "PNG"
    im.pack()
    return im


def manchado(n, tons, rng, fino=0.1, m=None):
    """Manchas em degraus (cara de pintado à mão) a partir de uma paleta."""
    v = fbm(n, rng, m=m)
    v = (v - v.min()) / (v.max() - v.min() + 1e-9)
    tons = np.array([hexrgb(c) for c in tons])
    img = tons[np.clip((v * len(tons)).astype(int), 0, len(tons) - 1)]
    return img * (1 - fino / 2 + fino * ruido_periodico(n, 128, rng, m)[..., None])


def tex_madeira(n=512, base="#b88a5a", claro="#c99a68", escuro="#8d6440", semente=7):
    rng = np.random.default_rng(semente)
    yy = np.mgrid[0:n, 0:n][0] / n
    desvio = ruido_periodico(n, 6, rng) * 0.08 + ruido_periodico(n, 24, rng) * 0.015
    veio = np.sin((yy + desvio) * 2 * math.pi * 14)
    t = ((veio + 1) / 2)[..., None]
    img = np.array(hexrgb(base)) * (1 - t) + np.array(hexrgb(claro)) * t
    img[np.abs(np.sin((yy + desvio) * 2 * math.pi * 7)) < 0.06] = hexrgb(escuro)
    img *= 0.95 + 0.08 * ruido_periodico(n, 64, rng)[..., None]
    return img


def tex_terra(n=512, semente=5):
    rng = np.random.default_rng(semente)
    img = manchado(n, ("#6e4428", "#7a4c2c", "#8a5a36", "#9a6a42", "#a57650"), rng)
    discos(img, rng, 120, 1.5, 4, hexrgb("#5a3820"))
    discos(img, rng, 20, 4, 8, hexrgb("#b8a48a"), contorno=TINTA, achatar=0.7)
    return img


def tex_concreto(n=512, semente=3, juntas=None, tons=("#9a9c9e", "#a3a5a6", "#acadad", "#b4b4b1")):
    rng = np.random.default_rng(semente)
    img = manchado(n, tons, rng, fino=0.12)
    discos(img, rng, 90, 1, 2.5, hexrgb("#83878b"))
    if juntas:
        k = n // juntas
        for i in range(0, n, k):
            img[i:i + 2] = hexrgb("#5d6166")
            img[:, i:i + 2] = hexrgb("#5d6166")
    return img


def material(nome, cor=None, imagem_=None, emissao=None, rugosidade=0.9, dupla=False):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    m.use_backface_culling = not dupla
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rugosidade
    bsdf.inputs["Metallic"].default_value = 0.0
    if cor is not None:
        bsdf.inputs["Base Color"].default_value = (*srgb_lin(hexrgb(cor)), 1)
    if imagem_ is not None:
        no = m.node_tree.nodes.new("ShaderNodeTexImage")
        no.image = imagem_
        m.node_tree.links.new(no.outputs["Color"], bsdf.inputs["Base Color"])
    if emissao is not None:
        bsdf.inputs["Emission Color"].default_value = (*srgb_lin(hexrgb(emissao)), 1)
        bsdf.inputs["Emission Strength"].default_value = 4.0
    return m


# ---------------------------------------------------------------- malhas
def _junta(bm, tmp, matriz=None):
    if matriz is not None:
        bmesh.ops.transform(tmp, matrix=matriz, verts=tmp.verts)
    me = bpy.data.meshes.new("tmp")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)


def caixa(bm, c0, c1, chanfro=0.0, matriz=None):
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    lo, hi = Vector(c0), Vector(c1)
    for v in tmp.verts:
        v.co = Vector(lo[k] + (v.co[k] + 0.5) * (hi[k] - lo[k]) for k in range(3))
    if chanfro > 0:
        bmesh.ops.bevel(tmp, geom=list(tmp.edges), offset=chanfro, segments=1, affect="EDGES", profile=0.5)
    _junta(bm, tmp, matriz)


def cilindro(bm, a, b, r, lados=8, r2=None):
    a, b = Vector(a), Vector(b)
    eixo = b - a
    tmp = bmesh.new()
    bmesh.ops.create_cone(tmp, cap_ends=True, segments=lados, radius1=r, radius2=r if r2 is None else r2, depth=eixo.length)
    rot = Vector((0, 0, 1)).rotation_difference(eixo.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(tmp, matrix=rot, verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=(a + b) / 2, verts=tmp.verts)
    _junta(bm, tmp)


def esfera(bm, c, r, escala=(1, 1, 1), sub=1, jitter=0.0, rng=None, ico=True):
    tmp = bmesh.new()
    if ico:
        bmesh.ops.create_icosphere(tmp, subdivisions=sub, radius=1.0)
    else:
        bmesh.ops.create_uvsphere(tmp, u_segments=14, v_segments=10, radius=1.0)
    for v in tmp.verts:
        j = 1 + (rng.uniform(-jitter, jitter) if rng is not None and jitter else 0)
        v.co = Vector((v.co.x * r * escala[0] * j, v.co.y * r * escala[1] * j, v.co.z * r * escala[2] * j)) + Vector(c)
    _junta(bm, tmp)


def prisma(bm, base, topo):
    """Sólido de 8 vértices: 4 da base e 4 do topo (mesma ordem, anti-horário visto de cima)."""
    tmp = bmesh.new()
    vb = [tmp.verts.new(p) for p in base]
    vt = [tmp.verts.new(p) for p in topo]
    tmp.faces.new(vb[::-1])
    tmp.faces.new(vt)
    for i in range(4):
        j = (i + 1) % 4
        tmp.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
    _junta(bm, tmp)


def uv_caixa(bm, escala=1.0, eixo_longo=None, desloc=True):
    """Projeção de caixa em metros. Com eixo_longo=None, U segue o maior lado de cada face (veio da madeira)."""
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal
        dom = max(range(3), key=lambda k: abs(n[k]))
        outros = [k for k in range(3) if k != dom]
        if eixo_longo is None:
            vs = [v.co for v in f.verts]
            ext = {k: max(v[k] for v in vs) - min(v[k] for v in vs) for k in outros}
            a = max(outros, key=lambda k: ext[k])
        else:
            a = eixo_longo if eixo_longo in outros else outros[0]
        b = [k for k in outros if k != a][0]
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = (co[a] * escala, co[b] * escala + (0.37 * dom if desloc else 0))


def objeto(cena, nome, bm, mat, liso=False, pai=None, uv=None):
    """uv: None = projeção de caixa 1:1; número = escala; False = mantém as UVs feitas à mão."""
    if uv is not False:
        uv_caixa(bm, 1.0 if uv is None else uv)
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = liso
    if isinstance(mat, (list, tuple)):
        for m in mat:
            me.materials.append(m)
    else:
        me.materials.append(mat)
    ob = bpy.data.objects.new(nome, me)
    cena.collection.objects.link(ob)
    if pai is not None:
        ob.parent = pai
    return ob


def vazio(cena, nome, pai=None, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(nome, None)
    ob.location = loc
    cena.collection.objects.link(ob)
    if pai is not None:
        ob.parent = pai
    return ob


# ---------------------------------------------------------------- checagens + exportação
def checar(cena, tag, limite=150_000, abertos=()):
    """Funde vértices, tira faces duplicadas, recalcula normais (sólidos fechados) e conta triângulos."""
    total = 0
    for ob in [o for o in cena.objects if o.type == "MESH"]:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        antes = len(bm.verts)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        vistas, dup = set(), []
        for f in bm.faces:
            k = tuple(sorted(v.index for v in f.verts))
            if k in vistas:
                dup.append(f)
            vistas.add(k)
        if dup:
            bmesh.ops.delete(bm, geom=dup, context="FACES")
        if ob.name not in abertos:
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(ob.data)
        bm.free()
        ob.data.update()
        ob.data.calc_loop_triangles()
        tri = len(ob.data.loop_triangles)
        total += tri
        print(f"[{tag}] {ob.name:22s} tris={tri:7d}  fundidos={antes - len(ob.data.vertices)}  dup={len(dup)}")
    print(f"[{tag}] TOTAL triângulos = {total}")
    assert total < limite, f"malha acima de {limite} triângulos"
    return total


def exportar(cena, arquivo):
    os.makedirs(MODELOS, exist_ok=True)
    caminho = os.path.join(MODELOS, arquivo)
    bpy.ops.object.select_all(action="DESELECT")
    for ob in cena.objects:
        if ob.type in ("MESH", "EMPTY"):
            ob.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=caminho, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
        export_normals=True, export_texcoords=True, export_materials="EXPORT", export_image_format="AUTO",
        export_cameras=False, export_lights=False, export_animations=False,
    )
    print(f"glb: {caminho}  ({os.path.getsize(caminho) / 1024:.0f} KiB)")
    return caminho


# ---------------------------------------------------------------- render de conferência
def conferencia(cena, png, cam_loc, cam_alvo, lente=24, luzes=(), sol=None, fundo="#cfe3f2", forca_fundo=0.6,
                amostras=24, escala=100):
    """Imagem de controle 1080×1920. Usa Eevee quando há GPU; sem GPU (nuvem) cai no Cycles na CPU."""
    motor = "CYCLES" if os.environ.get("BLENDER_EEVEE") != "1" else "BLENDER_EEVEE"
    cena.render.engine = motor
    if motor == "CYCLES":
        cena.cycles.device = "CPU"
        cena.cycles.samples = amostras
        cena.cycles.max_bounces = 3
        try:
            cena.cycles.use_denoising = True
        except AttributeError:
            pass
    cena.render.resolution_x, cena.render.resolution_y = 1080, 1920
    cena.render.resolution_percentage = escala
    cena.render.filepath = png
    cena.render.image_settings.file_format = "PNG"
    cena.view_settings.view_transform = "Standard"
    mundo = bpy.data.worlds.new("fundo")
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs["Color"].default_value = (*srgb_lin(hexrgb(fundo)), 1)
    mundo.node_tree.nodes["Background"].inputs["Strength"].default_value = forca_fundo
    cena.world = mundo
    if sol is not None:
        s = bpy.data.lights.new("sol", "SUN")
        s.energy = sol[1]
        s.angle = math.radians(3)
        ob = bpy.data.objects.new("sol", s)
        ob.rotation_euler = sol[0]
        cena.collection.objects.link(ob)
    for i, (loc, energia, cor, tipo) in enumerate(luzes):
        l = bpy.data.lights.new(f"luz{i}", tipo)
        l.energy = energia
        l.color = hexrgb(cor)
        if tipo == "AREA":
            l.size = 3.0
        ob = bpy.data.objects.new(f"luz{i}", l)
        ob.location = loc
        if tipo == "AREA":
            ob.rotation_euler = (Vector(cam_alvo) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        cena.collection.objects.link(ob)
    cam = bpy.data.cameras.new("cam")
    cam.lens = lente
    cam.sensor_fit = "VERTICAL"
    cam.clip_start = 0.05
    camob = bpy.data.objects.new("cam", cam)
    camob.location = cam_loc
    camob.rotation_euler = (Vector(cam_alvo) - Vector(cam_loc)).to_track_quat("-Z", "Y").to_euler()
    cena.collection.objects.link(camob)
    cena.camera = camob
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
        print(f"Freestyle indisponível: {e}")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"render: {png}  ({time.time() - t0:.1f} s, motor {cena.render.engine})")


# ---------------------------------------------------------------- oclusão assada (AO) → glTF occlusionTexture
def _saida_gltf():
    """Grupo de nós "glTF Material Output" (o exportador lê a entrada Occlusion dele)."""
    g = bpy.data.node_groups.get("glTF Material Output")
    if g is None:
        g = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        g.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    return g


def assar_ao(objs, res=2048, amostras=48, distancia=3.0):
    """Assa a oclusão de cada objeto (vendo a cena inteira) num 2º mapa UV "ao" e liga como occlusionTexture.
    No pipeline, shade.ts multiplica essa oclusão na luz direta (sombra de contato pintada, sem custo de render)."""
    cena = bpy.context.scene
    cena.render.engine = "CYCLES"
    cena.cycles.device = "CPU"
    cena.cycles.samples = amostras
    if cena.world is None:
        cena.world = bpy.data.worlds.new("ao")
    cena.world.light_settings.distance = distancia
    grupo = _saida_gltf()
    for ob in objs:
        me = ob.data
        uv0 = me.uv_layers[0].name if len(me.uv_layers) else None
        uv = me.uv_layers.get("ao") or me.uv_layers.new(name="ao")
        me.uv_layers.active = uv
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(island_margin=0.004)
        bpy.ops.object.mode_set(mode="OBJECT")
        img = bpy.data.images.new(ob.name + "_ao", res, res, alpha=False)
        nos_img = []
        for mat in me.materials:
            nt = mat.node_tree
            ni = nt.nodes.new("ShaderNodeTexImage"); ni.image = img
            nu = nt.nodes.new("ShaderNodeUVMap"); nu.uv_map = "ao"
            nt.links.new(nu.outputs["UV"], ni.inputs["Vector"])
            nt.nodes.active = ni
            nos_img.append((nt, ni))
        bpy.ops.object.bake(type="AO", margin=4)
        img.pack()
        for nt, ni in nos_img:                                        # liga a oclusão à saída glTF
            sep = nt.nodes.new("ShaderNodeSeparateColor")
            nt.links.new(ni.outputs["Color"], sep.inputs["Color"])
            gn = nt.nodes.new("ShaderNodeGroup"); gn.node_tree = grupo
            nt.links.new(sep.outputs["Red"], gn.inputs["Occlusion"])
        if uv0:
            me.uv_layers[uv0].active = True
            me.uv_layers[uv0].active_render = True
        print(f"AO assado: {ob.name} ({res}px)")
