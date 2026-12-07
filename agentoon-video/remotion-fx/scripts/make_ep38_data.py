#!/usr/bin/env python3
"""Style 3 Episode 01 (repo ep38) data: narration timeline (frames, words, lip envelope), cube action schedule shared by Remotion and the SFX mix,
and cropped cube sprites (from the Blender renders) with their pixel placement.
Run from remotion-fx/:  python3 scripts/make_ep38_data.py"""
import json, os, glob
import numpy as np, soundfile as sf
from PIL import Image
FPS = 30
EP = "../episodes/38-style3-views-to-buyers/"; PL = "../assets/style3/plates/"; PUB = "public/ep38/"
os.makedirs(PUB + "cubes", exist_ok=True); os.makedirs("public/data", exist_ok=True)
t = json.load(open(EP + "audio/dialog_timing.json")); total = round((t["total"] + 0.2) * FPS)
lines = [{"id": l["id"], "scene": l["scene"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS)} for l in t["lines"]]
words = [{"w": w["w"], "line": w["line"], "s": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in t["words"]]
def lip(path):
    x, sr = sf.read(path, dtype="float32"); fps = 24; n = int(len(x) / sr * fps) + 1
    env = np.array([np.sqrt(np.mean(x[int(i * sr / fps):int((i + 1) * sr / fps)] ** 2) + 1e-12) for i in range(n)]); env = np.convolve(env, [.25, .5, .25], "same"); env = np.clip(env / (np.percentile(env, 98) + 1e-9), 0, 1)
    return {"fps": fps, "a": [round(float(v), 2) for v in env]}
# ---- cube actions (seconds). t0 hands start toward the cube, tg cube leaves its origin, tp contact at destination, t1 hands released.
# origin "bin" = below the desk edge (hidden by the desk front); origin "slot" = lifted from where it sits and shown to the camera.
A = [
 dict(slug="post1", origin="carry", t0=0.0, tg=0.0, tp=0.85, t1=1.25),
 dict(slug="post1", origin="slot", t0=4.30, tg=4.75, tp=7.00, t1=7.35, show=[5.05, 6.55]),
 dict(slug="views", origin="bin", t0=8.10, tg=9.60, tp=11.70, t1=12.05),
 dict(slug="post2", origin="bin", t0=14.00, tg=14.35, tp=15.75, t1=16.05),
 dict(slug="teach1", origin="bin", t0=16.25, tg=16.50, tp=17.90, t1=18.15),
 dict(slug="followers", origin="bin", t0=18.30, tg=18.60, tp=20.10, t1=20.40),
 dict(slug="post3", origin="bin", t0=20.55, tg=20.80, tp=22.00, t1=22.25),
 dict(slug="teach2", origin="bin", t0=22.35, tg=22.60, tp=23.70, t1=23.95),
 dict(slug="story", origin="bin", t0=24.10, tg=24.35, tp=25.70, t1=26.00),
 dict(slug="buyers", origin="bin", t0=29.20, tg=29.60, tp=31.90, t1=32.30),
]
TOWER_DONE = {"L": 11.70, "M": 20.10, "R": 31.90}
# ---- sprites: crop to alpha bbox, convert 1350x2400 render coords -> 1080x1920 plate coords
sl = json.load(open(PL + "slots.json")); sprites = {}
for f in sorted(glob.glob(PL + "cube_*.png")):
    slug = os.path.basename(f)[5:-4]; im = Image.open(f).convert("RGBA"); k = 1080 / im.width; bb = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    c = im.crop(bb); c.save(PUB + f"cubes/{slug}.png"); sprites[slug] = {"x": round(bb[0] * k, 1), "y": round(bb[1] * k, 1), "w": round((bb[2] - bb[0]) * k, 1), "h": round((bb[3] - bb[1]) * k, 1)}
for n in ["B_clear", "B_clear_fg", "A_clear", "A_clear_fg", "T_towers", "A_towers", "A_towers_fg"]:
    if os.path.exists(PL + n + ".png"): Image.open(PL + n + ".png").convert("RGBA").resize((1080, 1920), Image.LANCZOS).save(PUB + n + ".png")
json.dump({"fps": FPS, "frames": total, "lines": lines, "words": words, "lipA": lip(EP + "audio/speakerA.wav"), "actions": A, "towerDone": TOWER_DONE, "slots": sl["slots"], "sprites": sprites, "cube_m": sl["cube_m"]}, open("public/data/ep38-timeline.json", "w"))
json.dump({"actions": A, "towerDone": TOWER_DONE}, open(EP + "data/cube-actions.json", "w"), indent=1)
print("frames", total, "sprites", len(sprites))
