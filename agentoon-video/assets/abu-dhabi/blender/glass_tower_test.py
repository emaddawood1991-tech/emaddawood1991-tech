"""
Style 4 V3 · architecture material test (Blender 5.3, Cycles CPU, AgX).
A detailed glass-curtain-wall OFFICE TOWER with fins, slab lines, podium, copper trim and waterfront.
THIS IS A MATERIAL/LIGHTING TEST, NOT A SPECIFIC REAL BUILDING: no footprint, drawings or textures of any real tower were available.
Usage: python glass_tower_test.py -- <out_dir> <shot: facade|daylight|golden> [samples] [w h]
"""
import bpy, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]; SHOT = argv[1]; SPP = int(argv[2]) if len(argv) > 2 else 48
RW, RH = (int(argv[3]), int(argv[4])) if len(argv) > 4 else (540, 960)
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8; sc.cycles.glossy_bounces = 6; sc.cycles.transmission_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = RW, RH
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.film_transparent = False
sc.view_settings.exposure = -3.2 if SHOT != "golden" else -2.6

def mat(name, base, rough=0.5, metal=0.0, coat=0.0, trans=0.0, ior=1.45, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["IOR"].default_value = ior
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    if "Transmission Weight" in b.inputs: b.inputs["Transmission Weight"].default_value = trans
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    return m

def box(name, size, loc, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 2
    o.data.materials.append(m); return o

def noise_bump(m, scale, strength):
    t = m.node_tree; n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 8
    bm = t.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = strength
    t.links.new(n.outputs["Fac"], bm.inputs["Height"]); t.links.new(bm.outputs["Normal"], t.nodes["Principled BSDF"].inputs["Normal"])

# ---- materials
glass = mat("CurtainGlass", (0.05, 0.10, 0.14), rough=0.03, metal=0.0, coat=0.6, trans=0.0, ior=1.52)  # dark tinted spandrel-style glass with strong Fresnel
glass2 = mat("GlassLight", (0.15, 0.22, 0.27), rough=0.04, coat=0.4)
alu = mat("BrushedAluminium", (0.78, 0.80, 0.82), rough=0.32, metal=1.0)
copper = mat("CopperTrim", (0.85, 0.50, 0.28), rough=0.28, metal=1.0)
concrete = mat("Concrete", (0.55, 0.53, 0.50), rough=0.85); noise_bump(concrete, 220, 0.25)
stone = mat("Stone", (0.70, 0.62, 0.50), rough=0.7); noise_bump(stone, 90, 0.15)
asphalt = mat("Asphalt", (0.07, 0.07, 0.075), rough=0.9); noise_bump(asphalt, 400, 0.3)
water = mat("Water", (0.02, 0.18, 0.22), rough=0.04, trans=0.0); noise_bump(water, 18, 0.12)
sand = mat("Sand", (0.62, 0.50, 0.34), rough=0.95); noise_bump(sand, 300, 0.2)
glow = mat("Interior", (1, 0.7, 0.4), rough=0.5, emit=(1.0, 0.62, 0.3), strength=2.5)

# ---- ground, water, promenade, road
box("Sand", (400, 240, 1), (0, 60, -0.5), sand)
box("Water", (500, 300, 1), (0, -230, -1.2), water)
box("Promenade", (260, 16, 0.6), (0, -45, 0.0), stone, 0.1)
box("Road", (260, 14, 0.4), (0, 35, -0.1), asphalt)
for i in range(-12, 13):
    box("Mark", (4, 0.25, 0.42), (i * 10, 35, 0.12), mat("Paint", (0.9, 0.9, 0.85), rough=0.6))
for i in range(-6, 7):  # street lights
    box("Pole", (0.25, 0.25, 9), (i * 20, 27, 4.5), alu); box("Arm", (3, 0.18, 0.18), (i * 20 + 1.3, 27, 9), alu)

# ---- tower: podium + shaft with curtain wall, fins, slab lines, copper reveal, lit top
W, D, H, PODH = 44, 30, 165, 14
box("Podium", (W + 22, D + 16, PODH), (0, 0, PODH / 2), concrete, 0.2)
box("PodiumGlass", (W + 22.2, D + 16.2, PODH - 3), (0, 0, PODH / 2 + 0.6), glass2, 0.1)
box("PodiumRoof", (W + 24, D + 18, 0.6), (0, 0, PODH + 0.3), stone)
box("Shaft", (W, D, H), (0, 0, PODH + H / 2), glass, 0.5)
box("Core", (W * 0.28, D * 0.5, H + 8), (W * 0.2, 0, PODH + H / 2), mat("CoreFacade", (0.55, 0.30, 0.16), rough=0.35, metal=0.9), 0.2)  # copper-toned core, visible as accent
for face, (sx, sy, ox, oy, nrot) in enumerate([(W, 0.35, 0, -D / 2 - 0.2, 0), (W, 0.35, 0, D / 2 + 0.2, 0), (0.35, D, -W / 2 - 0.2, 0, 0), (0.35, D, W / 2 + 0.2, 0, 0)]):
    n = int((sx if sy < 1 else sy) / 1.5)
    fin = box(f"Fin{face}", (0.28 if sy < 1 else 0.7, 0.7 if sy < 1 else 0.28, H), (ox - (sx / 2 - 0.5 if sy < 1 else 0), oy - (0 if sy < 1 else sy / 2 - 0.5), PODH + H / 2), alu)
    md = fin.modifiers.new("arr", "ARRAY"); md.count = n; md.use_relative_offset = False; md.use_constant_offset = True
    md.constant_offset_displace = (1.5, 0, 0) if sy < 1 else (0, 1.5, 0)
# slab lines
for k in range(1, int(H / 4)):
    z = PODH + k * 4
    box("Slab", (W + 0.9, D + 0.9, 0.22), (0, 0, z), alu)
box("CopperBand", (W + 1.2, D + 1.2, 1.1), (0, 0, PODH + 0.8), copper, 0.15)
box("CopperBandTop", (W + 1.2, D + 1.2, 1.1), (0, 0, PODH + H - 0.4), copper, 0.15)
box("Crown", (W * 0.7, D * 0.7, 6), (0, 0, PODH + H + 3), glow)
# neighbouring towers (distance and reflections)
import random; random.seed(7)
for i, (x, y, w, d, h) in enumerate([(-95, 40, 30, 24, 120), (-140, 10, 28, 22, 95), (95, 45, 32, 26, 135), (150, 20, 26, 22, 85), (-55, 90, 30, 24, 150), (60, 100, 34, 26, 175)]):
    box(f"Nb{i}", (w, d, h), (x, y, h / 2), mat(f"NbG{i}", (0.07, 0.11, 0.15), rough=0.05, coat=0.5), 0.4)
    for k in range(1, int(h / 4)): box("NbSlab", (w + 0.5, d + 0.5, 0.18), (x, y, k * 4), alu)

# ---- sky + sun
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree
sky = nt.nodes.new("ShaderNodeTexSky"); sky.sky_type = "MULTIPLE_SCATTERING"
bg = nt.nodes["Background"]; nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
if SHOT == "golden":
    sky.sun_elevation = math.radians(7); sky.sun_rotation = math.radians(250); sky.altitude = 0; sky.air_density = 1.6; sky.aerosol_density = 2.0; bg.inputs["Strength"].default_value = 0.9
else:
    sky.sun_elevation = math.radians(48); sky.sun_rotation = math.radians(230); sky.air_density = 1.0; sky.aerosol_density = 0.8; bg.inputs["Strength"].default_value = 1.0

# ---- camera
cam = bpy.data.cameras.new("C"); co = bpy.data.objects.new("C", cam); sc.collection.objects.link(co) if hasattr(sc, "collection") else None
sc.camera = co
def look(loc, tgt, lens):
    co.location = loc; cam.lens = lens; cam.sensor_width = 36; cam.clip_end = 5000
    d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
if SHOT == "facade":
    look((-22, -30, 10), (6, 0, 52), 34)
elif SHOT == "daylight":
    look((-70, -75, 4), (10, 0, 60), 22)
else:
    look((130, -210, 140), (0, 10, 70), 40)
sc.render.filepath = os.path.join(OUT, f"{SHOT}.png")
bpy.ops.render.render(write_still=True)
print("DONE", sc.render.filepath)
