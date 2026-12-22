"""DAYLIGHT VARIANT (Class 05, 2026-12-22) of build_office_screens_lampfix.py: the SAME office geometry, camera set and screen planes; only the lighting is changed to a sunny Dubai morning (warm sun lamp through the window opening with mullion shadows, bright sky fill, lamp dimmed). Renders the plate + fg only (glass masks and screen quads are geometry-based and are reused from the night set). Agentoon.ai creator's office (Blender 5.3 bpy, Cycles CPU). python build_office.py <outdir> [--quick]
Renders plates: A_wide, B_medium (opaque) and A_fg, B_fg (desk-front + laptop + items, transparent) so 2D characters can sit between plate and fg."""
import bpy, math, os, random, sys
from mathutils import Vector
out = sys.argv[sys.argv.index("--") + 1]; quick = "--quick" in sys.argv; EV = True; os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def srgb(c): return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
def mat(n, col, r=0.5, m=0.0, emit=0.0, ecol=None):
    mm = bpy.data.materials.new(n); mm.use_nodes = True; b = mm.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*srgb(col), 1); b.inputs["Roughness"].default_value = r; b.inputs["Metallic"].default_value = m
    if emit: b.inputs["Emission Color"].default_value = (*srgb(ecol or col), 1); b.inputs["Emission Strength"].default_value = emit
    return mm
M = dict(wood=mat("wood", (0.42, 0.24, 0.12), 0.45), darkwood=mat("darkwood", (0.22, 0.12, 0.07), 0.5), wall=mat("wall", (0.55, 0.57, 0.62), 0.9), floor=mat("floor", (0.18, 0.13, 0.1), 0.7), metal=mat("metal", (0.7, 0.72, 0.76), 0.3, 0.9), dark=mat("dark", (0.04, 0.04, 0.05), 0.4),
         chair=mat("chair", (0.12, 0.14, 0.2), 0.7), cup=mat("cup", (0.95, 0.95, 0.92), 0.3), coffee=mat("coffee", (0.15, 0.08, 0.04), 0.2), plant=mat("plant", (0.12, 0.4, 0.18), 0.7), pot=mat("pot", (0.75, 0.45, 0.3), 0.6),
         screen=mat("screen", (0.02, 0.03, 0.05), 0.2, 0, 0.6, (0.12, 0.2, 0.35)), lamp=mat("lamp", (1, 0.8, 0.5), 0.3, 0, 6.0), glass=mat("glass", (0.7, 0.85, 1.0), 0.02))
