"""Style 4 · Emad master v2 · stage 2: eyes, PBR skin, strand hair/beard/brows, lighting and preview renders.
Reads emad_v2_stage1.blend (MakeHuman-based body). Run: /tmp/bpyenv/bin/python mh_look.py -- <outdir> [hair=1] [views=front,tq,side,full]
"""
import sys, math, json, numpy as np, bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index("--") + 1]
ARGS = dict(a.split("=") for a in sys.argv[sys.argv.index("--") + 2:] if "=" in a)
HAIR = int(ARGS.get("hair", 1)); VIEWS = ARGS.get("views", "front,tq,side,full").split(","); SAMPLES = int(ARGS.get("samples", 48)); EXPR = ARGS.get("expr", "neutral")
bpy.ops.wm.open_mainfile(filepath=f"{OUT}/emad_v2_stage1.blend")
for _o in [o for o in bpy.data.objects if o.name.startswith(("Cube", "Light", "Camera"))]: bpy.data.objects.remove(_o)
ob = bpy.data.objects["EmadBody"]; arm = bpy.data.objects["EmadRig"]; me = ob.data
rng = np.random.default_rng(7)
NB = 13380
P = np.array([v.co[:] for v in me.vertices])                       # rest positions (Blender, metres)
N_ = np.array([v.normal[:] for v in me.vertices])


def vgw(name):
    g = ob.vertex_groups[name].index; w = np.zeros(len(P))
    for v in me.vertices:
        for ge in v.groups:
            if ge.group == g: w[v.index] = ge.weight
    return w


R = {k: vgw("R_" + k) for k in ("lips", "brow", "nose", "ears", "cheeks", "chin", "forehead")}
bone = lambda n: np.array(arm.data.bones[n].head_local[:])
eyeL, eyeR = bone("eye.L"), bone("eye.R")
headtop = P[:NB, 2].max()
nosetip = P[R["nose"] > 0][:, 1].min()
zmouth = P[R["lips"] > 0][:, 2].mean(); zchin = P[R["chin"] > 0][:, 2].min()
zbrow = P[R["brow"] > 0][:, 2].mean(); ear = P[R["ears"] > 0]; year = ear[:, 1].mean(); zear_top = ear[:, 2].max(); zear_bot = ear[:, 2].min()
zeye = (eyeL[2] + eyeR[2]) / 2
print("landmarks", dict(headtop=round(headtop, 3), zeye=round(zeye, 3), zbrow=round(zbrow, 3), zmouth=round(zmouth, 3), zchin=round(zchin, 3), year=round(year, 3), ear=(round(zear_bot, 3), round(zear_top, 3))))

# ---------------------------------------------------------------- eyes (MakeHuman CC0 'high-poly' proxy fitted to the body)
BM = np.stack([P[:, 0] * 10, P[:, 2] * 10, -P[:, 1] * 10], axis=1)  # back to MakeHuman units
mh = open("/tmp/mhdata/eyes/high-poly/high-poly.mhclo").read().splitlines()
sc = {l.split()[0]: l.split()[1:] for l in mh if l.startswith(("x_scale", "y_scale", "z_scale"))}
scale = []
for ax, key in enumerate(("x_scale", "y_scale", "z_scale")):
    a, b, val = int(sc[key][0]), int(sc[key][1]), float(sc[key][2]); scale.append(abs(BM[a, ax] - BM[b, ax]) / val)
i0 = mh.index("verts 0") + 1; fit = []
for l in mh[i0:]:
    t = l.split()
    if len(t) != 9: break
    v = [int(x) for x in t[:3]]; w = [float(x) for x in t[3:6]]; d = [float(x) * s for x, s in zip(t[6:], scale)]
    fit.append(sum(w[k] * BM[v[k]] for k in range(3)) + np.array(d))
fit = np.array(fit); E = np.stack([fit[:, 0] * 0.1, -fit[:, 2] * 0.1, fit[:, 1] * 0.1], axis=1)
E[:, 2] -= 0.0014   # seat the globes a little lower so the neutral gaze is level with the camera (was reading as looking up)
ef = []; eobj_uv = []
for l in open("/tmp/mhdata/eyes/high-poly/high-poly.obj"):
    if l.startswith("f "): ef.append([int(t.split("/")[0]) - 1 for t in l.split()[1:]])
em = bpy.data.meshes.new("EmadEyes"); em.from_pydata([tuple(p) for p in E], [], ef); em.update()
for p in em.polygons: p.use_smooth = True
eo = bpy.data.objects.new("EmadEyes", em); bpy.context.scene.collection.objects.link(eo)
th = em.attributes.new("theta", "FLOAT", "POINT"); ph = em.attributes.new("phi", "FLOAT", "POINT")
thv = np.zeros(len(E)); phv = np.zeros(len(E)); cen = {}
for side, mask, ctr in (("L", E[:, 0] > 0, eyeL), ("R", E[:, 0] <= 0, eyeR)):
    c = E[mask].mean(axis=0); cen[side] = c
    d = E[mask] - c; r = np.linalg.norm(d, axis=1); f = np.array([0, -1.0, 0])
    thv[mask] = np.arccos(np.clip((d @ f) / r, -1, 1)); phv[mask] = np.arctan2(d[:, 2], d[:, 0])
    vgn = eo.vertex_groups.new(name="eye." + side); vgn.add([int(i) for i in np.nonzero(mask)[0]], 1.0, "REPLACE")
    print("eye", side, "centre", np.round(c, 4), "radius", round(float(r.mean()), 4), "bone", np.round(ctr, 4))
th.data.foreach_set("value", thv.astype(np.float32)); ph.data.foreach_set("value", phv.astype(np.float32))
eo.parent = arm; m_ = eo.modifiers.new("Armature", "ARMATURE"); m_.object = arm

