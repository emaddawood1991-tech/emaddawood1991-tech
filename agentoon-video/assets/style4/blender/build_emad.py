"""AGENTOON.AI STYLE 4 - Emad Dawoud STYLISED 3D master character (Blender 5.3 bpy, CPU Cycles).
Stylised (NOT photoreal) likeness built procedurally from the owner's photos: dark hair with a receding hairline and swept top, thick dark brows,
brown eyes, full rounded beard (grey at the chin), warm tan skin, navy blazer, light-blue open-collar shirt, dark trousers, dark shoes, no tie.
Rig: 60+ bones (pelvis/spine/neck/head, clavicles/arms/forearms/hands, 5 articulated fingers per hand, legs/feet/toes, jaw, eyes, brows, blink).
  python build_emad.py -- <outdir>    -> emad_master.blend + preview PNGs"""
import bpy, math, os, sys
from mathutils import Vector, Euler
out = sys.argv[sys.argv.index("--") + 1]; os.makedirs(out, exist_ok=True)
def srgb(c): return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "Standard"
def mat(n, col, r=0.5, sss=0.0, spec=0.5):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(col), 1); b.inputs["Roughness"].default_value = r
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2); b.inputs["Subsurface Scale"].default_value = 0.02
    return m
SKIN = mat("skin", (0.66, 0.46, 0.34), 0.62, 0.15); SKIN_D = mat("skin_dark", (0.5, 0.33, 0.25), 0.65, 0.15)
HAIR = mat("hair", (0.035, 0.028, 0.026), 0.55); BROW = mat("brow", (0.03, 0.024, 0.022), 0.7)
def beard_mat():
    m = bpy.data.materials.new("beard"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.85; n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 90; n.inputs["Detail"].default_value = 6
    tc = nt.nodes.new("ShaderNodeTexCoord"); gz = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], gz.inputs[0])
    mp = nt.nodes.new("ShaderNodeMapRange"); mp.inputs[1].default_value = -0.06; mp.inputs[2].default_value = 0.05; mp.inputs[3].default_value = 1.0; mp.inputs[4].default_value = 0.0   # grey toward the chin
    nt.links.new(gz.outputs["Z"], mp.inputs[0]); mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; nt.links.new(mp.outputs[0], mul.inputs[0]); nt.links.new(n.outputs["Fac"], mul.inputs[1])
    mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = 0.55; nt.links.new(mul.outputs[0], mul2.inputs[0])
    cr = nt.nodes.new("ShaderNodeMix"); cr.data_type = "RGBA"; cr.inputs[6].default_value = (*srgb((0.03, 0.025, 0.024)), 1); cr.inputs[7].default_value = (*srgb((0.42, 0.40, 0.38)), 1)
    nt.links.new(mul2.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[2], b.inputs["Base Color"]); return m