col_main = bpy.data.collections.new("main"); col_fg = bpy.data.collections.new("fg"); sc.collection.children.link(col_main); sc.collection.children.link(col_fg)
def box(n, s, loc, m, bev=0.01, fg=False, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = s; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 2
    for c in o.users_collection: c.objects.unlink(o)
    (col_fg if fg else col_main).objects.link(o); return o
def cyl(n, r, d, loc, m, fg=False, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    for c in o.users_collection: c.objects.unlink(o)
    (col_fg if fg else col_main).objects.link(o); return o
# room
box("floor", (8, 9, 0.1), (0, 1.5, -0.05), M["floor"], 0); box("wall_back", (8, 0.2, 3.6), (0, 3.3, 1.8), M["wall"], 0); box("ceiling", (8, 9, 0.1), (0, 1.5, 3.65), mat("ceil", (0.12, 0.12, 0.15), 0.9), 0); box("wall_L", (0.2, 9, 3.6), (-3.2, 1.5, 1.8), M["wall"], 0); box("wall_R", (0.2, 9, 3.6), (3.2, 1.5, 1.8), M["wall"], 0)
# window opening: cut visually by placing glass + frames in front of a bright skyline plane; back wall has a hole made by 4 boxes instead
bpy.data.objects["wall_back"].location = (0, 3.3, -10)  # hide solid wall, rebuild with window hole
for n, s, l in (("wb_bot", (8, 0.2, 0.9), (0, 3.3, 0.45)), ("wb_top", (8, 0.2, 0.5), (0, 3.3, 3.35)), ("wb_l", (1.4, 0.2, 2.2), (-3.3, 3.3, 2.0)), ("wb_r", (1.4, 0.2, 2.2), (3.3, 3.3, 2.0))): box(n, s, l, M["wall"], 0)
for n, s, l in (("mull1", (0.06, 0.12, 2.2), (-1.0, 3.3, 2.0)), ("mull2", (0.06, 0.12, 2.2), (1.0, 3.3, 2.0)), ("mullH", (4.2, 0.12, 0.06), (0, 3.3, 2.4))): box(n, s, l, M["darkwood"], 0)
# sky + skyline
sky = mat("sky", (0.55, 0.72, 1.0), 1, 0, 1.6, (0.8, 0.88, 1.0)); box("sky", (400, 0.1, 160), (0, 160, 40), sky, 0)
random.seed(4)
for i in range(26):
    x = random.uniform(-60, 60); w = random.uniform(5, 9); h = random.uniform(14, 34); y = random.uniform(50, 100)
    b = box(f"bld{i}", (w, w, h), (x, y, h / 2 - 8), mat(f"bm{i}", (0.18, 0.22, 0.3), 0.6), 0)
    wm = mat(f"win{i}", (0.2, 0.22, 0.3), 0.4, 0, 1.2, (1.0, 0.8, 0.5)); b.data.materials.append(wm)
for _o in bpy.data.objects:
    if _o.name == 'sky' or _o.name.startswith('bld'): _o.visible_shadow = False   # the distant sky plane and towers must not block the sun lamp
# desk
box("desk_top", (2.4, 1.0, 0.06), (0, 0, 0.75), M["wood"], 0.012, fg=True); box("desk_front", (2.4, 0.04, 0.7), (0, -0.46, 0.38), M["darkwood"], 0.01, fg=True)
for sx in (-1, 1): box("desk_leg", (0.06, 0.9, 0.72), (sx * 1.15, 0, 0.36), M["darkwood"], 0.01, fg=True)
box("desk_top_front_edge", (2.4, 0.04, 0.06), (0, -0.5, 0.75), M["wood"], 0.012, fg=True)
# chair behind desk
box("seat", (0.62, 0.6, 0.1), (0, 1.0, 0.52), M["chair"], 0.04); box("chair_back", (0.62, 0.1, 0.8), (0, 1.32, 0.95), M["chair"], 0.04); cyl("chair_post", 0.04, 0.45, (0, 1.0, 0.27), M["metal"])
for k in range(5): a = k * 2 * math.pi / 5; box("wheel", (0.3, 0.05, 0.04), (0.15 * math.cos(a), 1.0 + 0.15 * math.sin(a), 0.05), M["metal"], 0, rot=(0, 0, a))
# --- Episode 05 upgrade: SAME office, but laptop + left desktop monitor now face the audience and carry real screen planes ---
SCREENS = {}
def rotz_about(o, pivot, ang):
    from mathutils import Matrix
    R = Matrix.Rotation(ang, 3, "Z"); o.location = Vector(pivot) + R @ (o.location - Vector(pivot)); o.rotation_euler.z += ang
def screen_plane(name, center, w, h, tilt, yaw, pivot):
    """4-corner emissive quad on the camera side; corners kept for projection (TL, TR, BR, BL as seen from the camera)."""
    from mathutils import Matrix
    Rx = Matrix.Rotation(tilt, 3, "X"); Rz = Matrix.Rotation(yaw, 3, "Z")
    loc = [(-w/2, 0, h/2), (w/2, 0, h/2), (w/2, 0, -h/2), (-w/2, 0, -h/2)]
    pts = []
    for p in loc:
        v = Vector(center) + Vector(p) @ Matrix.Identity(3); v = Vector(center) + Rx @ Vector(p); v = Vector(pivot) + Rz @ (v - Vector(pivot)); pts.append(v)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in pts], [], [(0, 1, 2, 3)]); me.update(); o = bpy.data.objects.new(name, me); col_fg.objects.link(o)
    mm = mat("scr_" + name, (0.02, 0.03, 0.06), 0.25, 0, 1.6, (0.22, 0.34, 0.75)); o.data.materials.append(mm); SCREENS[name] = pts; return o