# ---------------------------------------------------------------- materials (PBR)
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return m, nt


def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        if k == "loc": n.location = v
        elif k == "vals":
            for kk, vv in v.items(): n.inputs[kk].default_value = vv
        else: setattr(n, k, v)
    return n


def link(nt, a, ao, b, bi): nt.links.new(a.outputs[ao], b.inputs[bi])


# skin: layered tone + rosiness (cheeks/nose/lips) + under-beard stubble shadow + pore bump, subsurface scattering
skin, nt = new_mat("Skin")
out = N(nt, "ShaderNodeOutputMaterial"); bsdf = N(nt, "ShaderNodeBsdfPrincipled", vals={"Roughness": 0.5, "Subsurface Weight": 0.13, "Subsurface Scale": 0.01, "Coat Weight": 0.0, "Specular IOR Level": 0.45})
bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.32, 0.18); bsdf.subsurface_method = "RANDOM_WALK_SKIN" if hasattr(bsdf, "subsurface_method") else None
tc = N(nt, "ShaderNodeTexCoord"); no = N(nt, "ShaderNodeTexNoise", vals={"Scale": 4.0, "Detail": 6.0, "Roughness": 0.6}); link(nt, tc, "Object", no, "Vector")
base = N(nt, "ShaderNodeMix", data_type="RGBA"); base.inputs["A"].default_value = (0.3, 0.17, 0.115, 1); base.inputs["B"].default_value = (0.34, 0.195, 0.13, 1); link(nt, no, "Fac", base, "Factor")
red = N(nt, "ShaderNodeMix", data_type="RGBA"); red.inputs["B"].default_value = (0.42, 0.13, 0.09, 1)
def attr(nm, loc=(0, 0)): return N(nt, "ShaderNodeAttribute", attribute_name=nm, attribute_type="GEOMETRY")
ach, ano = attr("R_cheeks"), attr("R_nose"); addn = N(nt, "ShaderNodeMath", operation="ADD"); link(nt, ach, "Fac", addn, 0); link(nt, ano, "Fac", addn, 1)
mul = N(nt, "ShaderNodeMath", operation="MULTIPLY"); mul.inputs[1].default_value = 0.35; link(nt, addn, 0, mul, 0)
link(nt, base, "Result", red, "A"); link(nt, mul, 0, red, "Factor")
lip = N(nt, "ShaderNodeMix", data_type="RGBA"); lip.inputs["B"].default_value = (0.36, 0.12, 0.1, 1); alp = attr("R_lipc"); link(nt, red, "Result", lip, "A"); link(nt, alp, "Fac", lip, "Factor")
stub = N(nt, "ShaderNodeMix", data_type="RGBA"); stub.inputs["B"].default_value = (0.2, 0.15, 0.14, 1); astub = attr("R_stubble"); link(nt, lip, "Result", stub, "A"); link(nt, astub, "Fac", stub, "Factor")
link(nt, stub, "Result", bsdf, "Base Color")
pore = N(nt, "ShaderNodeTexNoise", vals={"Scale": 900.0, "Detail": 2.0, "Roughness": 0.7}); link(nt, tc, "Object", pore, "Vector")
fine = N(nt, "ShaderNodeTexNoise", vals={"Scale": 90.0, "Detail": 8.0, "Roughness": 0.65}); link(nt, tc, "Object", fine, "Vector")
bmx = N(nt, "ShaderNodeMath", operation="ADD"); link(nt, pore, "Fac", bmx, 0); link(nt, fine, "Fac", bmx, 1)
bump = N(nt, "ShaderNodeBump", vals={"Strength": 0.55, "Distance": 0.0008}); link(nt, bmx, 0, bump, "Height"); link(nt, bump, "Normal", bsdf, "Normal")
rr = N(nt, "ShaderNodeMath", operation="MULTIPLY_ADD"); rr.inputs[1].default_value = 0.25; rr.inputs[2].default_value = 0.44; link(nt, fine, "Fac", rr, 0); link(nt, rr, 0, bsdf, "Roughness")
link(nt, bsdf, "BSDF", out, "Surface"); ob.data.materials.append(skin)

eyem, nt = new_mat("Eye")
out = N(nt, "ShaderNodeOutputMaterial"); b2 = N(nt, "ShaderNodeBsdfPrincipled", vals={"Roughness": 0.08, "Coat Weight": 1.0, "Coat Roughness": 0.02, "Specular IOR Level": 0.6})
t_ = N(nt, "ShaderNodeAttribute", attribute_name="theta", attribute_type="GEOMETRY"); p_ = N(nt, "ShaderNodeAttribute", attribute_name="phi", attribute_type="GEOMETRY")
cr = N(nt, "ShaderNodeValToRGB"); cr.color_ramp.interpolation = "LINEAR"
els = cr.color_ramp.elements; els[0].position = 0.0; els[0].color = (0, 0, 0, 1); els[1].position = 1.0; els[1].color = (0.55, 0.5, 0.46, 1)
for pos, col in ((0.145, (0.0, 0.0, 0.0, 1)), (0.17, (0.07, 0.03, 0.012, 1)), (0.3, (0.11, 0.05, 0.02, 1)), (0.38, (0.09, 0.04, 0.02, 1)), (0.405, (0.03, 0.015, 0.01, 1)), (0.43, (0.55, 0.5, 0.46, 1))):
    e = els.new(pos); e.color = col
