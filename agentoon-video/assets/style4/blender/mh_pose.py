"""Style 4 · Emad master v2 · poses, expressions and preview renders (stills + speaking/gesture frames).
Run: /tmp/bpyenv/bin/python mh_pose.py -- <outdir> still=<name> | anim=<n_frames>
Stills: front_neutral, front_smile, tq_smile, side, full_stand, full_present, full_alpha (transparent, for compositing with the robot), bg (empty set)
"""
import sys, math, json, numpy as np, bpy
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index("--") + 1]
ARGS = dict(a.split("=") for a in sys.argv[sys.argv.index("--") + 2:] if "=" in a)
bpy.ops.wm.open_mainfile(filepath=f"{OUT}/emad_v2_stage2.blend")
sc = bpy.context.scene; arm = bpy.data.objects["EmadRig"]; body = bpy.data.objects["EmadBody"]; cam = bpy.data.objects["cam"]
SAMPLES = int(ARGS.get("samples", 40)); sc.cycles.samples = SAMPLES; RES = float(ARGS.get("res", 1)); sc.render.resolution_x, sc.render.resolution_y = int(540 * RES), int(960 * RES)


def upd(): bpy.context.view_layer.update()


def aim(bname, dirv, amt=1.0):
    """Rotate pose bone about its head so its long axis points along dirv (armature space)."""
    pb = arm.pose.bones[bname]; upd(); M = pb.matrix.copy(); h = M.translation.copy(); y = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
    q = y.rotation_difference(Vector(dirv).normalized()); q = Quaternion_slerp(q, amt)
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()


def Quaternion_slerp(q, t):
    from mathutils import Quaternion
    return Quaternion((1, 0, 0, 0)).slerp(q, t)


def reset():
    for pb in arm.pose.bones: pb.rotation_mode = "QUATERNION"; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    upd()


def stand(g=0.0):
    """Relaxed standing: arms hang with a slight elbow bend; g = gesture blend for the right (character's) arm."""
    reset()
    for s, sg in (("L", 1), ("R", -1)):
        aim(f"upperarm01.{s}", (sg * 0.13, 0.02, -1.0)); aim(f"lowerarm01.{s}", (sg * 0.09, -0.16, -1.0))
    # head slightly lifted, shoulders relaxed
    aim("neck01", (0, -0.03, 1.0), 0.5)


def explain(t, w=1.0):
    """Right-hand explaining gesture (open palm lifted forward), t in [0,1] phase."""
    s = "R"; sg = -1
    lift = 0.5 + 0.5 * math.sin(2 * math.pi * t - math.pi / 2)
    aim(f"upperarm01.{s}", (sg * (0.30 + 0.1 * lift), -0.28 - 0.15 * lift, -0.92 + 0.2 * lift), w)
    aim(f"lowerarm01.{s}", (sg * (0.10 + 0.2 * lift), -0.95, 0.35 + 0.2 * lift), w)


def point():
    s = "R"; sg = -1
    aim(f"upperarm01.{s}", (sg * 0.35, -0.55, -0.35)); aim(f"lowerarm01.{s}", (sg * 0.28, -0.92, 0.18))


def look_at(target):
    """Eye tracking: both eye bones aim at a target point (armature space)."""
    for s in ("L", "R"):
        pb = arm.pose.bones["eye." + s]; upd(); h = pb.matrix.translation; aim("eye." + s, Vector(target) - h)


def expr(name, k=1.0):
    sk = body.data.shape_keys.key_blocks
    for b in sk:
        if b.name != "Basis": b.value = 0.0
    if name == "smile": sk["smile"].value = 1.0 * k; sk["cheek_up"].value = 0.5 * k; sk["brow_up_L"].value = 0.08 * k; sk["brow_up_R"].value = 0.08 * k
    elif name == "neutral": sk["lips_press"].value = 0.12; sk["smile"].value = 0.04
    elif name == "listen": sk["smile"].value = 0.15; sk["brow_in_up_L"].value = 0.25; sk["brow_in_up_R"].value = 0.25
    elif name == "think": sk["brow_up_L"].value = 0.35; sk["lips_press"].value = 0.3
    elif name == "speak": sk["smile"].value = 0.2; sk["mouth_open"].value = 0.35 * k


def vis(names, on):
    for o in bpy.data.objects:
        if o.name in names: o.hide_render = not on


def cam_to(loc, tgt, lens):
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens


def shot(path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)


