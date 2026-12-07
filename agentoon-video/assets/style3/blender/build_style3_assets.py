"""Style 3 · Creator Growth Academy: office plates + physical cube sprites (Blender 5.3 bpy, Cycles CPU).
   /tmp/bpyenv/bin/python build_style3_assets.py -- <outdir> <labeldir> [--quick]
The approved Style 1 office is NOT rebuilt or edited: this script executes the approved office generator
(assets/office/blender/build_office_screens_lampfix.py, lamp already corrected so it does not touch the screen) up to its render calls,
then ONLY removes clutter from the desk (laptop, cup, books) to make room for the cubes. Walls, window, desk, chair, lamp, monitor, plant,
lighting and camera B are the approved ones. Outputs (1080x1920 unless noted):
  B_clear.png / B_clear_fg.png      camera B (front medium) plate + desk-front foreground
  A_clear.png / A_clear_fg.png      wide plate
  T_towers.png                      three-quarter overhead desk shot with the 3 finished towers modelled in 3D
  cube_<slug>.png                   transparent sprite of each cube rendered at its final tower slot from camera B
  slots.json                        pixel centre/size of every slot (camera B) + world coordinates"""
import bpy, os, sys, json, math
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
APPROVED = os.path.join(HERE, "..", "..", "office", "blender", "build_office_screens_lampfix.py")
OUT = sys.argv[sys.argv.index("--") + 1]; LAB = sys.argv[sys.argv.index("--") + 2]; QUICK = "--quick" in sys.argv; EXTRA = "--extra" in sys.argv
# --- 1. run the approved office up to (not including) its renders
src = open(APPROVED).read(); cut = src.index('shotq("S_A_wide"')
sys.argv = [sys.argv[0], "--", OUT] + (["--quick"] if QUICK else [])
g = {"__name__": "approved_office", "__file__": APPROVED}; exec(compile(src[:cut], APPROVED, "exec"), g)
bpy.ops.object  # noqa
sc, col_main, col_fg, mat, box, shot = g["sc"], g["col_main"], g["col_fg"], g["mat"], g["box"], g["shot"]
cam = g["cam"]
# --- 2. clear the desk (organise: remove laptop, cup, books). Everything else is untouched.
for n in ["lap_base", "lap_lid", "screen_lap", "cup", "coffee", "book0", "book1", "book2"]:
    o = bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o, do_unlink=True)
for o in list(bpy.data.objects):
    if o.name.startswith("lap_key"): bpy.data.objects.remove(o, do_unlink=True)

# --- 3. cube library
S = 0.13; BEV = 0.010; DESK_Z = 0.78; DEPTH = -0.2
TX = {"L": -0.30, "M": 0.0, "R": 0.30}
SLOTS = {  # slug: (tower, level)
    "post1": ("L", 0), "views": ("L", 1),
    "post2": ("M", 0), "teach1": ("M", 1), "followers": ("M", 2),
    "post3": ("R", 0), "teach2": ("R", 1), "story": ("R", 2), "buyers": ("R", 3)}
def slot_loc(slug): t, k = SLOTS[slug]; return (TX[t], DEPTH, DESK_Z + S / 2 + k * S)
def make_cube(slug, loc):
    from mathutils import Vector as V
    bpy.ops.mesh.primitive_cube_add(size=S, location=loc); o = bpy.context.active_object; o.name = "cube_" + slug
    b = o.modifiers.new("b", "BEVEL"); b.width = BEV; b.segments = 3
    for c in o.users_collection: c.objects.unlink(o)
    col_fg.objects.link(o)
    img = bpy.data.images.load(os.path.join(LAB, slug + ".png")); img.colorspace_settings.name = "sRGB"
    m = bpy.data.materials.new("m_" + slug); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; nt.links.new(tex.outputs["Color"], bs.inputs["Base Color"]); bs.inputs["Roughness"].default_value = 0.62
    o.data.materials.append(m)
    # UV: project the label on every face; only the -Y (camera) face is read by the camera
    bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=S); bpy.ops.object.mode_set(mode="OBJECT")
    o.rotation_euler = (0, 0, 0); return o