fs = N(nt, "ShaderNodeTexNoise", vals={"Scale": 14.0, "Detail": 3.0}); mm = N(nt, "ShaderNodeMath", operation="MULTIPLY_ADD"); mm.inputs[1].default_value = 0.05; link(nt, p_, "Fac", mm, 0)
sub = N(nt, "ShaderNodeMath", operation="ADD"); link(nt, t_, "Fac", sub, 0); mm.inputs[2].default_value = 0.0; link(nt, mm, 0, sub, 1)
sn = N(nt, "ShaderNodeMath", operation="SINE"); link(nt, p_, "Fac", sn, 0); sm = N(nt, "ShaderNodeMath", operation="MULTIPLY"); sm.inputs[1].default_value = 0.0; link(nt, sn, 0, sm, 0)
tsc = N(nt, "ShaderNodeMath", operation="MULTIPLY"); tsc.inputs[1].default_value = 0.78; link(nt, t_, "Fac", tsc, 0); link(nt, tsc, 0, cr, "Fac"); link(nt, cr, "Color", b2, "Base Color"); link(nt, b2, "BSDF", out, "Surface"); eo.data.materials.append(eyem)

# ---------------------------------------------------------------- hair / beard / brows as real strands (Curves objects)
bvh = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get()) if False else None
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
bvh = BVHTree.FromBMesh(bm)
tris = np.array([[v.index for v in f.verts] for f in bm.faces]); cen_t = P[tris].mean(axis=1)
a_t = 0.5 * np.linalg.norm(np.cross(P[tris[:, 1]] - P[tris[:, 0]], P[tris[:, 2]] - P[tris[:, 0]]), axis=1)
inhead = lambda p: (p[..., 2] > zchin - 0.06) & (p[..., 2] < headtop + 0.01) & (np.abs(p[..., 0]) < 0.14)


def sm_(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def beard_density(p):
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    zcheek = zmouth + 0.026 + ((zeye - 0.040) - (zmouth + 0.026)) * sm_(x, 0.03, 0.088)     # cheek line: nostril corner -> sideburn
    zjaw = zchin - 0.008 + 0.048 * np.clip(x / 0.1, 0, 1) ** 1.6                                      # lower limit follows the jaw line (no neck hair)
    inside = (z < zcheek) & (z > zjaw) & (y < year + 0.04) & (x < 0.1) & inhead(p)
    return np.where(inside, sm_(zcheek - z, 0.0, 0.010) * sm_(z - zjaw, 0.0, 0.006), 0.0)


def scalp_density(p):
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    hl = zeye + 0.083 + 0.018 * np.exp(-((x - 0.052) / 0.02) ** 2) * (x < 0.075)
    hl = np.where(x >= 0.075, zear_top + 0.018 + 0.03 * (x < 0.085), hl)
    front = y < year + 0.02
    return np.where(front, z > hl, (z > zear_bot - 0.012)) * (z < headtop + 0.02) * (x < 0.125) * 1.0


def brow_density(p): return np.clip(np.interp(0, [0], [0]) + 0, 0, 0)


def sample(dens_fn, n, extra=None):
    d = dens_fn(cen_t) if extra is None else extra
    w = a_t * d; w = w / w.sum(); idx = rng.choice(len(tris), size=n, p=w)
    r1, r2 = rng.random(n), rng.random(n); fl = r1 + r2 > 1; r1[fl], r2[fl] = 1 - r1[fl], 1 - r2[fl]
    b = np.stack([1 - r1 - r2, r1, r2], axis=1); pos = (P[tris[idx]] * b[:, :, None]).sum(1); nor = (N_[tris[idx]] * b[:, :, None]).sum(1); nor /= np.linalg.norm(nor, axis=1)[:, None]
    return pos, nor


def grow(pos, nor, dirfn, length, nseg, off0, off1, jitter=0.0, curl=0.0):
    """Surface-hugging strand walk. dirfn(p, n) -> preferred direction; points are re-projected to an offset surface."""
    n = len(pos); pts = np.zeros((n, nseg, 3)); step = length / (nseg - 1)
    for i in range(n):
        p = Vector(pos[i]); nn = Vector(nor[i]); pts[i, 0] = pos[i] + nor[i] * off0
        cp = p
        for k in range(1, nseg):
            d = Vector(dirfn(np.array(cp[:]), np.array(nn[:]))); d -= nn * d.dot(nn)                      # tangent component
            d = d + nn * (jitter * (rng.random() - 0.5)) + Vector(rng.normal(0, curl, 3));
            if d.length < 1e-6: d = Vector((0, 0, -1))
            q = cp + d.normalized() * step
            hit = bvh.find_nearest(q)
            if hit[0] is None: q2 = q; nn2 = nn
            else: q2, nn2 = hit[0], hit[1]
            off = off0 + (off1 - off0) * (k / (nseg - 1)); cp = q2; nn = nn2
            pts[i, k] = np.array((q2 + nn2 * off)[:])
    return pts


def make_curves(name, pts, radius, mat):
    n, k, _ = pts.shape; c = bpy.data.hair_curves.new(name); c.add_curves([k] * n)
    c.attributes["position"].data.foreach_set("vector", pts.reshape(-1).astype(np.float32))
    rad = c.attributes.new("radius", "FLOAT", "POINT"); rv = np.tile(np.linspace(1.0, 0.35, k), n) * radius; rad.data.foreach_set("value", rv.astype(np.float32))
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat)
    o.parent = arm; o.parent_type = "BONE"; o.parent_bone = "head"; hb = arm.data.bones["head"]; o.matrix_parent_inverse = (arm.matrix_world @ hb.matrix_local @ Matrix.Translation((0, hb.length, 0))).inverted()
    return o


