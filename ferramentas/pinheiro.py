# Gera natalis/pinheiro.glb a partir de "Pine Tree 01" (Poly Haven, CC0): blender -b pine_tree_01_2k.blend -P pinheiro.py -- <pasta das texturas reduzidas> <saída.glb>
# Tronco C com raízes (recortado a 3 m e simplificado), o eixo de um galho real como poleiro e os raminhos LOD1. 1 unidade = 21,5 cm: o Robin tem 14 cm.
import bpy, sys, math, numpy as np
from mathutils import Vector, Matrix
TX, SAIDA = sys.argv[sys.argv.index('--') + 1:]; ESC = 4.64; CHAO = -2.7; TX0 = 2.65
D = bpy.data; col = bpy.context.scene.collection
def mat(nome, cor, nor=None, alfa=False):
    m = D.materials.new(nome); m.use_nodes = True; n = m.node_tree; p = next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED'); p.inputs['Roughness'].default_value = .92
    i = n.nodes.new('ShaderNodeTexImage'); i.image = D.images.load(f'{TX}/{cor}'); n.links.new(i.outputs[0], p.inputs['Base Color'])
    if alfa: n.links.new(i.outputs[1], p.inputs['Alpha'])
    if nor:
        j = n.nodes.new('ShaderNodeTexImage'); j.image = D.images.load(f'{TX}/{nor}'); j.image.colorspace_settings.name = 'Non-Color'; k = n.nodes.new('ShaderNodeNormalMap'); n.links.new(j.outputs[0], k.inputs[1]); n.links.new(k.outputs[0], p.inputs['Normal'])
    return m
mT, mC, mF = mat('tronco', 'tronco.png', 'tronco_n.png'), mat('casca', 'casca.png', 'casca_n.png'), mat('folha', 'folha.png', alfa=True)
# tronco
o = D.objects['pine_tree_01_trunk_c']; me = o.data.copy(); import bmesh
b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z > 3 or math.hypot(v.co.x, v.co.y) > .52], context='VERTS')
for v in b.verts: r = math.hypot(v.co.x, v.co.y); v.co.z -= max(0, (r - .24) / .28) ** 1.6 * .3  # as raízes mergulham no terreno
b.to_mesh(me); b.free()
tr = D.objects.new('tronco', me); col.objects.link(tr); tr.data.materials.clear(); tr.data.materials.append(mT); q = tr.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, 9000 / max(1, sum(len(p.vertices) - 2 for p in me.polygons)))
tr.matrix_world = Matrix.Translation((TX0 - .04 * ESC, 0, CHAO)) @ Matrix.Scale(ESC, 4)
# eixo de um galho real: curva ajustada aos vértices do ramo principal da árvore B (LOD2)
o = D.objects['pine_tree_01_b_LOD2'].data; kb = [i for i, m in enumerate(o.materials) if m and m.name == 'pine_tree_01_bark'][0]; co = np.empty(len(o.vertices) * 3, np.float32); o.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
us = sorted({v for p in o.polygons if p.material_index == kb for v in p.vertices}); c = co[us]; c = c[(c[:, 0] > .05) & (c[:, 0] < 1.8) & (abs(c[:, 1]) < .16) & (c[:, 2] > 5.05) & (c[:, 2] < 5.5)]
s = (c[:, 0] - c[:, 0].min()) / np.ptp(c[:, 0]); fy, fz = np.polyfit(s, c[:, 1], 3), np.polyfit(s, c[:, 2], 3); print('GALHO', len(c), 'verts')
img = D.images.load(f'{TX}/relevo.png'); H = np.array(img.pixels[:]).reshape(img.size[1], img.size[0], 4)[:, :, 0]
def tubo(eixo, raio, n=48, m=16, rel=.05):
    P = np.array([eixo(i / n) for i in range(n + 1)]); v, uv, f = [], [], []; L = 0
    for i in range(n + 1):
        t = P[min(n, i + 1)] - P[max(0, i - 1)]; t = t / np.linalg.norm(t); a = np.cross(t, (0, 0, 1.)); a /= np.linalg.norm(a); d = np.cross(a, t); L += np.linalg.norm(P[i] - P[i - 1]) if i else 0; r = raio(i / n)
        for j in range(m + 1):
            g = j / m * 2 * math.pi; U, W = L / 2.4, j / m; h = H[int(U * H.shape[0]) % H.shape[0], int((W % 1) * H.shape[1]) % H.shape[1]] - .5; k = r * (1 + .09 * math.sin(3 * g + i * .31) * math.sin(i * .17 + 1)) + h * rel * min(1, r * 5); v.append(P[i] + (a * math.cos(g) + d * math.sin(g)) * k); uv.append((W, U))
    for i in range(n):
        for j in range(m): x = i * (m + 1) + j; f.append((x, x + m + 1, x + m + 2, x + 1))
    return v, uv, f