H = body.dimensions.z
zt = 1.57
STILL = ARGS.get("still")
if STILL:
    if STILL == "front_neutral": stand(); expr("neutral"); cam_to((0, -1.25, zt), (0, 0, zt), 85)
    if STILL == "front_smile": stand(); expr("smile"); cam_to((0, -1.25, zt), (0, 0, zt), 85)
    if STILL == "tq_smile_r": stand(); expr("smile", 0.9); cam_to((0.66, -1.1, zt + 0.01), (0, 0, zt), 85)
    if STILL == "tq_neutral_r": stand(); expr("neutral"); cam_to((0.66, -1.1, zt + 0.01), (0, 0, zt), 85)
    if STILL == "tq_smile": stand(); expr("smile", 0.9); cam_to((-0.66, -1.1, zt + 0.01), (0, 0, zt), 85)
    if STILL == "tq_neutral": stand(); expr("neutral"); cam_to((-0.66, -1.1, zt + 0.01), (0, 0, zt), 85)
    if STILL == "side": stand(); expr("neutral"); cam_to((-1.25, 0, zt), (0, 0, zt), 85)
    if STILL in ("full_stand", "full_alpha"):
        stand(); expr("smile", 0.5); look_at((0, -3, zt)); cam_to((0, -5.2, 0.9), (0, 0, 0.9), 50)
    if STILL == "full_present": stand(); explain(0.25); expr("speak", 0.5); look_at((0, -3, zt)); cam_to((0, -5.2, 0.9), (0, 0, 0.9), 50)
    EC = ((0, -5.2, 0.9), (0, 0, 0.9), 50)
    if STILL == "e_idle": stand(); expr("neutral"); look_at((0, -3, zt)); cam_to(*EC)
    if STILL == "e_listen": stand(); expr("listen"); aim("head", (0.10, -0.06, 1.0), 0.6); look_at((1.2, -3, zt)); cam_to(*EC)
    if STILL == "e_talk": stand(); explain(0.25); expr("speak", 1.0); look_at((0.8, -3, zt)); cam_to(*EC)
    if STILL == "e_talk2": stand(); explain(0.75); expr("speak", 0.5); look_at((0.8, -3, zt)); cam_to(*EC)
    if STILL == "e_point": stand(); point(); expr("speak", 0.8); look_at((1.5, -3, zt)); cam_to(*EC)
    if STILL == "e_smile": stand(); expr("smile", 0.9); look_at((0, -3, zt)); cam_to(*EC)
    if STILL == "bg": cam_to((0, -5.2, 0.9), (0, 0, 0.9), 50)
    if STILL in ("full_alpha",) or STILL.startswith("e_"): sc.render.film_transparent = True
    if STILL.startswith("e_"):
        for o in bpy.data.objects:
            if o.name in ("backdrop", "floor"): o.hide_render = True
    if STILL == "bg":
        for o in bpy.data.objects:
            if o.name.startswith("Emad"): o.hide_render = True
    shot(f"{OUT}/p_{STILL}.png")
    if STILL in ("full_alpha", "full_stand", "bg"):
        # report where the feet and head land in the frame (for compositing the robot at matching scale)
        from bpy_extras.object_utils import world_to_camera_view as w2c
        for nm, p in (("feet", Vector((0, 0, 0))), ("head", Vector((0, 0, H)))):
            c = w2c(sc, cam, p); print("PROJ", nm, round(c.x * sc.render.resolution_x), round((1 - c.y) * sc.render.resolution_y))


ANIM = int(ARGS.get("anim", 0))
if ANIM:
    import os
    env = json.load(open(f"{OUT}/anim_env.json"))["env"]; FPS = 12; os.makedirs(f"{OUT}/anim", exist_ok=True)
    cam_to((0, -1.6, 1.3), (0, 0, 1.27), 50)
    for f in range(ANIM):
        t = f / FPS; stand()
        w = float(np.clip((t - 1.0) / 0.8, 0, 1)) * float(np.clip((9.4 - t) / 0.8, 0, 1))
        if w > 0: explain((t - 1.0) * 0.45, w)
        aim("head", (0.03 * math.sin(t * 1.7), -0.06 + 0.05 * math.sin(t * 3.1 + 1.0), 1.0), 0.6)
        look_at((0.15 * math.sin(t * 0.7), -2.0, 1.55))
        expr("speak", 0.0); sk = body.data.shape_keys.key_blocks
        e = env[min(f, len(env) - 1)]
        sk["mouth_open"].value = min(0.5, e * 0.62); sk["smile"].value = 0.18 + 0.12 * math.sin(t * 0.9) ** 2; sk["cheek_up"].value = 0.12
        bl = max(0.0, 1.0 - abs(t - 2.45) / 0.09, 1.0 - abs(t - 6.15) / 0.09); sk["blink_L"].value = bl; sk["blink_R"].value = bl
        if 3.2 < t < 3.9 or 7.4 < t < 8.1: sk["brow_up_L"].value = 0.35; sk["brow_up_R"].value = 0.35
        shot(f"{OUT}/anim/f_{f:04d}.png")