def hair_mat(name, col, grey=0.0, rough=0.5):
    m, nt = new_mat(name); out = N(nt, "ShaderNodeOutputMaterial"); h = N(nt, "ShaderNodeBsdfHairPrincipled", parametrization="COLOR", vals={"Roughness": rough, "Radial Roughness": 0.55, "Coat": 0.0, "IOR": 1.55, "Random Roughness": 0.15})
    ci = N(nt, "ShaderNodeHairInfo"); mx = N(nt, "ShaderNodeMix", data_type="RGBA"); mx.inputs["A"].default_value = col; mx.inputs["B"].default_value = (0.32, 0.32, 0.31, 1)
    th_ = N(nt, "ShaderNodeMath", operation="LESS_THAN"); th_.inputs[1].default_value = grey; link(nt, ci, "Random", th_, 0); link(nt, th_, 0, mx, "Factor")
    link(nt, mx, "Result", h, "Color"); link(nt, h, "BSDF", out, "Surface"); return m


# ---------------------------------------------------------------- eyelashes (strands) and teeth
def lash_curves():
    allp = []
    for side in ("L", "R"):
        c = cen[side]
        for upper in (True, False):
            n = 20 if upper else 11
            angs = np.linspace(math.radians(10), math.radians(170), n) if upper else np.linspace(math.radians(200), math.radians(340), n)
            for a in angs:
                hw = 0.0128; hh = 0.0068 if upper else 0.0040
                q = Vector((c[0] + hw * math.cos(a), c[1] - 0.0100, c[2] + hh * math.sin(a)))
                hit = bvh.find_nearest(q); loc, nrm = hit[0], hit[1]
                root = np.array((loc + nrm * 0.0002)[:])
                d = np.array([0.35 * math.cos(a), -0.55, 0.85 if upper else -0.8]); d /= np.linalg.norm(d)
                L = (0.0072 * (0.55 + 0.45 * math.sin(a))) if upper else 0.0033
                allp.append([root + L * (d * (k / 4) + np.array([0, -0.12, 0.38 if upper else -0.3]) * (k / 4) ** 2) for k in range(5)])
    return np.array(allp)
make_curves("EmadLashes", lash_curves(), 0.00005, hair_mat("LashHair", (0.002, 0.002, 0.002, 1), rough=0.5))
mat_tooth, nt = new_mat("Teeth"); o_ = N(nt, "ShaderNodeOutputMaterial"); bt = N(nt, "ShaderNodeBsdfPrincipled", vals={"Base Color": (0.62, 0.55, 0.44, 1), "Roughness": 0.3, "Subsurface Weight": 0.25, "Subsurface Scale": 0.002}); link(nt, bt, "BSDF", o_, "Surface")
ylip = P[R["lips"] > 0][:, 1].min(); y0 = ylip + 0.021
for row, zc_, jb in (("U", zmouth - 0.0040, "head"), ("L", zmouth - 0.0122, "jaw")):
    bt_ = bmesh.new()
    for k in range(-5, 6):
        a = k * 0.205; Rr = 0.027
        M_ = Matrix.Translation((Rr * math.sin(a), y0 + Rr * (1 - math.cos(a)), zc_)) @ Matrix.Rotation(-a, 4, "Z") @ Matrix.Diagonal((0.0042 * (1.2 if abs(k) < 2 else 0.95), 0.0026, 0.0052 if row == "U" else 0.0046, 1.0))
        bmesh.ops.create_uvsphere(bt_, u_segments=12, v_segments=8, radius=1.0, matrix=M_)
    mt_ = bpy.data.meshes.new("teeth" + row); bt_.to_mesh(mt_); bt_.free()
    for pp in mt_.polygons: pp.use_smooth = True
    to_ = bpy.data.objects.new("EmadTeeth" + row, mt_); bpy.context.scene.collection.objects.link(to_); mt_.materials.append(mat_tooth)
    gt = to_.vertex_groups.new(name=jb); gt.add(list(range(len(mt_.vertices))), 1.0, "REPLACE"); to_.parent = arm; mm2 = to_.modifiers.new("Armature", "ARMATURE"); mm2.object = arm


