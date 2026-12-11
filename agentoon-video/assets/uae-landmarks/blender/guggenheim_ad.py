"""Guggenheim Abu Dhabi: procedural VISUAL RECONSTRUCTION (Blender 5.x, Cycles CPU) + construction-stage system.
Run: /tmp/bpyenv/bin/python guggenheim_ad.py -- <mode> <outdir> [args]
  modes: views   -> architectural approval views (PNG, 960x540)
         stages  -> 8 construction-stage stills (PNG, 640x360)
         proof   -> short construction animation frames (PNG sequence)
         blend   -> save the scene as <outdir>/guggenheim_ad.blend
NOT an official/CAD/BIM model: built from the supplied reference photos/renders and verified published dimensions
(10 cones, max cone height ~88 m [DCT figure; BESIX states 91 m], 1,511 piles 13-35 m). Plan dimensions are ESTIMATES.
Materials are procedural (Poly Haven / ambientCG are blocked in this environment)."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = argv[0] if argv else "blend"; OUT = argv[1] if len(argv) > 1 else "/tmp/g46/out"; os.makedirs(OUT, exist_ok=True)
rnd = random.Random(11)

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- collections
COLL = {}
for n in ["Site_Terrain", "Marine_Works", "Foundation_Piles", "Foundation_Slabs", "Concrete_Structure", "Steel_Structure",
          "Architectural_Cones", "Exterior_Cladding", "Glazing", "Construction_Machinery", "Landscaping", "Completed_Museum"]:
    c = bpy.data.collections.new(n); sc.collection.children.link(c); COLL[n] = c

def put(obj, coll, stage_min=0, stage_max=99, cone=None):
    COLL[coll].objects.link(obj); obj["stage_min"] = stage_min; obj["stage_max"] = stage_max
    if cone is not None: obj["cone"] = cone
    return obj

# ---------------------------------------------------------------- materials (procedural PBR)
def new_mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear(); return m, nt
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def L(nt, a, ao, b, bi): nt.links.new(a.outputs[ao], b.inputs[bi])
def principled(nt, out_loc=(600, 0)):
    p = N(nt, "ShaderNodeBsdfPrincipled"); o = N(nt, "ShaderNodeOutputMaterial"); L(nt, p, "BSDF", o, "Surface"); return p
def setin(p, name, val):
    if name in p.inputs: p.inputs[name].default_value = val
def ramp(nt, stops):
    r = N(nt, "ShaderNodeValToRGB"); el = r.color_ramp.elements
    while len(el) > len(stops): el.remove(el[-1])
    while len(el) < len(stops): el.new(1.0)
    for e, (pos, col) in zip(el, stops): e.position = pos; e.color = col
    return r

def mat_stone():
    m, nt = new_mat("Stone_Cream"); p = principled(nt)
    tc = N(nt, "ShaderNodeTexCoord"); br = N(nt, "ShaderNodeTexBrick", offset=0.5, squash=1.0); br.inputs["Scale"].default_value = 0.18
    br.inputs["Mortar Size"].default_value = 0.012; br.inputs["Brick Width"].default_value = 1.2; br.inputs["Row Height"].default_value = 0.6
    br.inputs["Color1"].default_value = (0.78, 0.69, 0.52, 1); br.inputs["Color2"].default_value = (0.72, 0.62, 0.46, 1); br.inputs["Mortar"].default_value = (0.55, 0.48, 0.36, 1)
    nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; nz.inputs["Detail"].default_value = 8
    fine = N(nt, "ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 120; fine.inputs["Detail"].default_value = 6
    mix = N(nt, "ShaderNodeMix", data_type="RGBA"); mix.inputs["Factor"].default_value = 0.25
    L(nt, tc, "Object", br, "Vector"); L(nt, tc, "Object", nz, "Vector"); L(nt, tc, "Object", fine, "Vector")
    L(nt, br, "Color", mix, 6); L(nt, nz, "Color", mix, 7); L(nt, mix, 2, p, "Base Color")
    bump = N(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; bump.inputs["Distance"].default_value = 0.05
    comb = N(nt, "ShaderNodeMath", operation="MULTIPLY"); L(nt, br, "Fac", comb, 0); comb.inputs[1].default_value = 1.0
    add = N(nt, "ShaderNodeMath", operation="ADD"); L(nt, comb, 0, add, 0); L(nt, fine, "Fac", add, 1)
    L(nt, add, 0, bump, "Height"); L(nt, bump, "Normal", p, "Normal"); setin(p, "Roughness", 0.78); return m

def mat_concrete():
    m, nt = new_mat("Concrete_Raw"); p = principled(nt); tc = N(nt, "ShaderNodeTexCoord")
    nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 6; nz.inputs["Detail"].default_value = 10
    pores = N(nt, "ShaderNodeTexVoronoi"); pores.inputs["Scale"].default_value = 90
    r = ramp(nt, [(0.35, (0.34, 0.33, 0.31, 1)), (0.7, (0.52, 0.50, 0.46, 1))])
    L(nt, tc, "Object", nz, "Vector"); L(nt, tc, "Object", pores, "Vector"); L(nt, nz, "Fac", r, "Fac"); L(nt, r, "Color", p, "Base Color")
    bump = N(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.5; bump.inputs["Distance"].default_value = 0.03
    mul = N(nt, "ShaderNodeMath", operation="MULTIPLY"); L(nt, pores, "Distance", mul, 0); mul.inputs[1].default_value = 1.0
    L(nt, mul, 0, bump, "Height"); L(nt, bump, "Normal", p, "Normal"); setin(p, "Roughness", 0.9); return m

def mat_steel():
    m, nt = new_mat("Steel_Mesh_Panels"); p = principled(nt); uv = N(nt, "ShaderNodeUVMap")
    br = N(nt, "ShaderNodeTexBrick", offset=0.5); br.inputs["Scale"].default_value = 0.22; br.inputs["Mortar Size"].default_value = 0.02; br.inputs["Mortar Smooth"].default_value = 0.1
    br.inputs["Brick Width"].default_value = 2.2; br.inputs["Row Height"].default_value = 0.9
    br.inputs["Color1"].default_value = (0.74, 0.76, 0.79, 1); br.inputs["Color2"].default_value = (0.62, 0.65, 0.69, 1); br.inputs["Mortar"].default_value = (0.25, 0.26, 0.28, 1)
    w1 = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="DIAGONAL", wave_profile="TRI"); w1.inputs["Scale"].default_value = 14
    w2 = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="DIAGONAL", wave_profile="TRI"); w2.inputs["Scale"].default_value = 14; w2.inputs["Phase Offset"].default_value = 0.0
    nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.5; nz.inputs["Detail"].default_value = 5
    L(nt, uv, "UV", br, "Vector"); L(nt, uv, "UV", w1, "Vector"); L(nt, uv, "UV", nz, "Vector")
    # second diagonal: mirror u
    mp = N(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (-1, 1, 1); L(nt, uv, "UV", mp, "Vector"); L(nt, mp, "Vector", w2, "Vector")
    add = N(nt, "ShaderNodeMath", operation="ADD"); L(nt, w1, "Fac", add, 0); L(nt, w2, "Fac", add, 1)
    seam = N(nt, "ShaderNodeMath", operation="MULTIPLY"); L(nt, br, "Fac", seam, 0); seam.inputs[1].default_value = 1.5
    tot = N(nt, "ShaderNodeMath", operation="ADD"); L(nt, add, 0, tot, 0); L(nt, seam, 0, tot, 1)
    bump = N(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.5; bump.inputs["Distance"].default_value = 0.06; L(nt, tot, 0, bump, "Height"); L(nt, bump, "Normal", p, "Normal")
    mixc = N(nt, "ShaderNodeMix", data_type="RGBA"); mixc.inputs["Factor"].default_value = 0.2; L(nt, br, "Color", mixc, 6); L(nt, nz, "Color", mixc, 7); L(nt, mixc, 2, p, "Base Color")
    setin(p, "Metallic", 1.0); setin(p, "Roughness", 0.3); setin(p, "Anisotropic", 0.5); return m

def mat_steel_beam():
    m, nt = new_mat("Structural_Steel"); p = principled(nt); setin(p, "Base Color", (0.45, 0.47, 0.50, 1)); setin(p, "Metallic", 0.9); setin(p, "Roughness", 0.5); return m
def mat_onyx():
    m, nt = new_mat("Onyx_Glass_Gold"); p = principled(nt); tc = N(nt, "ShaderNodeTexCoord"); wv = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="DIAGONAL"); wv.inputs["Scale"].default_value = 3; wv.inputs["Distortion"].default_value = 6; wv.inputs["Detail"].default_value = 4
    r = ramp(nt, [(0.2, (0.85, 0.55, 0.08, 1)), (0.8, (1.0, 0.82, 0.25, 1))]); L(nt, tc, "Object", wv, "Vector"); L(nt, wv, "Color", r, "Fac"); L(nt, r, "Color", p, "Base Color")
    setin(p, "Roughness", 0.12); setin(p, "Transmission Weight", 0.45); setin(p, "Emission Strength", 0.5); setin(p, "Emission Color", (1.0, 0.62, 0.1, 1)); setin(p, "IOR", 1.5); return m
def mat_glass():
    m, nt = new_mat("Glass"); p = principled(nt); setin(p, "Base Color", (0.75, 0.9, 0.95, 1)); setin(p, "Roughness", 0.03); setin(p, "Transmission Weight", 1.0); setin(p, "IOR", 1.45); return m
def mat_water():
    m, nt = new_mat("Seawater"); p = principled(nt); tc = N(nt, "ShaderNodeTexCoord")
    g = N(nt, "ShaderNodeTexGradient", gradient_type="SPHERICAL"); mp = N(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / 520, 1 / 520, 1 / 520); L(nt, tc, "Object", mp, "Vector"); L(nt, mp, "Vector", g, "Vector")
    r = ramp(nt, [(0.0, (0.10, 0.62, 0.62, 1)), (0.35, (0.05, 0.40, 0.48, 1)), (1.0, (0.02, 0.17, 0.26, 1))]); L(nt, g, "Fac", r, "Fac"); L(nt, r, "Color", p, "Base Color")
    w1 = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="X", wave_profile="SIN"); w1.inputs["Scale"].default_value = 0.35; w1.inputs["Distortion"].default_value = 3; w1.inputs["Detail"].default_value = 3
    nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.9; nz.inputs["Detail"].default_value = 6
    L(nt, tc, "Object", w1, "Vector"); L(nt, tc, "Object", nz, "Vector"); add = N(nt, "ShaderNodeMath", operation="ADD"); L(nt, w1, "Fac", add, 0); L(nt, nz, "Fac", add, 1)
    bump = N(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; bump.inputs["Distance"].default_value = 0.25; L(nt, add, 0, bump, "Height"); L(nt, bump, "Normal", p, "Normal")
    setin(p, "Roughness", 0.06); setin(p, "IOR", 1.33); setin(p, "Transmission Weight", 0.25); return m
def mat_sand():
    m, nt = new_mat("Sand_Terrain"); p = principled(nt); tc = N(nt, "ShaderNodeTexCoord"); nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 8; nz.inputs["Detail"].default_value = 10
    r = ramp(nt, [(0.3, (0.62, 0.52, 0.36, 1)), (0.7, (0.78, 0.68, 0.50, 1))]); L(nt, tc, "Object", nz, "Vector"); L(nt, nz, "Fac", r, "Fac"); L(nt, r, "Color", p, "Base Color")
    bump = N(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.3; L(nt, nz, "Fac", bump, "Height"); L(nt, bump, "Normal", p, "Normal"); setin(p, "Roughness", 0.95); return m
def mat_rock():
    m, nt = new_mat("Rock_Revetment"); p = principled(nt); tc = N(nt, "ShaderNodeTexCoord"); nz = N(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5; nz.inputs["Detail"].default_value = 8
    r = ramp(nt, [(0.3, (0.38, 0.34, 0.29, 1)), (0.75, (0.70, 0.66, 0.58, 1))]); L(nt, tc, "Object", nz, "Vector"); L(nt, nz, "Fac", r, "Fac"); L(nt, r, "Color", p, "Base Color"); setin(p, "Roughness", 0.88); return m
def mat_grass():
    m, nt = new_mat("Landscape_Green"); p = principled(nt); setin(p, "Base Color", (0.14, 0.32, 0.10, 1)); setin(p, "Roughness", 0.9); return m
def mat_plain(name, col, rough=0.6, metal=0.0):
    m, nt = new_mat(name); p = principled(nt); setin(p, "Base Color", col); setin(p, "Roughness", rough); setin(p, "Metallic", metal); return m
M = dict(stone=mat_stone(), concrete=mat_concrete(), steel=mat_steel(), beam=mat_steel_beam(), onyx=mat_onyx(), glass=mat_glass(), water=mat_water(),
         sand=mat_sand(), rock=mat_rock(), grass=mat_grass(), crane=mat_plain("Crane_Yellow", (0.9, 0.62, 0.05, 1), 0.5, 0.2),
         person=mat_plain("Person", (0.12, 0.12, 0.14, 1), 0.8), pile=mat_plain("Pile_Steel_Concrete", (0.4, 0.4, 0.38, 1), 0.8))

# ---------------------------------------------------------------- geometry helpers
def obj_from(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); return o
def set_smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def box(name, c, s, mat, coll, **kw):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=Vector(s), verts=bm.verts); bmesh.ops.translate(bm, vec=Vector(c), verts=bm.verts)
    o = obj_from(name, bm); o.data.materials.append(mat); bev = o.modifiers.new("bev", "BEVEL"); bev.width = 0.25; bev.segments = 1; return put(o, coll, **kw)
def poly_slab(name, pts, z0, z1, mat, coll, **kw):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z0)) for x, y in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); vv = [e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=vv); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from(name, bm); o.data.materials.append(mat); return put(o, coll, **kw)
def cone_mesh(name, length, r0, r1, segs=56, rings=14, uvscale=None):
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new("UVMap"); rows = []
    for j in range(rings + 1):
        t = j / rings; r = r0 + (r1 - r0) * (t ** 1.35); z = length * t
        rows.append([bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for j in range(rings):
        for i in range(segs):
            a, b, c, d = rows[j][i], rows[j][(i + 1) % segs], rows[j + 1][(i + 1) % segs], rows[j + 1][i]
            f = bm.faces.new((a, b, c, d))
            for l, vv in zip(f.loops, (a, b, c, d)):
                ang = math.atan2(vv.co.y, vv.co.x) % (2 * math.pi); rr = math.hypot(vv.co.x, vv.co.y)
                l[uvl].uv = (ang * (r0 + r1) / 2, vv.co.z)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return me
def orient(o, base, yaw, pitch):
    d = Vector((math.cos(math.radians(pitch)) * math.cos(math.radians(yaw)), math.cos(math.radians(pitch)) * math.sin(math.radians(yaw)), math.sin(math.radians(pitch))))
    o.location = base; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y"); return d

# ---------------------------------------------------------------- the building (estimated plan, metres)
# Platform / peninsula outline (estimated from reference aerials), front (sea entrance) towards -Y.
OUTLINE = [(-125, 8), (-96, -18), (-62, -30), (-52, -58), (-8, -66), (38, -62), (58, -34), (96, -30), (122, -4), (108, 22), (70, 44), (20, 66), (-40, 60), (-92, 40)]
slab = poly_slab("Platform_Slab", OUTLINE, -1.0, 3.0, M["stone"], "Foundation_Slabs", stage_min=3)
# mid-peninsula "deck wings" (left and right terraces as in ref2)
poly_slab("Terrace_Left", [(-140, -4), (-110, -16), (-102, 22), (-132, 30)], -1.0, 2.0, M["stone"], "Foundation_Slabs", stage_min=3)
poly_slab("Terrace_Right", [(112, -20), (146, -12), (150, 22), (116, 18)], -1.0, 2.0, M["stone"], "Foundation_Slabs", stage_min=3)

# Central stone-clad volumes: (cx, cy, sx, sy, height). Core = raw concrete (stage 4), cladding shell = cream stone (stage 7)
BLOCKS = [(-22, 6, 26, 24, 44), (10, 14, 22, 22, 58), (36, 2, 24, 22, 38), (-8, -18, 18, 18, 28), (22, -22, 20, 16, 24), (-46, -4, 22, 20, 30), (58, -16, 18, 18, 20),
          (-70, -12, 22, 26, 16), (80, 10, 22, 20, 14), (0, 38, 24, 16, 26), (-30, 28, 20, 16, 20), (-52, -34, 26, 14, 10)]
for i, (cx, cy, sx, sy, h) in enumerate(BLOCKS):
    box(f"Core_{i}", (cx, cy, 3 + h / 2), (sx - 1.0, sy - 1.0, h - 0.5), M["concrete"], "Concrete_Structure", stage_min=4, stage_max=6)
    box(f"Clad_{i}", (cx, cy, 3 + h / 2), (sx, sy, h), M["stone"], "Exterior_Cladding", stage_min=7)
def gable(name, c, w, l, h, yaw, mat, coll, **kw):
    bm = bmesh.new(); a = [bm.verts.new(v) for v in ((-w/2, -l/2, 0), (w/2, -l/2, 0), (w/2, l/2, 0), (-w/2, l/2, 0), (0, -l/2, h), (0, l/2, h))]
    for f in ((0,1,2,3), (0,4,1), (3,2,5), (0,3,5,4), (1,4,5,2)): bm.faces.new([a[k] for k in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj_from(name, bm); o.location = c; o.rotation_euler = (0, 0, math.radians(yaw)); o.data.materials.append(mat); return put(o, coll, **kw)
M["wood"] = mat_plain("Timber_Glulam", (0.55, 0.36, 0.17, 1), 0.55)
for k, (gx, gy, gw, gl, gh, gyaw) in enumerate([(-38, -26, 16, 26, 11, 20), (-14, -30, 14, 22, 9, -30), (30, -30, 16, 24, 10, 25), (52, -4, 14, 22, 9, 70), (-60, 6, 16, 26, 10, 100), (-2, 44, 16, 24, 9, 0)]):
    gable(f"Gable_{k}", (gx, gy, 3), gw, gl, gh, gyaw, M["wood"], "Exterior_Cladding", stage_min=7)
# the lattice "timber" cube seen on the left of ref1 (glazed box)
box("Glazed_Box", (-58, -30, 14), (22, 4, 12), M["glass"], "Glazing", stage_min=7)

# Ten cones: (base x,y,z, yaw, pitch, length, r_inner, r_open, kind)  kind 'steel' x9, 'onyx' x1
CONES = [
    (-25, -2, 8, 195, 8, 105, 5, 21, "steel"),     # 1 left long, mouth to the left
    (-12, -14, 6, 245, 16, 72, 5, 16, "steel"),    # 2 front-left
    (6, -50, 3.5, 88, 52, 78, 17, 6, "steel"),     # 3 front-centre: mouth (arch) at plaza level, narrowing up and back
    (22, -10, 8, 318, 24, 85, 5, 17, "steel"),     # 4 front-right
    (40, 2, 8, 12, 6, 112, 5, 22, "steel"),        # 5 right long
    (28, 16, 10, 55, 30, 84, 5, 15, "steel"),      # 6 right-rear
    (8, 22, 10, 100, 55, 95, 5, 15, "steel"),      # 7 rear-centre, tallest (~88 m)
    (-22, 20, 10, 150, 30, 82, 5, 14, "steel"),    # 8 rear-left
    (-34, -10, 8, 220, 20, 74, 5, 15, "steel"),    # 9 left-front low
    (-4, 10, 10, 118, 58, 78, 7, 9, "onyx"),       # 10 onyx + glass (gold beacon), leaning back-left
]
CONE_OBJS = []
for i, (x, y, z, yaw, pit, ln, ri, ro, kind) in enumerate(CONES):
    me = cone_mesh(f"ConeMesh_{i+1}", ln, ri, ro); o = bpy.data.objects.new(f"Cone_{i+1}_{kind}", me)
    sol = o.modifiers.new("shell", "SOLIDIFY"); sol.thickness = 0.5; sol.offset = 0
    o.data.materials.append(M["onyx"] if kind == "onyx" else M["steel"]); orient(o, Vector((x, y, z)), yaw, pit); set_smooth(o)
    put(o, "Glazing" if kind == "onyx" else "Architectural_Cones", stage_min=6, cone=i)
    CONE_OBJS.append(o)
    # structural lattice (wireframe copy, slightly smaller) = Steel_Structure stage
    me2 = cone_mesh(f"LatMesh_{i+1}", ln * 0.995, ri * 0.97, ro * 0.97, segs=28, rings=10); lat = bpy.data.objects.new(f"Lattice_{i+1}", me2)
    wf = lat.modifiers.new("wire", "WIREFRAME"); wf.thickness = 0.35; wf.use_even_offset = True
    lat.data.materials.append(M["beam"]); orient(lat, Vector((x, y, z)), yaw, pit); put(lat, "Steel_Structure", stage_min=5, stage_max=6 if kind == "steel" else 7, cone=i)

# marine works: rock revetment ring + temporary causeway
for k in range(260):
    t = k / 260.0 * len(OUTLINE); a = OUTLINE[int(t) % len(OUTLINE)]; b = OUTLINE[(int(t) + 1) % len(OUTLINE)]; f = t - int(t)
    px, py = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
    ctr = Vector((px, py)); out = ctr.normalized() if ctr.length else Vector((0, 1)); d = 2.0 + rnd.random() * 5
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0); o = obj_from(f"Rock_{k}", bm)
    o.location = (px + out.x * d, py + out.y * d, 0.6 + rnd.random() * 0.8); s = 1.2 + rnd.random() * 1.8; o.scale = (s, s * (0.8 + rnd.random() * 0.5), s * 0.7); o.rotation_euler = (rnd.random() * 3, rnd.random() * 3, rnd.random() * 3)
    o.data.materials.append(M["rock"]); put(o, "Marine_Works", stage_min=1)
box("Causeway", (0, -130, 1.0), (14, 150, 2.2), M["sand"], "Marine_Works", stage_min=1, stage_max=7)
box("Entrance_Road", (0, -100, 3.2), (12, 90, 0.6), M["concrete"], "Marine_Works", stage_min=7)

# foundation piles (visible only in the piling stage; real: 1,511 piles, 13-35 m, dia 1.0-1.2 m): shown as pile tops on an illustrative grid
pil = 0
for gx in range(-110, 112, 9):
    for gy in range(-56, 62, 9):
        if not (abs(gx) < 118 and abs(gy) < 62): continue
        inside = False; pts = OUTLINE; xx, yy = gx, gy
        for ii in range(len(pts)):
            x1, y1 = pts[ii]; x2, y2 = pts[(ii + 1) % len(pts)]
            if (y1 > yy) != (y2 > yy) and xx < (x2 - x1) * (yy - y1) / (y2 - y1 + 1e-9) + x1: inside = not inside
        if not inside: continue
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.55, radius2=0.55, depth=3.2); o = obj_from(f"PileTop_{pil}", bm); pil += 1
        o.location = (gx + rnd.uniform(-0.5, 0.5), gy + rnd.uniform(-0.5, 0.5), 0.6); o.data.materials.append(M["pile"]); put(o, "Foundation_Piles", stage_min=2, stage_max=2)

# cranes + piling rig (construction machinery)
def crane(name, loc, h, ang, smin, smax):
    root = bpy.data.objects.new(name, None); root.location = loc; root.rotation_euler = (0, 0, math.radians(ang)); put(root, "Construction_Machinery", stage_min=smin, stage_max=smax)
    parts = []
    mast = box(name + "_mast", (0, 0, h / 2), (2.4, 2.4, h), M["crane"], "Construction_Machinery", stage_min=smin, stage_max=smax); parts.append(mast)
    jib = box(name + "_jib", (h * 0.30, 0, h + 1.5), (h * 0.9, 1.6, 2.0), M["crane"], "Construction_Machinery", stage_min=smin, stage_max=smax); parts.append(jib)
    cw = box(name + "_cw", (-h * 0.10, 0, h + 1.0), (6, 3, 3), M["beam"], "Construction_Machinery", stage_min=smin, stage_max=smax); parts.append(cw)
    hook = box(name + "_load", (h * 0.55, 0, h - 14), (3, 3, 8), M["beam"], "Construction_Machinery", stage_min=smin, stage_max=smax); parts.append(hook)
    for p_ in parts: p_.parent = root
    return root
CRANES = [crane("Crane_A", (-60, 34, 3), 110, 40, 4, 6), crane("Crane_B", (66, 30, 3), 100, 140, 4, 6), crane("Crane_C", (10, -40, 3), 95, 250, 5, 6)]
rig = crane("PilingRig", (-30, -20, 1), 32, 20, 2, 2)

# landscaping / human scale
lawn = poly_slab("Lawn", [(-170, -20), (-130, -34), (-120, -4), (-160, 8)], -0.5, 0.2, M["grass"], "Landscaping", stage_min=7)
for k in range(70):  # visitors on the plaza (capsules 1.75 m)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=0.28); bmesh.ops.scale(bm, vec=(1, 1, 3.1), verts=bm.verts); o = obj_from(f"Visitor_{k}", bm)
    o.location = (rnd.uniform(-45, 55), rnd.uniform(-58, -34), 3.9); o.data.materials.append(M["person"]); put(o, "Landscaping", stage_min=7)
for k in range(26):  # trees
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=2.4); o = obj_from(f"Tree_{k}", bm)
    o.location = (rnd.uniform(-168, -124), rnd.uniform(-30, 4), 2.8); o.data.materials.append(M["grass"]); put(o, "Landscaping", stage_min=7)

# sea + seabed rim + far land
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=30000); sea = obj_from("Sea", bm); sea.data.materials.append(M["water"]); put(sea, "Site_Terrain")
_fm, _fnt = new_mat("Far_Land"); _fp = principled(_fnt); setin(_fp, "Base Color", (0.66, 0.57, 0.42, 1)); setin(_fp, "Roughness", 1.0); FARLAND = _fm
beach = poly_slab("Shore_Sand", [(-9000, 360), (9000, 360), (9000, 9000), (-9000, 9000)], -0.5, 1.5, FARLAND, "Site_Terrain")
for k in range(36):  # distant low buildings for the horizon
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); o = obj_from(f"Far_{k}", bm); w = rnd.uniform(18, 40); h = rnd.uniform(14, 60)
    o.scale = (w, w, h); o.location = (-420 + k * 26 + rnd.uniform(-8, 8), rnd.uniform(380, 520), h / 2); o.data.materials.append(M["stone"]); put(o, "Site_Terrain")

# ---------------------------------------------------------------- world, camera, render settings
world = bpy.data.worlds.new("Sky"); sc.world = world
try: world.use_nodes = True
except Exception: pass
nt = world.node_tree; nt.nodes.clear(); sky = N(nt, "ShaderNodeTexSky", sky_type="MULTIPLE_SCATTERING"); bg = N(nt, "ShaderNodeBackground"); out = N(nt, "ShaderNodeOutputWorld")
sky.sun_elevation = math.radians(16); sky.sun_rotation = math.radians(215); sky.air_density = 1.4; sky.aerosol_density = 1.6; sky.sun_intensity = 0.55; sky.altitude = 5
L(nt, sky, "Color", bg, "Color"); L(nt, bg, "Background", out, "Surface"); bg.inputs["Strength"].default_value = 0.35
cam_data = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_data); sc.collection.objects.link(cam); sc.camera = cam
def look(loc, tgt, lens=35, roll=0.0):
    cam.location = loc; d = Vector(tgt) - Vector(loc); cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); cam_data.lens = lens; cam_data.sensor_width = 36; cam_data.clip_end = 60000; cam_data.clip_start = 0.5
def setup_render(w, h, samples):
    r = sc.render; r.engine = "CYCLES"; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100; r.image_settings.file_format = "PNG"
    c = sc.cycles; c.device = "CPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.04; c.use_denoising = True
    try: c.denoiser = "OPENIMAGEDENOISE"
    except Exception: pass
    c.max_bounces = 6; c.transparent_max_bounces = 6; c.transmission_bounces = 6; c.glossy_bounces = 5; c.diffuse_bounces = 3
    vs = sc.view_settings
    for t in ("AgX", "Filmic", "Standard"):
        try: vs.view_transform = t; break
        except Exception: continue
    try: vs.look = "AgX - Medium High Contrast"
    except Exception: pass
    vs.exposure = -0.6
    return vs.view_transform

def set_stage(n, cones_built=None):
    """Show objects whose stage window includes n (collection-by-collection construction). cones_built = number of cones (0-10) clad so far (stage 6)."""
    for o in bpy.data.objects:
        if "stage_min" not in o.keys(): continue
        vis = o["stage_min"] <= n <= o["stage_max"]
        if "cone" in o.keys() and n == 6 and cones_built is not None and o.name.startswith("Cone_"): vis = vis and o["cone"] < cones_built
        o.hide_render = not vis; o.hide_viewport = not vis
    for c in COLL.values(): pass

def render(path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)

CAMS = {
    "01_front":        ((0, -265, 26), (0, 0, 32), 35),
    "02_rear":         ((0, 270, 32), (0, 0, 34), 35),
    "03_left":         ((-285, -20, 30), (0, 0, 34), 35),
    "04_right":        ((285, -20, 30), (0, 0, 34), 35),
    "05_aerial":       ((-170, -255, 175), (0, 5, 26), 35),
    "06_cones_close":  ((70, -110, 24), (12, 2, 44), 50),
    "07_steel_macro":  ((44, -44, 24), (28, -4, 30), 85),
    "08_onyx_macro":   ((-4, -30, 46), (-2, 10, 52), 75),
    "09_eyelevel_ref": ((0, -232, 10), (0, 0, 36), 50),
    "10_stage":        ((0, -285, 235), (0, -6, 12), 30),   # fixed high-oblique construction camera (same angle for every stage)
}
if MODE == "views":
    print("view transform:", setup_render(960, 540, int(argv[2]) if len(argv) > 2 else 48)); set_stage(7)
    names = argv[3].split(",") if len(argv) > 3 else [k for k in CAMS if k != "10_stage"]
    for k in names:
        loc, tgt, lens = CAMS[k]; look(loc, tgt, lens); render(f"{OUT}/{k}.png"); print("rendered", k)
elif MODE == "stages":
    setup_render(640, 360, int(argv[2]) if len(argv) > 2 else 24); loc, tgt, lens = CAMS["10_stage"]; look(loc, tgt, lens)
    for s in range(8):
        set_stage(s, cones_built=5 if s == 6 else None); render(f"{OUT}/stage_{s}.png"); print("stage", s)
elif MODE == "proof":
    # Construction-animation proof: stages advance collection by collection; cones GROW outward along their own axis (not a whole-building scale-up); cranes slew, loads move.
    nfr = int(argv[2]) if len(argv) > 2 else 72; setup_render(int(argv[3]) if len(argv) > 3 else 480, int(argv[4]) if len(argv) > 4 else 270, int(argv[5]) if len(argv) > 5 else 12)
    per = nfr / 8.0; loc0, tgt, lens = CAMS["10_stage"]
    base_rot = {c.name: c.rotation_euler.z for c in CRANES}
    for fi in range(nfr):
        st = min(7, int(fi / per)); sub = (fi - st * per) / per
        set_stage(st)
        for o in CONE_OBJS + [o for o in bpy.data.objects if o.name.startswith("Lattice_")]:
            idx = o["cone"]; g = 1.0
            if o.name.startswith("Lattice_") and st == 5: g = max(0.0, min(1.0, sub * 10 - idx * 0.9))
            if o.name.startswith("Cone_") and st == 6: g = max(0.0, min(1.0, sub * 10 - idx * 0.9))
            if o.name.startswith("Cone_") and st < 6: g = 0.0
            o.scale = (1, 1, max(g, 0.001)); 
            if g < 0.02 and (st in (5, 6)): o.hide_render = True
        for c in CRANES: c.rotation_euler.z = base_rot[c.name] + math.radians(fi * 1.1)
        ang = math.radians(-6 + 12 * fi / max(1, nfr - 1)); ca, sa = math.cos(ang), math.sin(ang)
        look((loc0[0] * ca - loc0[1] * sa * 0.0 + 0, loc0[1], loc0[2]), tgt, lens)
        cam.location.x = loc0[0] + 30 * math.sin(ang) * 2; render(f"{OUT}/proof_{fi:03d}.png"); print("frame", fi, "stage", st)
elif MODE == "film":
    # Portrait hero shots for the documentary: film <outdir> <shot> [samples]; frames skip if present (resumable). 540x960, Remotion upscales.
    shot = argv[2]; spp = int(argv[3]) if len(argv) > 3 else 12; ONLY = {int(x) for x in argv[4].split(",")} if len(argv) > 4 else set(); setup_render(540, 960, spp); d_ = f"{OUT}/{shot}"; os.makedirs(d_, exist_ok=True)
    smooth = lambda t: t * t * (3 - 2 * t); lerp = lambda a, b, t: a + (b - a) * t
    L3 = lambda a, b, t: tuple(lerp(x, y, t) for x, y in zip(a, b))
    base_rot = {c.name: c.rotation_euler.z for c in CRANES}
    def grow(st, sub, fi):
        set_stage(st)
        for o in CONE_OBJS + [o for o in bpy.data.objects if o.name.startswith("Lattice_")]:
            idx = o["cone"]; g = 1.0
            if o.name.startswith("Lattice_") and st == 5: g = max(0.0, min(1.0, sub * 10 - idx * 0.9))
            if o.name.startswith("Cone_") and st == 6: g = max(0.0, min(1.0, sub * 10 - idx * 0.9))
            if o.name.startswith("Cone_") and st < 6: g = 0.0
            o.scale = (1, 1, max(g, 0.001))
            if g < 0.02 and st in (5, 6): o.hide_render = True
        for c in CRANES: c.rotation_euler.z = base_rot[c.name] + math.radians(fi * 1.1)
    if shot == "A_stages":       # fixed high-oblique construction time-lapse (hook is this reversed)
        n = 96
        for fi in range(n):
            f_ = f"{d_}/f_{fi:03d}.png"
            if os.path.exists(f_) or (ONLY and fi not in ONLY): continue
            grow(min(7, fi // 12), (fi % 12) / 12.0, fi); look((0, -330, 285), (0, -8, 14), 40); render(f_); print("A", fi)
    elif shot == "B_cones":      # flythrough while the cone skins are installed one after another
        n = 60
        for fi in range(n):
            f_ = f"{d_}/f_{fi:03d}.png"
            if os.path.exists(f_) or (ONLY and fi not in ONLY): continue
            t = smooth(fi / (n - 1)); st = 6; grow(st, min(0.99, 0.08 + 0.9 * fi / (n - 1)), fi)
            look(L3((-170, -200, 125), (26, -100, 30), t), L3((0, 5, 45), (10, 6, 50), t), lerp(40, 38, t)); render(f_); print("B", fi)
    elif shot == "C_materials":  # steel panel dolly then onyx cone
        n = 48; setup_render(540, 960, max(spp, 24)); set_stage(7)
        for fi in range(n):
            f_ = f"{d_}/f_{fi:03d}.png"
            if os.path.exists(f_) or (ONLY and fi not in ONLY): continue
            if fi < 24:
                t = smooth(fi / 23.0); look(L3((74, -125, 20), (34, -76, 24), t), (8, -42, 27), 42)
            else:
                t = smooth((fi - 24) / 23.0); look(L3((-6, -34, 44), (4, -28, 62), t), (-2, 10, 54), 45)
            render(f_); print("C", fi)
    elif shot == "D_orbit":      # final warm-light orbit of the completed museum
        n = 72; set_stage(7); sky.sun_elevation = math.radians(7); sky.sun_intensity = 0.8
        for fi in range(n):
            f_ = f"{d_}/f_{fi:03d}.png"
            if os.path.exists(f_) or (ONLY and fi not in ONLY): continue
            t = smooth(fi / (n - 1)); th = math.radians(lerp(-120, -58, t)); r = 330; h = lerp(80, 120, t)
            look((r * math.cos(th), r * math.sin(th), h), (0, 0, 32), 42); render(f_); print("D", fi)
elif MODE == "blend":
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/guggenheim_ad.blend"); print("saved")