cubes = {s: make_cube(s, slot_loc(s)) for s in SLOTS}
# slight natural placement jitter would break "consistent dimensions"; cubes stay axis aligned.

# --- 4. slot coordinates from camera B
from bpy_extras.object_utils import world_to_camera_view
def camB():
    cam.location = (0.1, -2.4, 1.0); cam.rotation_euler = (Vector((0.15, 0.2, 1.55)) - Vector(cam.location)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 30; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 24
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((0.15, 0.2, 1.55)) - Vector(cam.location)).length; cam.data.dof.aperture_fstop = 2.8
def px(p): bpy.context.view_layer.update(); v = world_to_camera_view(sc, cam, Vector(p)); return [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1)]
camB(); sc.render.resolution_x, sc.render.resolution_y = (360, 640) if QUICK else (1350, 2400)
slots = {}
for s, (t, k) in SLOTS.items():
    c = slot_loc(s); lo = px((c[0] - S / 2, c[1] - S / 2, c[2] - S / 2)); hi = px((c[0] + S / 2, c[1] - S / 2, c[2] + S / 2))
    slots[s] = {"tower": t, "level": k, "world": list(c), "center": px((c[0], c[1] - S / 2, c[2])), "w": round(hi[0] - lo[0], 1), "h": round(lo[1] - hi[1], 1)}
json.dump({"cube_m": S, "desk_z": DESK_Z, "slots": slots, "towers_x": TX}, open(os.path.join(OUT, "slots.json"), "w"), indent=1)

# --- 5. plates with cubes hidden (cubes are animated in Remotion), camera B + A
def set_cubes(vis):
    for o in cubes.values(): o.hide_render = not vis
set_cubes(False)
def shot_named(name, loc, tgt, lens, fstop=None):
    shot(name, loc, tgt, lens, fstop)
if EXTRA:
    set_cubes(True); shot_named("A_towers", (0, -3.4, 1.0), (0, 0.4, 1.8), 24)
    HEIGHTS = {"L": 2, "M": 3, "R": 4}; ex = {}
    for nm, loc, tgt, lens in (("T", (0.0, -1.35, 2.45), (0.0, -0.2, 0.95), 26), ("A", (0, -3.4, 1.0), (0, 0.4, 1.8), 24)):
        cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 24; bpy.context.view_layer.update()
        ex[nm] = {t: {"top": px((TX[t], DEPTH - S / 2, DESK_Z + HEIGHTS[t] * S)), "base": px((TX[t], DEPTH - S / 2, DESK_Z)), "w": round(abs(px((TX[t] + S / 2, DEPTH - S / 2, DESK_Z))[0] - px((TX[t] - S / 2, DEPTH - S / 2, DESK_Z))[0]), 1)} for t in TX}
    json.dump(ex, open(os.path.join(OUT, "extra.json"), "w"), indent=1); print("extra done"); sys.exit(0)
shot_named("B_clear", (0.1, -2.4, 1.0), (0.15, 0.2, 1.55), 30, 2.8)
shot_named("A_clear", (0, -3.4, 1.0), (0, 0.4, 1.8), 24)

# --- 6. cube sprites at their final slots (camera B). Everything else is a holdout so only the cube remains.
camB(); sc.cycles.samples = 24 if QUICK else 48; sc.render.film_transparent = True
for o in list(col_main.objects) + list(col_fg.objects):
    if not o.name.startswith("cube_"): o.is_holdout = True
for s, o in cubes.items():
    set_cubes(False); o.hide_render = False; sc.render.filepath = os.path.join(OUT, f"cube_{s}.png"); bpy.ops.render.render(write_still=True)
for o in list(col_main.objects) + list(col_fg.objects): o.is_holdout = False

# --- 7. three-quarter overhead shot with the finished towers (3D, real cubes)
set_cubes(True); sc.render.film_transparent = False; sc.cycles.samples = 24 if QUICK else 56
shot_named("T_towers", (0.0, -1.35, 2.45), (0.0, -0.2, 0.95), 26, None)
print("style3 assets done")