if HAIR:
    # --- beard (dense, follows cheeks/jaw/chin, flowing down and toward the chin; moustache flows down/outward)
    lipw = (np.abs(cen_t[:, 0]) < 0.036) * (np.abs(cen_t[:, 2] - zmouth) < 0.0125) * 1.0; bdt = beard_density(cen_t) * np.clip(1 - 2.5 * lipw, 0, 1)
    pos, nor = sample(None, 52000, extra=bdt)
    def beard_dir(p, n):
        x = p[0]; z = p[2]; down = np.array([0, 0.18, -1.0]); toward = np.array([-np.sign(x) * 0.35 * min(abs(x) / 0.06, 1.0), 0, 0])
        mous = np.array([np.sign(x) * 0.9, 0, -0.45]) if (z > zmouth + 0.012 and abs(x) < 0.04) else np.zeros(3)
        return down + toward + mous
    pb = grow(pos, nor, beard_dir, 0.012, 5, 0.0004, 0.0009, jitter=0.1, curl=0.0005)
    lenb = (0.0075 + 0.0045 * rng.random(len(pos)))[:, None, None]; pb = pb[:, :1, :] + (pb - pb[:, :1, :]) * (lenb / 0.012)
    ob_b = make_curves("EmadBeard", pb, 0.0001, hair_mat("BeardHair", (0.003, 0.0028, 0.0026, 1), grey=0.06, rough=0.62))
    # --- scalp hair (short, combed back with volume on top, very short sides/back)
    posh, norh = sample(scalp_density, 62000)
    topw = sm_(posh[:, 2], zear_top + 0.012, zear_top + 0.075) * (np.abs(posh[:, 0]) < 0.085)
    def hair_dir(p, n):
        t = float(sm_(p[2], zear_top + 0.012, zear_top + 0.075)); fr = 1.0 if p[1] < year else 0.25
        sweep = np.array([-0.8, 0.30 * fr + 0.1, 0.0]); side = np.array([0.0, 0.45, -1.0])
        return t * sweep + (1 - t) * side
    mt = topw > 0.5
    ph = np.zeros((len(posh), 5, 3))
    ph[mt] = grow(posh[mt], norh[mt], hair_dir, 0.035, 5, 0.0006, 0.009, jitter=0.12, curl=0.0008)
    ph[~mt] = grow(posh[~mt], norh[~mt], hair_dir, 0.008, 5, 0.0004, 0.0012, jitter=0.0, curl=0.0002)
    lnt = np.where(mt, (0.03 + 0.012 * (posh[:, 1] < year)) * rng.uniform(0.85, 1.1, len(posh)), 0.0075 * rng.uniform(0.8, 1.15, len(posh)))[:, None, None]
    ph = ph[:, :1, :] + (ph - ph[:, :1, :]) * (lnt / np.where(mt, 0.035, 0.008)[:, None, None])
    ob_h = make_curves("EmadHair", ph, 0.0001, hair_mat("ScalpHair", (0.003, 0.0025, 0.0025, 1), grey=0.04, rough=0.7))
    # --- eyebrows
    xb = np.abs(cen_t[:, 0]); zb = zeye + 0.0195 + 0.0055 * np.exp(-(((xb - 0.027) / 0.016) ** 2)) - 0.008 * sm_(xb, 0.042, 0.06)
    wb = np.exp(-(((cen_t[:, 2] - zb) / 0.0066) ** 2)) * ((xb > 0.006) & (xb < 0.054)) * (cen_t[:, 1] < -0.07)
    posb, norb = sample(None, 3000, extra=wb) if wb.sum() > 0 else (np.zeros((0, 3)), None)
    if len(posb):
        def brow_dir(p, n): return np.array([np.sign(p[0]) * 0.85, 0.0, 0.55 * (1 - float(sm_(abs(p[0]), 0.0, 0.03))) - 0.3 * float(sm_(abs(p[0]), 0.04, 0.06))])
        pbr = grow(posb, norb, brow_dir, 0.0095, 4, 0.0005, 0.0018, jitter=0.2, curl=0.0004)
        make_curves("EmadBrows", pbr, 0.00009, hair_mat("BrowHair", (0.004, 0.003, 0.003, 1), rough=0.6))
    print("hair strands", len(pos), len(posh), len(posb))

# stubble shading vertex group (skin darkening under the beard so it reads dense)
vgl = ob.vertex_groups.new(name="R_lipc")
for i in np.nonzero(R["lips"] > 0)[0]:
    if i < NB and abs(P[i, 0]) < 0.034 and abs(P[i, 2] - zmouth) < 0.0145: vgl.add([int(i)], 1.0, "REPLACE")
vg = ob.vertex_groups.new(name="R_stubble")
bd = beard_density(P)
for i in np.nonzero(bd > 0.01)[0]:
    if i < NB: vg.add([int(i)], float(min(1.0, bd[i])) * 0.7 * float(max(0.0, 1 - 2.5 * R["lips"][i])), "REPLACE")