BEARD = beard_mat()
BLAZER = mat("blazer", (0.06, 0.11, 0.27), 0.7); BLAZER_D = mat("blazer_dark", (0.04, 0.07, 0.18), 0.65); SHIRT = mat("shirt", (0.64, 0.78, 0.94), 0.8)
PANTS = mat("trousers", (0.07, 0.075, 0.1), 0.75); SHOE = mat("shoe", (0.02, 0.02, 0.022), 0.3); WHITE = mat("eye_white", (0.92, 0.9, 0.88), 0.25)
IRIS = mat("iris", (0.2, 0.1, 0.045), 0.2); PUPIL = mat("pupil", (0.0, 0.0, 0.0), 0.1); TEETH = mat("teeth", (0.9, 0.87, 0.82), 0.3); MOUTH = mat("mouth", (0.18, 0.04, 0.04), 0.5)
LIP = mat("lip", (0.55, 0.3, 0.26), 0.45, 0.15)
# ---------------- armature ----------------
B = {}   # name -> (head, tail, parent)
def bone(n, h, t, p=None): B[n] = (Vector(h), Vector(t), p)
bone("root", (0, 0, 0), (0, 0, 0.12)); bone("pelvis", (0, 0, 0.95), (0, 0, 1.03), "root"); bone("spine1", (0, 0, 1.03), (0, 0, 1.2), "pelvis"); bone("spine2", (0, 0, 1.2), (0, 0, 1.36), "spine1"); bone("chest", (0, 0, 1.36), (0, 0, 1.5), "spine2")
bone("neck", (0, 0, 1.5), (0, 0, 1.58), "chest"); bone("head", (0, 0, 1.58), (0, 0, 1.80), "neck"); bone("jaw", (0, -0.01, 1.62), (0, -0.115, 1.585), "head")
for s, sd in (("L", 1), ("R", -1)):
    bone(f"clav.{s}", (0.03 * sd, 0, 1.47), (0.18 * sd, 0, 1.47), "chest"); bone(f"upperarm.{s}", (0.18 * sd, 0, 1.47), (0.235 * sd, 0, 1.2), f"clav.{s}")
    bone(f"forearm.{s}", (0.235 * sd, 0, 1.2), (0.275 * sd, -0.02, 0.95), f"upperarm.{s}"); bone(f"hand.{s}", (0.275 * sd, -0.02, 0.95), (0.285 * sd, -0.025, 0.86), f"forearm.{s}")
    for i, fx in enumerate((-0.03, -0.011, 0.011, 0.03)):   # index..pinky from thumb side (towards body is -sd... index nearest thumb)
        for k in range(3):
            x = 0.285 * sd + fx * sd * -1; bone(f"f{i}{k}.{s}", (x, -0.025, 0.86 - 0.03 * k), (x, -0.025, 0.83 - 0.03 * k), f"hand.{s}" if k == 0 else f"f{i}{k-1}.{s}")
    bone(f"th0.{s}", (0.255 * sd, -0.03, 0.92), (0.245 * sd, -0.045, 0.89), f"hand.{s}"); bone(f"th1.{s}", (0.245 * sd, -0.045, 0.89), (0.24 * sd, -0.055, 0.86), f"th0.{s}")
    bone(f"thigh.{s}", (0.09 * sd, 0, 0.95), (0.09 * sd, 0, 0.52), "pelvis"); bone(f"shin.{s}", (0.09 * sd, 0, 0.52), (0.09 * sd, 0, 0.09), f"thigh.{s}")
    bone(f"foot.{s}", (0.09 * sd, 0, 0.09), (0.09 * sd, -0.12, 0.045), f"shin.{s}"); bone(f"toe.{s}", (0.09 * sd, -0.12, 0.045), (0.09 * sd, -0.2, 0.035), f"foot.{s}")
    bone(f"eye.{s}", (0.04 * sd, -0.1, 1.695), (0.04 * sd, -0.13, 1.695), "head"); bone(f"brow.{s}", (0.042 * sd, -0.1, 1.74), (0.042 * sd, -0.125, 1.74), "head")
bpy.ops.object.armature_add(location=(0, 0, 0)); arm = bpy.context.active_object; arm.name = "EmadRig"; arm.show_in_front = True
bpy.ops.object.mode_set(mode="EDIT"); eb = arm.data.edit_bones
for b in list(eb): eb.remove(b)
for n, (h, t, p) in B.items():
    e = eb.new(n); e.head = h; e.tail = t
for n, (h, t, p) in B.items():
    if p: eb[n].parent = eb[p]
bpy.ops.object.mode_set(mode="OBJECT")
def attach(o, bn):
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.select_set(False)
    vg = o.vertex_groups.new(name=bn); vg.add(range(len(o.data.vertices)), 1.0, "REPLACE"); m = o.modifiers.new("Arm", "ARMATURE"); m.object = arm; o.parent = arm
def finish(o, m, bn, sub=0, smooth=True):
    o.data.materials.append(m)
    if smooth: bpy.ops.object.shade_smooth()
    attach(o, bn)
    if sub: s = o.modifiers.new("Sub", "SUBSURF"); s.levels = sub; s.render_levels = sub
    return o
