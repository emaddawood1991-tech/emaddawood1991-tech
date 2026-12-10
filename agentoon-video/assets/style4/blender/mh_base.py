"""Style 4 · Emad master v2: MakeHuman-based semi-realistic human (stage 1: body mesh, morphs, skeleton, weights).

Sources (all verified CC0 by the MakeHuman team, see assets/style4/emad/LICENSES.md):
  - base mesh  : makehuman/data/3dobjs/base.obj           (github.com/makehumancommunity/makehuman)
  - targets    : makehuman 1.3.2 wheel, data/targets.npz  (PyPI; "targets.license": CC0)
  - skeleton   : makehuman/data/rigs/default.mhskel + default_weights.mhw
Run:  /tmp/bpyenv/bin/python mh_base.py -- <outdir>
Nothing is uploaded anywhere: photographs are only looked at by the author; the morph values below are hand-tuned.
"""
import sys, json, math, numpy as np, bpy, bmesh
from mathutils import Vector

SRC = "/tmp/mhdata"
TARGETS = np.load("/tmp/mhx/makehuman/data/targets.npz")  # plain arrays only, no pickle
TSCALE = float(__import__("os").environ.get("TSCALE", "0.001"))   # int16 -> MakeHuman units (decimetres)

# ---------------- identity (tuned against the owner's photographs) ----------------
AGE = 36.0           # years
MUSCLE, WEIGHT, HEIGHT = 0.5, 0.45, 0.47
DETAIL = {           # target name (without race/side prefix handling) -> weight  (+ = incr)
    "forehead/forehead-scale-vert-incr": 0.12, "forehead/forehead-temple-decr": 0.2,
    "head/head-oval": 0.35, "head/head-scale-horiz-incr": 0.35, "head/head-scale-vert-decr": 0.1, "cheek/l-cheek-volume-incr": 0.3, "cheek/r-cheek-volume-incr": 0.3,
    "nose/nose-greek-incr": 0.35, "nose/nose-scale-vert-incr": 0.25, "nose/nose-point-width-incr": 0.25, "nose/nose-width1-incr": 0.25,
    "nose/nose-nostrils-width-incr": 0.35, "chin/chin-height-incr": 0.5, "eyes/l-eye-height2-incr": 0.3, "eyes/r-eye-height2-incr": 0.3, "eyes/l-eye-height3-incr": 0.25, "eyes/r-eye-height3-incr": 0.25,
    "eyes/l-eye-bag-decr": 0.3, "eyes/r-eye-bag-decr": 0.3, "eyes/l-eye-eyefold-up": 0.2, "eyes/r-eye-eyefold-up": 0.2, "nose/nose-base-up": 0.1,
    
    "cheek/l-cheek-bones-incr": 0.3, "cheek/r-cheek-bones-incr": 0.3,
    "chin/chin-bones-incr": 0.3, "chin/chin-width-decr": 0.15, "chin/chin-prominent-incr": 0.15,
    "ears/l-ear-scale-decr": 0.15, "ears/r-ear-scale-decr": 0.15, "ears/l-ear-wing-decr": 0.2, "ears/r-ear-wing-decr": 0.2,
    "mouth/mouth-upperlip-volume-decr": 0.15, "mouth/mouth-lowerlip-volume-decr": 0.1, "mouth/mouth-scale-horiz-decr": 0.1,
    "neck/neck-scale-horiz-decr": 0.15,
}


def tgt(name):
    k = "targets/" + name
    if k + ".index" not in TARGETS.files:
        return None
    return TARGETS[k + ".index"].astype(np.int64), TARGETS[k + ".vector"].astype(np.float64) * TSCALE


def add(V, name, w):
    t = tgt(name)
    if t is None or w == 0:
        if t is None: print("MISSING target", name)
        return
    V[t[0]] += t[1] * w


