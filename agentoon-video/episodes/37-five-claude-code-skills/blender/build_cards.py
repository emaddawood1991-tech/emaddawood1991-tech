"""EP37 (Style 2 'Skill Universe'): 3D skill-card sprites, Blender 5.3 (bpy, headless, Cycles CPU).
Renders transparent RGBA PNGs: card_{founder,napkin,ponytail,mem,design,dim}.png  (480x640).
Run: /tmp/bpyenv/bin/python blender/build_cards.py [samples]   -> remotion-fx/public/ep37/cards/ and blender/ep37_cards.blend (last card)"""
import bpy, os, sys, math
SAMPLES = int(sys.argv[1]) if len(sys.argv) > 1 else 48
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../remotion-fx/public/ep37/cards')); os.makedirs(OUT, exist_ok=True)
CARDS = {"founder": (1.0, 0.78, 0.34), "napkin": (0.94, 0.90, 0.80), "ponytail": (0.2, 1.0, 0.54), "mem": (0.61, 0.55, 1.0), "design": (1.0, 0.44, 0.66), "dim": (0.28, 0.32, 0.36)}
def mat(n, c, metal=0.0, rough=0.35, emit=None, es=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
def box(loc, sz, m, bv=0.05):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = sz; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    md = o.modifiers.new('b', 'BEVEL'); md.width = bv; md.segments = 5; return o
def build(name, col):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.resolution_x = 480; sc.render.resolution_y = 640; sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.025, 0.03, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
    dim = name == "dim"
    body = mat('body', (0.035, 0.05, 0.06), 0.2, 0.3); rim = mat('rim', col, 0.1, 0.25, col, 0.5 if dim else 1.1); face = mat('face', tuple(c * 0.12 for c in col), 0.0, 0.4)
    chip = mat('chip', col, 0.0, 0.3, col, 0.3 if dim else 0.7)
    box((0, 0, 0), (1.5, 2.0, 0.12), body, 0.12)            # slab
    box((0, 0, 0.1), (1.34, 1.84, 0.03), face, 0.03)          # inset face
    box((0, 1.78, 0.12), (1.34, 0.05, 0.04), rim, 0.02)      # top glow edge
    box((0, -1.78, 0.12), (1.34, 0.05, 0.04), rim, 0.02)     # bottom glow edge
    box((-0.7, 1.2, 0.14), (0.38, 0.38, 0.035), chip, 0.06)  # icon block
    for i, wd in enumerate((1.0, 0.8, 0.9)): box((0.0 - (1.2 - wd) / 2, 0.2 - i * 0.32, 0.14), (wd * 0.5 * 1.15, 0.07, 0.03), chip if i == 0 else rim, 0.02)
    box((0.1, -1.1, 0.14), (1.0, 0.3, 0.035), chip, 0.08)   # button bar
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 4.6; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co
    co.location = (0, 0, 8); co.rotation_euler = (0, 0, 0)
    for loc, e, c in (((3, 3, 5), 220, (1, 1, 1)), ((-4, -2, 4), 110, (0.6, 0.8, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 4; l.color = c; lo = bpy.data.objects.new('l', l); lo.location = loc; bpy.context.collection.objects.link(lo)
        lo.rotation_euler = (math.radians(20), math.radians(15), 0)
    sc.render.filepath = os.path.join(OUT, f"card_{name}.png"); bpy.ops.render.render(write_still=True)
for n, c in CARDS.items(): build(n, c); print("rendered", n)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'ep37_cards.blend'))