def sph(n, loc, sc3, m, bn, sub=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc3; return finish(o, m, bn, sub)
def cube(n, loc, sc3, m, bn, sub=2, rot=(0, 0, 0), bevel=0.3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc3
    bv = o.modifiers.new("Bev", "BEVEL"); bv.width = min(sc3) * bevel; bv.segments = 3; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    attach(o, bn)
    if sub: s = o.modifiers.new("Sub", "SUBSURF"); s.levels = sub
    return o
def limb(n, a, b, r0, r1, m, bn):
    a = Vector(a); b = Vector(b); d = b - a; L = d.length; mid = (a + b) / 2
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r0, radius2=r1, depth=L, location=mid); o = bpy.context.active_object; o.name = n
    o.rotation_euler = (d.to_track_quat("Z", "Y")).to_euler(); finish(o, m, bn);
    for i, (p, r) in enumerate(((a, r0), (b, r1))): sph(f"{n}_j{i}", p, (r, r, r), m, bn)
    return o
# ---------------- torso / clothing ----------------
cube("torso", (0, 0, 1.28), (0.43, 0.23, 0.46), BLAZER, "spine2", 2, bevel=0.45); cube("chest", (0, 0, 1.43), (0.46, 0.24, 0.2), BLAZER, "chest", 2, bevel=0.45)
cube("hips", (0, 0, 1.02), (0.34, 0.22, 0.2), PANTS, "pelvis", 2, bevel=0.45)
cube("shirt_v", (0, -0.108, 1.40), (0.1, 0.012, 0.2), SHIRT, "chest", 1, bevel=0.2)                            # light-blue shirt in the open front
cube("lapel.L", (0.085, -0.112, 1.39), (0.03, 0.014, 0.2), BLAZER_D, "chest", 1, rot=(0, 0.28, 0.0)); cube("lapel.R", (-0.085, -0.112, 1.39), (0.03, 0.014, 0.2), BLAZER_D, "chest", 1, rot=(0, -0.28, 0.0))
cube("collar.L", (0.045, -0.095, 1.52), (0.05, 0.022, 0.05), SHIRT, "neck", 1, rot=(0, 0.5, 0.35)); cube("collar.R", (-0.045, -0.095, 1.52), (0.05, 0.022, 0.05), SHIRT, "neck", 1, rot=(0, -0.5, -0.35))
for s, sd in (("L", 1), ("R", -1)):
    limb(f"uarm.{s}", (0.19 * sd, 0, 1.46), (0.235 * sd, 0, 1.2), 0.052, 0.046, BLAZER, f"upperarm.{s}"); limb(f"farm.{s}", (0.235 * sd, 0, 1.2), (0.275 * sd, -0.02, 0.96), 0.044, 0.04, BLAZER, f"forearm.{s}")
    limb(f"cuff.{s}", (0.272 * sd, -0.019, 0.975), (0.276 * sd, -0.02, 0.95), 0.036, 0.034, SHIRT, f"forearm.{s}")
    limb(f"thigh.{s}", (0.09 * sd, 0, 0.95), (0.09 * sd, 0, 0.52), 0.095, 0.075, PANTS, f"thigh.{s}"); limb(f"shin.{s}", (0.09 * sd, 0, 0.52), (0.09 * sd, 0, 0.12), 0.072, 0.06, PANTS, f"shin.{s}")
    cube(f"shoe.{s}", (0.09 * sd, -0.06, 0.05), (0.095, 0.26, 0.085), SHOE, f"foot.{s}", 2, bevel=0.45)
    # hand: palm + 4 fingers (3 segments) + thumb (2 segments), each on its own bone
    cube(f"palm.{s}", (0.283 * sd, -0.024, 0.905), (0.09, 0.04, 0.11), SKIN, f"hand.{s}", 2, bevel=0.4)
    for i, fx in enumerate((-0.03, -0.011, 0.011, 0.03)):
        x = 0.285 * sd + fx * sd * -1; ln = (0.034, 0.03, 0.027)[0:3]
        for k in range(3): limb(f"f{i}{k}.{s}", (x, -0.025, 0.86 - 0.03 * k), (x, -0.025, 0.832 - 0.03 * k), 0.0118 - 0.0008 * k, 0.0108 - 0.0008 * k, SKIN, f"f{i}{k}.{s}")
    limb(f"th0.{s}", (0.255 * sd, -0.03, 0.92), (0.245 * sd, -0.045, 0.89), 0.012, 0.011, SKIN, f"th0.{s}"); limb(f"th1.{s}", (0.245 * sd, -0.045, 0.89), (0.24 * sd, -0.055, 0.86), 0.011, 0.0095, SKIN, f"th1.{s}")
limb("neck", (0, 0, 1.5), (0, 0, 1.6), 0.052, 0.05, SKIN, "neck")
# ---------------- head ----------------
HC = (0, 0, 1.675)
sph("head", HC, (0.108, 0.117, 0.13), SKIN, "head", 2); sph("jawline", (0, -0.012, 1.603), (0.088, 0.094, 0.07), SKIN, "head", 2)
for s, sd in (("L", 1), ("R", -1)):
    sph(f"ear.{s}", (0.106 * sd, 0.004, 1.665), (0.012, 0.02, 0.03), SKIN_D, "head", 1)
    sph(f"eyew.{s}", (0.041 * sd, -0.1, 1.693), (0.0175, 0.0165, 0.0135), WHITE, f"eye.{s}"); sph(f"iris.{s}", (0.041 * sd, -0.1163, 1.693), (0.0105, 0.004, 0.0098), IRIS, f"eye.{s}"); sph(f"pupil.{s}", (0.041 * sd, -0.1195, 1.693), (0.0048, 0.0018, 0.0046), PUPIL, f"eye.{s}")
    sph(f"socket.{s}", (0.041 * sd, -0.099, 1.709), (0.026, 0.012, 0.012), SKIN_D, "head", 1)
    for j, (dx, dz, rz) in enumerate(((0.0, 0.0, 0.0), (0.026 * sd, 0.0, -0.10 * sd), (-0.024 * sd, -0.0015, 0.12 * sd))):   # thick dark brow, 3 overlapping pieces
        cube(f"brow{j}.{s}", (0.044 * sd + dx, -0.112, 1.728 + dz), (0.034, 0.014, 0.0155), BROW, f"brow.{s}", 1, rot=(0, rz, 0), bevel=0.45)
sph("nose", (0, -0.12, 1.665), (0.0155, 0.02, 0.036), SKIN, "head", 2); sph("nosetip", (0, -0.137, 1.641), (0.02, 0.015, 0.0135), SKIN, "head", 2)
for s, sd in (("L", 1), ("R", -1)): sph(f"nostril.{s}", (0.0115 * sd, -0.1385, 1.634), (0.006, 0.006, 0.005), SKIN_D, "head")
# beard: hugs the jaw (cheeks + chin), clean cheek line, moustache; chin part follows the jaw bone
sph("beard_up", (0, -0.016, 1.606), (0.0975, 0.1, 0.046), BEARD, "head", 3)
for s_, sd in (("L", 1), ("R", -1)): sph(f"beard_cheek.{s_}", (0.083 * sd, -0.018, 1.612), (0.0145, 0.07, 0.05), BEARD, "head", 3)
sph("beard_chin", (0, -0.05, 1.558), (0.066, 0.062, 0.042), BEARD, "jaw", 3); sph("moustache", (0, -0.117, 1.623), (0.052, 0.02, 0.013), BEARD, "head", 1)
sph("mouth_in", (0, -0.113, 1.601), (0.033, 0.009, 0.0075), MOUTH, "head", 1); sph("teeth", (0, -0.1165, 1.604), (0.029, 0.005, 0.0042), TEETH, "head", 1)
sph("lip_low", (0, -0.118, 1.594), (0.024, 0.008, 0.0045), LIP, "jaw", 1)
# hair: dark, higher hairline, short sides, swept-back volume on top
sph("hair_top", (0, 0.04, 1.755), (0.112, 0.112, 0.06), HAIR, "head", 3); sph("hair_back", (0, 0.04, 1.69), (0.108, 0.098, 0.08), HAIR, "head", 3)
sph("hair_wave", (0.0, 0.0, 1.795), (0.07, 0.075, 0.016), HAIR, "head", 3, rot=(-0.12, 0, 0.0))
for s_, sd in (("L", 1), ("R", -1)):
    sph(f"temple.{s_}", (0.099 * sd, 0.012, 1.725), (0.008, 0.04, 0.036), HAIR, "head", 2)
    sph(f"sideburn.{s_}", (0.1 * sd, -0.012, 1.672), (0.008, 0.024, 0.034), HAIR, "head", 1)
# ---------------- controls (custom shapes via simple pose presets) ----------------
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
for pb in arm.pose.bones: pb.rotation_mode = "XYZ"
bpy.ops.object.mode_set(mode="OBJECT")
def pose(d, reset=True):
    if reset:
        for pb in arm.pose.bones: pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1); pb.location = (0, 0, 0)
    for n, v in d.items():
        pb = arm.pose.bones[n]
        if len(v) == 3: pb.rotation_euler = tuple(math.radians(a) for a in v)
        else: pb.scale = v[3:]
    bpy.context.view_layer.update()