# ---------------------------------------------------------------- clothing: tailored navy blazer, light-blue shirt, trousers, shoes (fitted shells of the body, same rig weights)
if int(ARGS.get("clothes", 1)):
    WJ = json.load(open("/tmp/mhdata/default_weights.mhw"))["weights"]
    def wsum(pred):
        a = np.zeros(len(P))
        for bn, lst in WJ.items():
            if pred(bn):
                for vi, w in lst: a[vi] += w
        return np.clip(a, 0, 1)
    pref = lambda *ps: (lambda b: b.startswith(ps))
    w_up = wsum(pref("spine", "clavicle", "shoulder", "upperarm", "lowerarm", "breast")); w_leg = wsum(pref("upperleg", "lowerleg", "pelvis", "root")); w_foot = wsum(pref("foot", "toe"))
    w_neck = wsum(pref("neck", "head", "jaw")); w_hand = wsum(pref("wrist", "finger", "metacarpal"))
    pn = np.array([P[:, 0], P[:, 1], P[:, 2]]).T
    zt_, zb_ = zchin - 0.065, zchin - 0.36
    def vopen(x, y, z, k=1.0):
        t = np.clip((z - zb_) / (zt_ - zb_), 0, 1); return 0.052 * k * t ** 0.9
    pfaces = [f for f in me.polygons]

    def shell(name, fmask, off_fn, mat, thick=0.004, subsurf=1, extra_mods=None, skirt=None):
        fsel = [f for f, m in zip(pfaces, fmask) if m]
        used = sorted({v for f in fsel for v in f.vertices}); remap = {v: i for i, v in enumerate(used)}
        U = np.array(used); Q = P[U] + N_[U] * off_fn(U)[:, None]
        m2 = bpy.data.meshes.new(name); m2.from_pydata([tuple(q) for q in Q], [], [[remap[v] for v in f.vertices] for f in fsel]); m2.update()
        for pp in m2.polygons: pp.use_smooth = True
        o = bpy.data.objects.new(name, m2); bpy.context.scene.collection.objects.link(o); m2.materials.append(mat)
        for bn, lst in WJ.items():
            g = o.vertex_groups.new(name=bn)
            for vi, w in lst:
                if vi in remap: g.add([remap[vi]], w, "REPLACE")
        if skirt:
            zh, drop, flare, ycn = skirt
            bx = bmesh.new(); bx.from_mesh(m2); bx.edges.ensure_lookup_table()
            be = [e for e in bx.edges if e.is_boundary and all(abs(v.co.x) < 0.215 and v.co.z < zh + 0.05 for v in e.verts)]
            rr = bmesh.ops.extrude_edge_only(bx, edges=be)
            for g_ in rr["geom"]:
                if isinstance(g_, bmesh.types.BMVert):
                    g_.co.z -= drop; g_.co.x *= flare; g_.co.y = (g_.co.y - ycn) * flare + ycn
            bx.to_mesh(m2); bx.free()
        bs = bmesh.new(); bs.from_mesh(m2); bs.verts.ensure_lookup_table()
        bnd = [v for v in bs.verts if v.is_boundary]
        for _ in range(6): bmesh.ops.smooth_vert(bs, verts=bnd, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bs.to_mesh(m2); bs.free()
        o.parent = arm; md_ = o.modifiers.new("Armature", "ARMATURE"); md_.object = arm
        cs = o.modifiers.new("Relax", "CORRECTIVE_SMOOTH"); cs.factor = 0.6; cs.iterations = 10; cs.smooth_type = "LENGTH_WEIGHTED"; cs.rest_source = "ORCO"
        if thick: so = o.modifiers.new("Solid", "SOLIDIFY"); so.thickness = -thick; so.offset = 1
        if subsurf: ss = o.modifiers.new("Sub", "SUBSURF"); ss.levels = 1; ss.render_levels = 2
        return o
    cen_f = np.array([P[list(f.vertices)].mean(axis=0) for f in pfaces])
    wf = lambda w: np.array([w[list(f.vertices)].mean() for f in pfaces])
    fu, fl, ff, fn_, fh = wf(w_up), wf(w_leg), wf(w_foot), wf(w_neck), wf(w_hand)
    xf, yf, zf = cen_f[:, 0], cen_f[:, 1], cen_f[:, 2]
    in_body = np.array([min(f.vertices) < NB and max(f.vertices) < NB for f in pfaces])
    fv = lambda vmask: np.array([bool(vmask[list(f.vertices)].all()) for f in pfaces])

    def fabric(name, col, rough, bump, scale=2200.0, sheen=0.0):
        m, nt = new_mat(name); out = N(nt, "ShaderNodeOutputMaterial"); b = N(nt, "ShaderNodeBsdfPrincipled", vals={"Base Color": col, "Roughness": rough, "Sheen Weight": sheen, "Sheen Roughness": 0.5})
        tc = N(nt, "ShaderNodeTexCoord"); wv = N(nt, "ShaderNodeTexWave", wave_type="BANDS", vals={"Scale": scale * 0.05, "Distortion": 1.5, "Detail": 3.0}); link(nt, tc, "Object", wv, "Vector")
        nz = N(nt, "ShaderNodeTexNoise", vals={"Scale": scale * 0.2, "Detail": 6.0}); link(nt, tc, "Object", nz, "Vector"); mx = N(nt, "ShaderNodeMath", operation="ADD"); link(nt, wv, "Fac", mx, 0); link(nt, nz, "Fac", mx, 1)
        bp = N(nt, "ShaderNodeBump", vals={"Strength": bump, "Distance": 0.001}); link(nt, mx, 0, bp, "Height"); link(nt, bp, "Normal", b, "Normal"); link(nt, b, "BSDF", out, "Surface"); return m
    mat_blz = fabric("Blazer", (0.007, 0.016, 0.055, 1), 0.82, 0.35, sheen=0.25); mat_shirt = fabric("Shirt", (0.30, 0.45, 0.72, 1), 0.7, 0.18, scale=3000.0); mat_pant = fabric("Trousers", (0.012, 0.014, 0.022, 1), 0.8, 0.3)
    mat_shoe, nt = new_mat("Shoes"); o_ = N(nt, "ShaderNodeOutputMaterial"); bs = N(nt, "ShaderNodeBsdfPrincipled", vals={"Base Color": (0.01, 0.007, 0.006, 1), "Roughness": 0.28, "Coat Weight": 0.6}); link(nt, bs, "BSDF", o_, "Surface")
    # blazer: torso + sleeves, open V at the chest, neck and cuffs cut
    front = yf < -0.01
    dV = np.abs(xf) - vopen(xf, yf, zf)
    vcut = front & (dV < 0) & (zf > zb_) & (zf < zt_ + 0.14)
    ycen = float(P[(np.abs(P[:, 2] - (zchin - 0.085)) < 0.012) & (np.abs(P[:, 0]) < 0.06) & (np.arange(len(P)) < NB), 1].mean())
    vx, vy, vz = P[:, 0], P[:, 1], P[:, 2]
    nsel = (np.abs(vz - (zchin - 0.03)) < 0.005) & (np.abs(vx) < 0.075) & (vy < 0.04) & (vy > -0.09) & (np.arange(len(P)) < NB)
    nhw = float(np.abs(vx[nsel]).max()); nyc = float(vy[nsel].mean()); print("neck half-width", round(nhw, 4), "centre y", round(nyc, 4))
    rn = np.hypot(vx, vy - nyc)
    keep_v = ~((vy < -0.01) & (np.abs(vx) < vopen(vx, vy, vz)) & (vz > zb_) & (vz < zt_ + 0.14)) & ~((rn < nhw + 0.028) & (vz > zchin - 0.10)) & ~(vz > zchin - 0.045)
    jmask = in_body & (fu > 0.55) & fv(keep_v) & (fn_ < 0.5) & (fh < 0.25) & ((zf > 0.93) | (np.abs(xf) > 0.2))
    vd = np.abs(P[:, 0]) - vopen(P[:, 0], P[:, 1], P[:, 2]); vf = P[:, 1] < -0.01
    def j_off(U):
        return 0.017 + 0.008 * w_up[U] + 0.006 * np.clip((P[U, 2] - 0.86) / 0.3, 0, 1) * (np.abs(P[U, 0]) < 0.19)
    jk = shell("EmadBlazer", jmask, j_off, mat_blz, thick=0.0045, skirt=(0.93, 0.17, 1.03, ycen))
    dsp = jk.modifiers.new("Folds", "DISPLACE"); tx = bpy.data.textures.new("folds", "CLOUDS"); tx.noise_scale = 0.18; dsp.texture = tx; dsp.strength = 0.006; dsp.mid_level = 0.5
    # shirt (visible in the V and at the collar)
    smask = in_body & (fu > 0.55) & (fn_ < 0.5) & (zf > 0.9) & (np.abs(xf) < 0.2) & fv(~((rn < nhw + 0.003) & (vz > zchin - 0.07)) & ~(vz > zchin - 0.045) & ~((vy < -0.01) & (np.abs(vx) < 0.036 * np.clip((vz - (zchin - 0.135)) / 0.065, 0, 1)) & (vz > zchin - 0.135))) & (fh < 0.2)
    shell("EmadShirt", smask, lambda U: 0.011 + 0.004 * w_up[U], mat_shirt, thick=0.003)
    # collar band (open at the front) as a closed flared strip around the neck base
    me_c = bpy.data.meshes.new("collar"); bmc = bmesh.new(); zc0 = zchin - 0.056; ns = 40; rings = [[], []]
    for i in range(ns + 1):
        f_ = i / ns; a = math.radians(32 + 296 * f_); hh = 0.010 + 0.036 * math.sin(math.pi * f_) ** 0.7; rb = nhw + 0.010; rt = nhw + 0.010 + 0.012 * (0.4 + 0.6 * math.sin(math.pi * f_))
        rings[0].append(bmc.verts.new((math.sin(a) * rb, math.cos(a) * rb * 1.0, zc0)))
        rings[1].append(bmc.verts.new((math.sin(a) * rt, math.cos(a) * rt * 1.0, zc0 + hh)))
    for i in range(ns): bmc.faces.new((rings[0][i], rings[0][i + 1], rings[1][i + 1], rings[1][i]))
    bmc.to_mesh(me_c); co = bpy.data.objects.new("EmadCollar", me_c); bpy.context.scene.collection.objects.link(co); me_c.materials.append(mat_shirt); co.hide_render = True; co.hide_viewport = True   # floating ring dropped; the shirt shell now forms the neckline
    for pp in me_c.polygons: pp.use_smooth = True
    co.location = (0, nyc, 0); cg = co.vertex_groups.new(name="neck03"); cg.add(list(range(len(me_c.vertices))), 1.0, "REPLACE")
    co.parent = arm; ma = co.modifiers.new("Armature", "ARMATURE"); ma.object = arm; so = co.modifiers.new("Solid", "SOLIDIFY"); so.thickness = 0.004; ss = co.modifiers.new("Sub", "SUBSURF"); ss.levels = 1
    # lapels (rolled strips along the V edge), buttons
    def front_y(x, z):
        h = bvh.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)))
        return h[0].y if h[0] is not None else -0.1
    for sgn, nm in ((1, "L"), (-1, "R")):
        nT, nC = 26, 5; zt0, zb0 = zt_ - 0.004, zb_ + 0.01; vs, fs = [], []
        for ti in range(nT + 1):
            t = ti / nT; z = zt0 - t * (zt0 - zb0); xe = sgn * vopen(0, 0, z)
            wd = 0.014 + 0.046 * math.sin(math.pi * (0.06 + 0.88 * t)) ** 0.7
            for ci in range(nC + 1):
                c = ci / nC; x = xe + sgn * wd * c; vs.append((x, front_y(x, z) - 0.032 - 0.012 * math.sin(c * math.pi * 0.5) + 0.004 * t, z))
        for ti in range(nT):
            for ci in range(nC): a = ti * (nC + 1) + ci; fs.append((a, a + 1, a + nC + 2, a + nC + 1))
        ml = bpy.data.meshes.new("lapel" + nm); ml.from_pydata(vs, [], fs); ml.update()
        for pp in ml.polygons: pp.use_smooth = True
        lo = bpy.data.objects.new("EmadLapel" + nm, ml); bpy.context.scene.collection.objects.link(lo); ml.materials.append(mat_blz)
        lg = lo.vertex_groups.new(name="spine04"); lg.add(list(range(len(vs))), 1.0, "REPLACE"); lo.parent = arm; ma_ = lo.modifiers.new("Armature", "ARMATURE"); ma_.object = arm
        so_ = lo.modifiers.new("Solid", "SOLIDIFY"); so_.thickness = 0.005; ss_ = lo.modifiers.new("Sub", "SUBSURF"); ss_.levels = 1
    mat_btn, nt = new_mat("Button"); o_ = N(nt, "ShaderNodeOutputMaterial"); bs_ = N(nt, "ShaderNodeBsdfPrincipled", vals={"Base Color": (0.004, 0.006, 0.014, 1), "Roughness": 0.3}); link(nt, bs_, "BSDF", o_, "Surface")
    for zz in (zb_ - 0.025, zb_ - 0.115):
        bb = bmesh.new(); bmesh.ops.create_cone(bb, cap_ends=True, segments=20, radius1=0.0095, radius2=0.0095, depth=0.005); mb = bpy.data.meshes.new("btn"); bb.to_mesh(mb); bb.free()
        bo = bpy.data.objects.new("EmadButton", mb); bpy.context.scene.collection.objects.link(bo); mb.materials.append(mat_btn)
        bo.rotation_euler = (math.pi / 2, 0, 0); bo.location = (0.0, front_y(0.0, zz) - 0.0305, zz)
        for pp in mb.polygons: pp.use_smooth = True
        bg_ = bo.vertex_groups.new(name="spine03"); bg_.add(list(range(len(mb.vertices))), 1.0, "REPLACE"); bo.parent = arm; mm_ = bo.modifiers.new("Armature", "ARMATURE"); mm_.object = arm
    # trousers and shoes
    shell("EmadTrousers", in_body & ((fl > 0.35) | ((zf > 0.6) & (np.abs(xf) < 0.23) & (fh < 0.2) & (fu < 0.5))) & (ff < 0.3) & (zf < 0.99) & (zf > 0.1), lambda U: 0.012 + 0.006 * w_leg[U] + 0.035 * np.exp(-(((P[U, 2] - 0.80) / 0.075) ** 2)) * (np.abs(P[U, 0]) < 0.1) * (P[U, 1] < 0.0), mat_pant, thick=0.004)
    for sd_, nm_ in ((1, "L"), (-1, "R")):
        sel = (w_foot > 0.3) & (np.arange(len(P)) < NB) & (P[:, 2] < 0.118) & (np.sign(P[:, 0]) == sd_)
        q = P[sel] + N_[sel] * 0.012; q[:, 2] = np.maximum(q[:, 2], 0.005)
        bh = bmesh.new()
        for pt in q: bh.verts.new(pt)
        rh = bmesh.ops.convex_hull(bh, input=bh.verts[:], use_existing_faces=False)
        bmesh.ops.delete(bh, geom=[g for g in rh["geom_interior"] if isinstance(g, bmesh.types.BMVert)], context="VERTS")
        bmesh.ops.delete(bh, geom=[v for v in bh.verts if not v.link_faces], context="VERTS")
        mb = bpy.data.meshes.new("shoe" + nm_); bh.to_mesh(mb); bh.free()
        for pp in mb.polygons: pp.use_smooth = True
        so2 = bpy.data.objects.new("EmadShoe" + nm_, mb); bpy.context.scene.collection.objects.link(so2); mb.materials.append(mat_shoe)
        gg = so2.vertex_groups.new(name="foot." + nm_); gg.add(list(range(len(mb.vertices))), 1.0, "REPLACE"); so2.parent = arm; ms_ = so2.modifiers.new("Armature", "ARMATURE"); ms_.object = arm
        ss2 = so2.modifiers.new("Sub", "SUBSURF"); ss2.levels = 2