# laptop: base toward camera, lid behind it, screen facing the audience
lyaw = math.radians(7); lpiv = (-0.25, 0.0, 0.8)
b1 = box("lap_base", (0.36, 0.25, 0.02), (-0.25, -0.08, 0.79), M["metal"], 0.006, fg=True); rotz_about(b1, lpiv, lyaw)
hinge_y = 0.045; lt = math.radians(-12); lc = (-0.25, hinge_y + 0.12 * math.sin(math.radians(12)) + 0.008, 0.80 + 0.12 * math.cos(math.radians(12)))
b2 = box("lap_lid", (0.36, 0.012, 0.24), lc, M["dark"], 0.006, fg=True, rot=(lt, 0, 0)); rotz_about(b2, lpiv, lyaw)
nrm = Vector((0, -1, 0)); nrm.rotate(__import__("mathutils").Euler((lt, 0, 0))); lsc = Vector(lc) + nrm * 0.0075
screen_plane("screen_lap", lsc, 0.33, 0.21, lt, lyaw, lpiv)
for i in range(3): box(f"lap_key{i}", (0.30, 0.04, 0.004), (-0.25, -0.12 - 0.0 + i * 0.0, 0.802), mat("key", (0.12, 0.13, 0.16), 0.5), 0, fg=True) if False else None
# left desktop monitor: turned toward the audience, 27-inch class, same footprint and position
myaw = math.radians(15); mpiv = (-0.9, 0.25, 0.8)
m1 = box("mon_stand", (0.05, 0.05, 0.2), (-0.9, 0.25, 0.88), M["metal"], 0.005, fg=True); rotz_about(m1, mpiv, myaw)
m2 = box("mon_base", (0.28, 0.2, 0.015), (-0.9, 0.25, 0.78), M["metal"], 0.005, fg=True); rotz_about(m2, mpiv, myaw)
mt = math.radians(-4); mc = (-0.9, 0.2, 1.1)
m3 = box("mon_body", (0.64, 0.025, 0.39), mc, M["dark"], 0.01, fg=True, rot=(mt, 0, 0)); rotz_about(m3, mpiv, myaw)
mn = Vector((0, -1, 0)); mn.rotate(__import__("mathutils").Euler((mt, 0, 0))); msc = Vector(mc) + mn * 0.0135
screen_plane("screen_mon", msc, 0.60, 0.345, mt, myaw, mpiv)
# lamp, cup, plant, books
LDX, LDY = float(os.environ.get("LDX", "-0.01")), float(os.environ.get("LDY", "-0.31"))  # EP06 correction: lamp translation only (original model untouched)
cyl("lamp_base", 0.08, 0.02, (-1.1 + LDX, -0.1 + LDY, 0.79), M["metal"], fg=True); cyl("lamp_arm", 0.012, 0.45, (-1.1 + LDX, -0.1 + LDY, 1.02), M["metal"], fg=True); cyl("lamp_head", 0.07, 0.1, (-1.04 + LDX, -0.14 + LDY, 1.26), M["lamp"], fg=True, rot=(math.radians(35), 0, 0))
cyl("cup", 0.045, 0.09, (0.25, -0.2, 0.82), M["cup"], fg=True); cyl("coffee", 0.04, 0.005, (0.25, -0.2, 0.865), M["coffee"], fg=True)
cyl("pot", 0.1, 0.16, (1.0, 0.25, 0.86), M["pot"], fg=True); cyl("plant", 0.12, 0.25, (1.0, 0.25, 1.05), M["plant"], fg=True)
for i in range(3): box(f"book{i}", (0.2, 0.15, 0.03), (0.95, -0.15, 0.80 + i * 0.03), mat(f"bk{i}", (0.5 - 0.1 * i, 0.2 + 0.2 * i, 0.3 + 0.1 * i), 0.6), 0.004, fg=True)
# lights
def area(n, loc, tgt, e, col, size):
    L = bpy.data.lights.new(n, "AREA"); L.energy = e; L.color = col; L.size = size; o = bpy.data.objects.new(n, L); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area("window_key", (0, 3.0, 2.2), (0, 0, 1.0), float(os.environ.get("WKEY", "240")), (1.0, 0.95, 0.86), 4.0); area("fill", (0, -3, 2.5), (0, 0.5, 1), 60, (1.0, 0.95, 0.88), 4.0)
sp = bpy.data.lights.new("lamp", "SPOT"); sp.energy = 700; sp.color = (1, 0.7, 0.4); sp.spot_size = math.radians(70); o = bpy.data.objects.new("lamp", sp); o.location = (-1.04 + LDX, -0.14 + LDY, 1.25); sc.collection.objects.link(o); o.rotation_euler = (math.radians(120), 0, 0)
if EV:
    pl = bpy.data.lights.new("deskwarm", "POINT"); pl.energy = 60; pl.color = (1, 0.7, 0.4); pl.shadow_soft_size = 0.3; po = bpy.data.objects.new("deskwarm", pl); po.location = (-0.35, -0.2, 1.45); sc.collection.objects.link(po)