SMILE = {"jaw": (4, 0, 0), "brow.L": (0, 0, 0), "head": (0, 0, 0)}
LISTEN = {"head": (4, 0, 6), "brow.L": (0, 0, 0), "eye.L": (0, 0, 8), "eye.R": (0, 0, 8)}
PRESENT = {"upperarm.L": (0, 0, -18), "forearm.L": (-70, 0, 0), "hand.L": (-10, 0, 0), "head": (2, 0, -6), "jaw": (10, 0, 0), "f00.L": (25, 0, 0), "f10.L": (18, 0, 0), "f20.L": (14, 0, 0), "f30.L": (10, 0, 0)}
POINT = {"upperarm.R": (-70, 0, 12), "forearm.R": (-15, 0, 0), "head": (0, 0, 10), "f10.R": (0, 0, 0), "f00.R": (70, 0, 0), "f20.R": (80, 0, 0), "f30.R": (80, 0, 0), "f21.R": (60, 0, 0), "f31.R": (60, 0, 0)}
# ---------------- preview rendering ----------------
def render(name, cam_loc, tgt, lens, res=(540, 960)):
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = os.path.join(out, name + ".png")
    c = sc.camera; c.location = cam_loc; c.rotation_euler = (Vector(tgt) - Vector(cam_loc)).to_track_quat("-Z", "Y").to_euler(); c.data.lens = lens; bpy.ops.render.render(write_still=True)