partes = []; X1 = -2.7
def principal(u): return np.array((TX0 + (X1 - TX0) * u, (np.polyval(fy, u) - np.polyval(fy, 0)) * 1.2 * u, (np.polyval(fz, u) - np.polyval(fz, .5)) * 1.1 + .07 * math.sin(u * 9)))
def rp(u): x = TX0 + (X1 - TX0) * u; return .055 + .25 * (1 - u) ** .85 + .26 * math.exp(-((x - 2.2) / .3) ** 2)
partes.append(tubo(principal, rp, 72, 18, .07))
def ramo(p0, d, comp, r0, r1, curva=.12, n=14): p0 = np.array(p0, float); d = np.array(d, float); d /= np.linalg.norm(d); partes.append(tubo(lambda u: p0 + d * comp * u + np.array((0, 0, curva * comp * u * u)), lambda u: r0 + (r1 - r0) * u, n, 9, .03)); return p0 + d * comp + np.array((0, 0, curva * comp)), d
pt = lambda x: principal((TX0 - x) / (TX0 - X1))
for x, d, l in ((2.0, (-.8, -.62, .02), 1.15), (2.0, (-.8, .62, .02), 1.15), (1.55, (-.55, -.8, .05), .7)): ramo(pt(x) - np.array((0, 0, .07)), d, l, .1, .035, .1)  # a forquilha que segura o ninho
pontas = [ramo(pt(-1.5), (-.7, .75, .1), .9, .06, .03), ramo(pt(-1.75), (-.75, -.7, .15), .7, .055, .03), (pt(-2.68), np.array((-1, 0, .1)))]
alto = ramo((TX0, 0, 3.3), (-.75, .6, -.08), 3.1, .2, .05, .02, 26); pontas += [alto, ramo((TX0 - 1.4, 1.1, 3.2), (-.95, -.1, -.1), 1.3, .08, .03)]; ramo((TX0, 0, -1.1), (.8, -.5, .25), 1.6, .1, .02, -.1); ramo((TX0, 0, 1.6), (.7, .6, .2), 1.3, .09, .02, -.1)
v, uv, f = [], [], []
for a, b_, c_ in partes: k = len(v); v += [tuple(x) for x in a]; uv += b_; f += [tuple(i + k for i in x) for x in c_]
me = D.meshes.new('galho'); me.from_pydata(v, [], f); l = me.uv_layers.new(name='UVMap'); [setattr(l.data[i], 'uv', uv[x.vertex_index]) for i, x in enumerate(me.loops)]; me.materials.append(mC); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.update(); ga = D.objects.new('galho', me); col.objects.link(ga)
# ramagem: raminhos originais, nas pontas
fo = []
for i, (p, d) in enumerate(pontas):
    d = Vector(d).normalized(); y = d; x = y.cross(Vector((0, 0, 1))).normalized(); z = x.cross(y)
    m = Matrix((x, y, z)).transposed().to_4x4(); nome = 'abcfg'[i % 5]; w = D.objects.new('r', D.objects[f'pine_tree_01_twig_{nome}_LOD1'].data.copy()); col.objects.link(w); w.data.materials.clear(); w.data.materials.append(mF); w.matrix_world = Matrix.Translation(Vector(p) - d * .12) @ m @ Matrix.Scale((1.7, 1.6, 2.1, 3.2, 2.6)[i], 4); fo.append(w)
bpy.ops.object.select_all(action='DESELECT'); [w.select_set(True) for w in fo]; bpy.context.view_layer.objects.active = fo[0]; bpy.ops.object.join(); fo = fo[0]; fo.name = 'ramagem'; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.select_all(action='DESELECT'); [w.select_set(True) for w in (tr, ga, fo)]
bpy.ops.export_scene.gltf(filepath=SAIDA, use_selection=True, export_apply=True, export_image_format='WEBP', export_image_quality=80, export_animations=False, export_vertex_color='NONE')