def macro_weights():
    age_v = 0.5 + (AGE - 25.0) / 65.0 * 0.5                       # MakeHuman age slider (0.5 = 25 y)
    wold = max(0.0, (age_v - 0.5) / 0.5); wyoung = 1.0 - wold
    wmin_m = max(0.0, (0.5 - MUSCLE) / 0.5); wmax_m = max(0.0, (MUSCLE - 0.5) / 0.5); wavg_m = 1 - wmin_m - wmax_m
    wmin_w = max(0.0, (0.5 - WEIGHT) / 0.5); wmax_w = max(0.0, (WEIGHT - 0.5) / 0.5); wavg_w = 1 - wmin_w - wmax_w
    wminh = max(0.0, (0.5 - HEIGHT) / 0.5); wmaxh = max(0.0, (HEIGHT - 0.5) / 0.5)
    return dict(old=wold, young=wyoung, mus=dict(minmuscle=wmin_m, averagemuscle=wavg_m, maxmuscle=wmax_m),
                wt=dict(minweight=wmin_w, averageweight=wavg_w, maxweight=wmax_w), hmin=wminh, hmax=wmaxh)


def build_vertices():
    V = np.zeros((19158, 3))
    src = []
    for ln in open(f"{SRC}/base.obj"):
        if ln.startswith("v "): src.append([float(x) for x in ln.split()[1:4]])
    V = np.array(src)
    base = V.copy()
    M = macro_weights()
    for age, wa in (("young", M["young"]), ("old", M["old"])):
        if wa:
            add(V, f"macrodetails/caucasian-male-{age}", wa)                                   # race x gender x age
            for mk, wm in M["mus"].items():
                for wk, ww in M["wt"].items():
                    w = wa * wm * ww
                    if w: add(V, f"macrodetails/universal-male-{age}-{mk}-{wk}", w)
                    for hk, wh in (("minheight", M["hmin"]), ("maxheight", M["hmax"])):
                        if w * wh: add(V, f"macrodetails/height/male-{age}-{mk}-{wk}-{hk}", w * wh)
    for name, w in DETAIL.items():
        add(V, name, w)
    return base, V


def parse_obj_body():
    uv, faces, fuv, grp = [], [], [], None
    for ln in open(f"{SRC}/base.obj"):
        if ln.startswith("vt "): uv.append([float(x) for x in ln.split()[1:3]])
        elif ln.startswith("g "): grp = ln.split()[1]
        elif ln.startswith("f ") and grp == "body":
            p = [t.split("/") for t in ln.split()[1:]]
            faces.append([int(a[0]) - 1 for a in p]); fuv.append([int(a[1]) - 1 for a in p])
    return np.array(uv), faces, fuv


ZOFF = [0.0]


def conv(P):
    """MakeHuman (x right, y up, z forward, decimetres)  ->  Blender metres, character facing -Y."""
    P = np.asarray(P, dtype=float)
    return np.stack([P[..., 0], -P[..., 2], P[..., 1]], axis=-1) * 0.1 + np.array([0, 0, ZOFF[0]])