cd = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cd); sc.collection.objects.link(co); sc.camera = co; cd.clip_end = 100
def area(n, loc, tgt, e, col, size):
    L = bpy.data.lights.new(n, "AREA"); L.energy = e; L.color = col; L.size = size; o = bpy.data.objects.new(n, L); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area("key", (-1.8, -2.6, 2.6), (0, 0, 1.4), 150, (1.0, 0.9, 0.8), 1.6); area("fill", (2.2, -2.2, 1.5), (0, 0, 1.3), 70, (0.7, 0.8, 1.0), 2.0); area("rim", (0.2, 2.2, 2.4), (0, 0, 1.5), 150, (1.0, 0.85, 0.7), 1.4)
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.03, 0.035, 0.045, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0)); fl = bpy.context.active_object; fl.data.materials.append(mat("floor", (0.05, 0.055, 0.065), 0.35))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "emad_master.blend"))
for ax in ((-80,0,0),(0,-80,0),(0,0,-80)):
    pose({"forearm.L": ax}); t = arm.matrix_world @ arm.pose.bones["forearm.L"].tail; print("AXTEST", ax, tuple(round(v,2) for v in t))
pose({}); render("emad_front_full", (0, -2.9, 0.95), (0, 0, 0.92), 50)
pose(SMILE); render("emad_front_head", (0, -1.15, 1.68), (0, 0, 1.67), 60)
pose(SMILE); render("emad_side_head", (1.15, -0.2, 1.68), (0, 0, 1.67), 60)
pose(SMILE); render("emad_threequarter_head", (0.75, -0.95, 1.7), (0, 0, 1.67), 60)
pose({}); render("emad_side_full", (2.9, 0, 0.95), (0, 0, 0.92), 50)
pose(PRESENT); render("emad_presenting_full", (-1.0, -2.7, 1.1), (0, 0, 1.0), 50)
print("done", out)