w = bpy.data.worlds.new("W"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("WORLDE", "0.6")); w.node_tree.nodes["Background"].inputs[0].default_value = (0.85, 0.9, 1.0, 1); sc.world = w
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = float(os.environ.get("SUNE", "6.5")); sun.color = (1.0, 0.93, 0.8); sun.angle = math.radians(1.6); so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so)
so.rotation_euler = Vector(tuple(float(v) for v in os.environ.get("SUNDIR", "0.30,-0.90,-0.33").split(","))).normalized().to_track_quat("-Z", "Y").to_euler()
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 24 if quick else 40; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "Standard"
W, H = (360, 640) if quick else (1080, 1920); sc.render.resolution_x = W; sc.render.resolution_y = H
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, loc, tgt, lens, fstop=None):
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 24
    if fstop: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length; cam.data.dof.aperture_fstop = fstop
    else: cam.data.dof.use_dof = False
    sc.render.film_transparent = False
    for o in list(col_main.objects) + list(col_fg.objects): o.is_holdout = False
    sc.render.filepath = os.path.join(out, f"{name}.png"); bpy.ops.render.render(write_still=True)
    sc.render.film_transparent = True
    for o in col_main.objects: o.is_holdout = True
    sc.render.filepath = os.path.join(out, f"{name}_fg.png"); bpy.ops.render.render(write_still=True)
    for o in col_main.objects: o.is_holdout = False
import json
from bpy_extras.object_utils import world_to_camera_view
QUADS = {}
def quads(name):
    out = {}
    for sn, pts in SCREENS.items():
        out[sn] = [[round(world_to_camera_view(sc, cam, p).x * 1080, 1), round((1 - world_to_camera_view(sc, cam, p).y) * 1920, 1)] for p in pts]
    f_px = cam.data.lens / cam.data.sensor_width * 1080
    QUADS[name] = {"screens": out, "f_px": f_px, "cam": list(cam.location)}
ONLY = [s for s in os.environ.get("ONLY", "").split(",") if s]; MASK = os.environ.get("MASK") == "1"
def shotmask(name, loc, tgt, lens, fstop=None):
    """Alpha mask of the window glass: everything in the scene is a holdout, an emissive plane just behind the window hole is the only visible thing."""
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 24
    if fstop: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length; cam.data.dof.aperture_fstop = fstop
    else: cam.data.dof.use_dof = False
    if "glass_mask" not in bpy.data.objects:
        pm = bpy.data.materials.new("gm"); pm.use_nodes = True; nt = pm.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]; e = nt.nodes.new("ShaderNodeEmission"); o_ = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o_.inputs[0])
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 3.5, 2.0), rotation=(math.radians(90), 0, 0)); gp = bpy.context.active_object; gp.name = "glass_mask"; gp.scale = (5.4, 2.4, 1); gp.data.materials.append(pm)
    for o_ in list(col_main.objects) + list(col_fg.objects): o_.is_holdout = True
    bpy.data.objects["glass_mask"].is_holdout = False
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.cycles.samples = 24
    sc.render.filepath = os.path.join(out, f"{name}_glass.png"); bpy.ops.render.render(write_still=True)
def shotq(name, loc, tgt, lens, fstop=None):
    if ONLY and name not in ONLY: return
    if MASK: shotmask(name, loc, tgt, lens, fstop); return
    shot(name, loc, tgt, lens, fstop); quads(name)
shotq("S_A_wide", (0, -3.4, 1.0), (0, 0.4, 1.8), 24)
shotq("S_B_medium", (0.1, -2.4, 1.0), (0.15, 0.2, 1.55), 30, 2.8)
box("door_fL", (0.12, 0.08, 2.2), (-3.1, 0.65, 1.1), M["darkwood"], 0.005); box("door_fR", (0.12, 0.08, 2.2), (-3.1, 1.85, 1.1), M["darkwood"], 0.005); box("door_fT", (0.12, 1.28, 0.08), (-3.1, 1.25, 2.2), M["darkwood"], 0.005)
box("door_panel", (0.05, 1.1, 2.1), (-3.1, 1.2, 1.05), mat("door", (0.55, 0.22, 0.08), 0.5), 0.005); box("door_knob", (0.1, 0.06, 0.06), (-3.05, 0.78, 1.05), M["metal"], 0.01)
shotq("S_C_door", (2.2, -3.0, 1.15), (-1.4, 1.2, 1.0), 24)
shotq("S_M_monitor", (-0.15, -1.75, 1.18), (-0.88, 0.25, 1.08), 50, 4.0)
shotq("S_L_laptop", (0.05, -1.45, 1.12), (-0.25, 0.07, 0.93), 50, 4.0)
json.dump(QUADS, open(os.path.join(out, "screen_quads_day.json"), "w"), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "office_day.blend"))