# ---------------------------------------------------------------- scene: lighting, camera, renders
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True
sc.render.resolution_x, sc.render.resolution_y = 540, 960; sc.render.film_transparent = False
sc.cycles.max_bounces = 6; sc.cycles.hair_shape if False else None
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; bgn = w.node_tree.nodes["Background"]; bgn.inputs["Color"].default_value = (0.22, 0.22, 0.22, 1); bgn.inputs["Strength"].default_value = 0.45
fl = bpy.data.objects.new("floor", bpy.data.meshes.new("floor")); bm2 = bmesh.new(); bmesh.ops.create_grid(bm2, x_segments=1, y_segments=1, size=6); bm2.to_mesh(fl.data); sc.collection.objects.link(fl)
fm, nt = new_mat("Floor"); o_ = N(nt, "ShaderNodeOutputMaterial"); bf = N(nt, "ShaderNodeBsdfPrincipled", vals={"Base Color": (0.18, 0.18, 0.18, 1), "Roughness": 0.6}); link(nt, bf, "BSDF", o_, "Surface"); fl.data.materials.append(fm)
bg = bpy.data.objects.new("backdrop", bpy.data.meshes.new("backdrop")); bm3 = bmesh.new(); bmesh.ops.create_grid(bm3, x_segments=1, y_segments=1, size=6); bm3.to_mesh(bg.data); sc.collection.objects.link(bg)
bg.rotation_euler = (math.pi / 2, 0, 0); bg.location = (0, 2.4, 3); bg.data.materials.append(fm)


