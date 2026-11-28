"""Agentoon.ai Style 2 abstract technology studio (Blender 5.3 bpy, Cycles CPU). python build_studio.py -- <outdir>
Three distinct environments for Episode 32: S1_dark (black showroom, purple/blue light), S2_white (white editorial cyclorama, orange accent), S3_space (deep blue immersive 3D room)."""
import bpy, math, os, sys, random
from mathutils import Vector
out = sys.argv[sys.argv.index("--") + 1]; os.makedirs(out, exist_ok=True)
def srgb(c): return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 40
    sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.view_settings.view_transform = "Standard"; return sc
def mat(n, col, r=0.4, m=0.0, emit=0.0, ecol=None):
    mm = bpy.data.materials.new(n); mm.use_nodes = True; b = mm.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*srgb(col), 1); b.inputs["Roughness"].default_value = r; b.inputs["Metallic"].default_value = m
    if emit: b.inputs["Emission Color"].default_value = (*srgb(ecol or col), 1); b.inputs["Emission Strength"].default_value = emit
    return mm
def box(n, s, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = s; o.data.materials.append(m); return o
def cam(sc, loc, tgt, lens=28):
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(c); sc.camera = c; c.location = loc; c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); c.data.lens = lens; c.data.sensor_fit = "HORIZONTAL"; c.data.sensor_width = 24
def area(sc, n, loc, tgt, e, col, size):
    L = bpy.data.lights.new(n, "AREA"); L.energy = e; L.color = col; L.size = size; o = bpy.data.objects.new(n, L); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
def world(sc, col, s):
    w = bpy.data.worlds.new("W"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*col, 1); w.node_tree.nodes["Background"].inputs[1].default_value = s; sc.world = w
def render(sc, name): sc.render.filepath = os.path.join(out, name + ".png"); bpy.ops.render.render(write_still=True)
# ---- 1) dark showroom
sc = reset(); world(sc, (0.01, 0.01, 0.02), 0.2)
box("floor", (30, 30, 0.1), (0, 0, -0.05), mat("floor", (0.02, 0.02, 0.03), 0.12, 0.6)); box("back", (14, 0.2, 9), (0, 7, 4.4), mat("back", (0.015, 0.015, 0.025), 0.6))
for i in range(-6, 7): box(f"gl{i}", (0.03, 30, 0.01), (i * 1.2, 0, 0.005), mat("grid", (0.4, 0.3, 1), 0.3, 0, 2.0, (0.45, 0.3, 1)))
for j in range(0, 12): box(f"gh{j}", (30, 0.03, 0.01), (0, j * 1.2 - 2, 0.005), mat("grid2", (0.2, 0.5, 1), 0.3, 0, 1.6, (0.2, 0.5, 1)))
box("frame", (7, 0.08, 4.2), (0, 6.8, 3.6), mat("frm", (0.5, 0.35, 1), 0.2, 0, 3.0, (0.5, 0.35, 1))); box("inner", (6.6, 0.09, 3.8), (0, 6.78, 3.6), mat("in", (0.01, 0.01, 0.02), 0.5))
for k, (x, z, r) in enumerate([(-3.8, 2.2, 14), (3.9, 3.4, -16), (-4.4, 4.6, 9)]): box(f"card{k}", (1.6, 0.04, 1.0), (x, 5.2, z), mat("card", (0.1, 0.1, 0.16), 0.2, 0.2, 0.6, (0.35, 0.25, 0.9)), rot=(0, math.radians(r), 0))
area(sc, "k1", (-4, 0, 5), (0, 4, 1), 900, (0.5, 0.35, 1.0), 4); area(sc, "k2", (4, 1, 4), (0, 4, 1), 700, (0.2, 0.55, 1.0), 4); area(sc, "k3", (0, -2, 3), (0, 3, 1), 250, (1, 0.55, 0.3), 3)
cam(sc, (0, -5.5, 1.5), (0, 3.0, 2.2), 24); render(sc, "S1_dark")
# ---- 2) white editorial
sc = reset(); world(sc, (0.95, 0.95, 0.97), 1.0)
box("floor", (40, 40, 0.1), (0, 0, -0.05), mat("wf", (0.93, 0.93, 0.95), 0.35)); box("back", (30, 0.2, 14), (0, 8, 6), mat("wb", (0.96, 0.96, 0.98), 0.9))
box("bar", (0.12, 0.05, 6), (-4.5, 7.8, 3), mat("or", (1, 0.45, 0.12), 0.4, 0, 1.2, (1, 0.45, 0.12))); box("bar2", (5, 0.05, 0.1), (-2, 7.8, 0.4), mat("or2", (1, 0.45, 0.12), 0.4, 0, 1.2, (1, 0.45, 0.12)))
for k, (x, z, r) in enumerate([(3.6, 3.2, -12), (-3.2, 4.4, 10)]): box(f"sheet{k}", (1.8, 0.03, 1.2), (x, 7.2, z), mat("sheet", (1, 1, 1), 0.6), rot=(0, math.radians(r), 0))
area(sc, "k1", (-3, -2, 6), (0, 4, 1), 900, (1, 1, 1), 6); area(sc, "k2", (4, 0, 4), (0, 4, 1), 400, (1, 0.9, 0.8), 5)
cam(sc, (0, -5.5, 1.5), (0, 3.0, 2.2), 24); render(sc, "S2_white")
# ---- 3) deep space 3D room
sc = reset(); world(sc, (0.01, 0.015, 0.05), 0.4)
box("floor", (40, 40, 0.1), (0, 0, -0.05), mat("sf", (0.01, 0.02, 0.06), 0.1, 0.7))
random.seed(7)
for i in range(26):
    x = random.uniform(-6, 6); y = random.uniform(2, 14); z = random.uniform(0.3, 7); s = random.uniform(0.15, 0.5); c = random.choice([(0.2, 0.6, 1), (0.6, 0.3, 1), (0.1, 0.9, 0.9)])
    box(f"cube{i}", (s, s, s), (x, y, z), mat(f"cm{i}", c, 0.2, 0.3, 1.5, c), rot=(random.random() * 3, random.random() * 3, random.random() * 3))
bpy.ops.mesh.primitive_torus_add(location=(0, 9, 3.6), rotation=(math.radians(90), 0, 0), major_radius=3.2, minor_radius=0.06); ring = bpy.context.active_object; ring.data.materials.append(mat("ring", (0.3, 0.6, 1), 0.2, 0, 4, (0.3, 0.6, 1)))
bpy.ops.mesh.primitive_uv_sphere_add(location=(0, 9, 3.6), radius=0.9); sp = bpy.context.active_object; sp.data.materials.append(mat("orb", (0.4, 0.3, 1), 0.15, 0.4, 1.0, (0.4, 0.3, 1))); bpy.ops.object.shade_smooth()
area(sc, "k1", (-4, 0, 5), (0, 6, 2), 800, (0.3, 0.5, 1.0), 4); area(sc, "k2", (4, 2, 4), (0, 6, 2), 700, (0.6, 0.3, 1.0), 4)
cam(sc, (0, -5.5, 1.5), (0, 3.0, 2.4), 24); render(sc, "S3_space")