def main(out):
    base, V = build_vertices()
    ZOFF[0] = 0.0; Pb = conv(V); ZOFF[0] = -float(Pb[:13380, 2].min()); Pb = conv(V)   # feet on the floor (z = 0)
    body_h = Pb[:13380, 2].max() - Pb[:13380, 2].min()
    print("body height m", round(body_h, 3), "TSCALE", TSCALE)
    uv, faces, fuv = parse_obj_body()
    me = bpy.data.meshes.new("EmadBody"); me.from_pydata([tuple(p) for p in Pb], [], faces); me.update()
    uvl = me.uv_layers.new(name="UV")
    li = 0
    for f, fu in zip(me.polygons, fuv):
        for k in range(len(fu)): uvl.data[f.loop_start + k].uv = uv[fu[k]]
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new("EmadBody", me); bpy.context.scene.collection.objects.link(ob)
    # skeleton (joint = mean of helper vertices, measured on the morphed mesh)
    sk = json.load(open(f"{SRC}/default.mhskel")); J = sk["joints"]
    jp = {k: Pb[v].mean(axis=0) for k, v in J.items()}
    arm_d = bpy.data.armatures.new("EmadRig"); arm = bpy.data.objects.new("EmadRig", arm_d); bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
    for n, b in sk["bones"].items():
        eb = arm_d.edit_bones.new(n); eb.head = Vector(jp[b["head"]]); eb.tail = Vector(jp[b["tail"]])
        if (eb.tail - eb.head).length < 0.004: eb.tail = eb.head + Vector((0, 0, 0.01))
    for n, b in sk["bones"].items():
        if b["parent"]: arm_d.edit_bones[n].parent = arm_d.edit_bones[b["parent"]]
    bpy.ops.object.mode_set(mode="OBJECT")
    W = json.load(open(f"{SRC}/default_weights.mhw"))["weights"]
    for bn, lst in W.items():
        vg = ob.vertex_groups.new(name=bn)
        for vi, w in lst:
            if vi < 13380: vg.add([vi], w, "REPLACE")
    ob.parent = arm; md = ob.modifiers.new("Armature", "ARMATURE"); md.object = arm
    # region vertex groups from morph-target footprints (used for lips, brows, beard)
    for gname, tl in (("lips", ["mouth/mouth-upperlip-volume-incr", "mouth/mouth-lowerlip-volume-incr"]), ("brow", ["eyebrows/eyebrows-trans-up"]),
                      ("nose", ["nose/nose-volume-incr"]), ("ears", ["ears/l-ear-scale-incr", "ears/r-ear-scale-incr"]), ("cheeks", ["cheek/l-cheek-volume-incr", "cheek/r-cheek-volume-incr"]),
                      ("chin", ["chin/chin-prominent-incr"]), ("forehead", ["forehead/forehead-scale-vert-incr"])):
        vg = ob.vertex_groups.new(name="R_" + gname)
        for t in tl:
            x = tgt(t)
            if x is not None:
                for vi in x[0]:
                    if vi < 13380: vg.add([int(vi)], 1.0, "REPLACE")
    # expression shape keys (MakeHuman face-unit targets, caucasian set)
    ob.shape_key_add(name="Basis")
    EXPR = {"blink_L": "eye-left-closure", "blink_R": "eye-right-closure", "mouth_open": "mouth-open", "smile": "mouth-corner-puller", "mouth_elev": "mouth-elevation",
            "brow_up_L": "eyebrows-left-up", "brow_up_R": "eyebrows-right-up", "brow_in_up_L": "eyebrows-left-inner-up", "brow_in_up_R": "eyebrows-right-inner-up",
            "brow_down_L": "eyebrows-left-down", "brow_down_R": "eyebrows-right-down", "lips_press": "mouth-compression", "lips_purse": "mouth-pursing", "mouth_wide": "mouth-parling",
            "cheek_up": "mouth-upward-retraction", "eye_wide_L": "eye-left-opened-up", "eye_wide_R": "eye-right-opened-up", "jaw_drop": "mouth-depression"}
    nb = 13380
    for key, t in EXPR.items():
        x = tgt("expression/units/caucasian/" + t)
        if x is None: print("no expr", t); continue
        sk_ = ob.shape_key_add(name=key); sk_.slider_min, sk_.slider_max = 0.0, 1.0
        d = np.zeros((19158, 3)); d[x[0]] = x[1]
        newP = conv(V + d)
        co = np.ascontiguousarray(newP, dtype=np.float32).ravel()
        sk_.data.foreach_set("co", co)
    json.dump({"joints": {k: v.tolist() for k, v in jp.items()}, "height": float(body_h)}, open(f"{out}/emad_v2_meta.json", "w"))
    bpy.ops.wm.save_as_mainfile(filepath=f"{out}/emad_v2_stage1.blend")
    print("saved stage1")


if __name__ == "__main__":
    out = sys.argv[sys.argv.index("--") + 1]
    main(out)