def area(nm, loc, tgt, e, size):
    ld = bpy.data.lights.new(nm, "AREA"); ld.energy = e; ld.size = size; lo = bpy.data.objects.new(nm, ld); sc.collection.objects.link(lo); lo.location = loc
    d = Vector(tgt) - Vector(loc); lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); return lo


area("key", (-1.5, -2.2, 2.2), (0, 0, 1.55), 135, 2.2); area("fill", (1.9, -1.9, 1.7), (0, 0, 1.5), 55, 2.6); area("top", (0, -0.4, 3.0), (0, 0, 1.5), 28, 1.5); area("rim", (0.9, 1.9, 2.3), (0, 0, 1.6), 40, 1.0); area("rim2", (-1.3, 1.7, 2.0), (0, 0, 1.6), 25, 1.0)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam


def pose_expr(name):
    sk = me.shape_keys.key_blocks
    for k in sk:
        if k.name != "Basis": k.value = 0
    if name == "smile": sk["smile"].value = 0.9; sk["cheek_up"].value = 0.5; sk["mouth_open"].value = 0.18; sk["brow_up_L"].value = 0.1; sk["brow_up_R"].value = 0.1
    if name == "speak": sk["mouth_open"].value = 0.4; sk["smile"].value = 0.2
    if name == "neutral": sk["lips_press"].value = 0.15


def render(nm, loc, tgt, lens, expr="neutral"):
    pose_expr(expr)
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens
    sc.render.filepath = f"{OUT}/{nm}.png"; bpy.ops.render.render(write_still=True)


zt = (zeye + zmouth) / 2
for v in VIEWS:
    if v == "front": render("v2_front", (0, -1.25, zt), (0, 0, zt), 85, EXPR)
    if v == "smile": render("v2_smile", (0, -1.25, zt), (0, 0, zt), 85, "smile")
    if v == "tq": render("v2_tq", (-0.62, -1.1, zt + 0.01), (0, 0, zt), 85, EXPR)
    if v == "side": render("v2_side", (-1.25, 0, zt), (0, 0, zt), 85, EXPR)
    if v == "full": render("v2_full", (0, -4.4, 0.92), (0, 0, 0.92), 50, EXPR)
bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/emad_v2_stage2.blend")
print("stage2 done")
