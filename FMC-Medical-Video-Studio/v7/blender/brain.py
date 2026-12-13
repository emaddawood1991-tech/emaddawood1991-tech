"""FMC procedural brain (educational model, NOT a scan) -> assets/medical/brain/fmc-brain.glb
Run with a Python that has `bpy` (pip install bpy; tested with bpy 5.3.1):  python v7/blender/brain.py
Objects exported (names matter to src/components/fmc-effects/FMCBrain.tsx):
  cortex (vertex colours: sulcal darkening), cerebellum, brainstem, motor_left, motor_right (precentral-gyrus band, separate meshes so they can be tinted/faded).
Axes in the glTF: +X = patient's RIGHT hemisphere side? -> NO: we model the viewer-from-above convention: -X is the LEFT hemisphere, +Y anterior (frontal), +Z up.
Gyri are generated from ridged fractal noise (not anatomically exact folds): label as simplified on screen; a clinician/neuro-anatomist must review.
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, noise

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'medical', 'brain', 'fmc-brain.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)

def smooth(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

def cortex_mesh():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=8, radius=1.0)
    L, Wd, Ht = 1.0, 0.78, 0.72          # length (y), width (x), height (z) in model units ~ 17 x 14 x 11 cm * 1/16
    for v in bm.verts:
        p = v.co.copy(); n = p.normalized()
        # ellipsoid with a flatter base and a fuller frontal/parietal dome
        x, y, z = n.x * Wd, n.y * L, n.z * Ht
        if z < 0: z *= 0.72 + 0.28 * max(0.0, 1 + z / Ht) * 0.0 + 0.0
        # temporal lobe bulge (lateral-inferior) and frontal taper
        y_t = y / L
        x *= 1.0 - 0.10 * max(0.0, y_t) ** 2
        z += -0.10 * Ht * smooth((-n.z - 0.05) / 0.6) * (1 - abs(n.x)) * 0
        # sulci: ridged fractal noise -> grooves where |noise| ~ 0
        P = Vector((x, y, z))
        f1 = noise.fractal(P * 3.1 + Vector((3.1, 7.7, 1.3)), 0.5, 2.0, 3)      # smooth, low-frequency fold network
        f2 = noise.fractal(P * 6.2 + Vector((9.2, 2.4, 5.1)), 0.5, 2.0, 2)      # secondary folds
        groove = math.exp(-((f1 / 0.095) ** 2))                                   # 1 inside a sulcus, ~0 on a gyral crown
        groove2 = math.exp(-((f2 / 0.07) ** 2)) * 0.35
        depth = 0.056 * max(groove, groove2)
        # longitudinal fissure
        fiss = math.exp(-((x / 0.028) ** 2)) * smooth((z + 0.1) / 0.5) * 0.12
        # lateral (sylvian) fissure on both sides, anterior-inferior to mid-height
        sylv = 0.0
        for side in (-1, 1):
            d = math.hypot((x - side * 0.55), (z + 0.05) * 1.6) 
            sylv += math.exp(-((d / 0.07) ** 2)) * smooth((y_t + 0.45) / 0.5) * smooth((0.55 - y_t) / 0.5) * 0.09
        r = 1.0 - depth - fiss - sylv
        v.co = Vector((x, y, z)) * r
        v.normal_update()
    bm.normal_update()
    bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.35, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    me = bpy.data.meshes.new('cortex'); bm.to_mesh(me); bm.free()
    return me

def vcol(me, fn):
    attr = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        r, g, b = fn(v.co, i); attr.data[i].color = (r, g, b, 1.0)

def build():
    me = cortex_mesh()
    # smooth + relative depth for sulcal shading
    rmax = max(v.co.length for v in me.vertices)
    def col(co, i):
        t = co.length / rmax                                    # sulci are deeper (smaller radius ratio) -> darker
        k = 0.55 + 0.55 * smooth((t - 0.80) / 0.20)
        base = (0.86, 0.66, 0.62)
        return tuple(min(1.0, c * k) for c in base)
    vcol(me, col)
    cortex = bpy.data.objects.new('cortex', me); bpy.context.scene.collection.objects.link(cortex)
    # motor (precentral) strips: band along an oblique line, upper-lateral surface only
    strips = {}
    for name, side in (('motor_left', -1), ('motor_right', 1)):
        bm = bmesh.new(); bm.from_mesh(me)
        keep = set()
        for f in bm.faces:
            c = f.calc_center_median()
            if c.x * side <= 0.05 or c.z < 0.03: continue
            y_line = 0.06 - 0.42 * (abs(c.x))               # central sulcus runs from near the midline backwards... anterior as it goes lateral
            y_line = 0.10 + 0.55 * (abs(c.x) - 0.1) * 0.0 + 0.0 - 0.30 * (0.55 - min(abs(c.x), 0.55))
            if abs(c.y - (y_line - 0.0)) < 0.075 and abs(c.x) < 0.62: keep.add(f.index)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in keep], context='FACES')
        bm.verts.ensure_lookup_table()
        for v in bm.verts: v.co = v.co * 1.006                # lift 0.6 % so it does not z-fight
        m2 = bpy.data.meshes.new(name); bm.to_mesh(m2); bm.free()
        o = bpy.data.objects.new(name, m2); bpy.context.scene.collection.objects.link(o); strips[name] = o
        vcol(m2, lambda co, i: (0.96, 0.62, 0.28))
    # cerebellum: flattened ellipsoid posterior-inferior with horizontal folia
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1.0)
    for v in bm.verts:
        n = v.co.normalized(); x, y, z = n.x * 0.42, n.y * 0.27 - 0.58, n.z * 0.17 - 0.33
        fol = 0.018 * math.sin(z * 90.0) + 0.006 * math.sin(z * 210.0)
        v.co = Vector((x, y, z)) * (1.0 + fol * 0) + Vector((0, 0, 0)); v.co.x += 0; v.co.y -= fol * 0.4; v.co.x += fol * 0.4 * (1 if x > 0 else -1)
    me3 = bpy.data.meshes.new('cerebellum'); bm.to_mesh(me3); bm.free(); vcol(me3, lambda co, i: (0.78, 0.55, 0.52))
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('cerebellum', me3))
    # brainstem: tapered, slightly curved
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=0.085, radius2=0.058, depth=0.36)
    for v in bm.verts:
        v.co = Vector((v.co.x, v.co.y - 0.40 - 0.35 * (v.co.z + 0.18) ** 2, v.co.z - 0.48)); 
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=4, use_grid_fill=True)
    me4 = bpy.data.meshes.new('brainstem'); bm.to_mesh(me4); bm.free(); vcol(me4, lambda co, i: (0.84, 0.70, 0.64))
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('brainstem', me4))
    for o in bpy.context.scene.objects:
        o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
        mat = bpy.data.materials.new(o.name + '_mat'); mat.use_nodes = True
        bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.52
        o.data.materials.append(mat)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_vertex_color='ACTIVE', export_apply=True)
    print('wrote', os.path.abspath(OUT), os.path.getsize(OUT) // 1024, 'KB')
    for o in bpy.context.scene.objects: print(o.name, len(o.data.vertices), 'verts')
build()
