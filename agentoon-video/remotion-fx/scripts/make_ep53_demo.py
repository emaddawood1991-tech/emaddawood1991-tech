#!/usr/bin/env python3
"""Episode 53 STAND-IN data (clearly labelled DEMO in the video). A kinematic simulation of a 3-rep push press (side view) -> 33-landmark array ->
the SAME analyze() that runs on real clips (kit/py/lift_analysis.py). NOT a real workout, NOT a measurement of any person.
When the owner's real clip arrives: run lift_analysis.py on it and write the same JSON schema with source="clip" (see make_ep53_clip.py note in PLAN.md)."""
import sys, json, math, numpy as np
sys.path.insert(0, "../kit/py")
from lift_analysis import analyze
FPS, W, H, T = 30, 720, 900, 450
U = 640.0; GY = 850.0; CX = 340.0                      # px per body-height-ish unit, ground line, x of the ankle
Ls = Lt = 0.25; Lto = 0.30; La = 0.17; Lf = 0.15
REPS = [(0.6, 4.4, 128, 12), (5.0, 4.4, 124, 14), (9.4, 4.6, 130, 15)]   # start s, duration s, knee angle at the dip (deg), torso lean at the dip (deg)
ease = lambda x: 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, x)))
def state(t):
    k, lean, a_up = 0.0, 3.0, 110.0
    for s0, d, kn, ln in REPS:
        p = (t - s0) / d
        if not 0 <= p < 1: continue
        if p < 0.12: k = (180 - kn) * ease(p / 0.12); lean = 3 + (ln - 3) * ease(p / 0.12)
        elif p < 0.22: k = (180 - kn) * (1 - ease((p - 0.12) / 0.10)); lean = ln - (ln - 3) * ease((p - 0.12) / 0.10)
        if 0.16 <= p < 0.45: a_up = 110 - 105 * ease((p - 0.16) / 0.29)
        elif 0.45 <= p < 0.58: a_up = 5
        elif 0.58 <= p < 0.95: a_up = 5 + 105 * ease((p - 0.58) / 0.37)
    return k, lean, a_up
A = np.zeros((T, 33, 4))
for i in range(T):
    k, lean, al = state(i / FPS); h = math.radians(k / 2); lr = math.radians(lean)
    an = np.array([0.0, 0.0]); kn = an + Ls * np.array([math.sin(h), math.cos(h)]); hp = kn + Lt * np.array([-math.sin(h), math.cos(h)])
    sh = hp + Lto * np.array([math.sin(lr), math.cos(lr)]); no = sh + np.array([0.025, 0.115])
    a = math.radians(al); el = sh + La * np.array([math.sin(a), math.cos(a)]); b = math.radians(max(0, al - 105) * 0.15 + 2)
    wr = el + Lf * np.array([math.sin(b) * 0.6, math.cos(b)]) if al > 60 else el + Lf * np.array([math.sin(a * 0.4), math.cos(a * 0.4)])
    pts = {0: no, 11: sh, 12: sh + [-0.004, 0], 13: el, 14: el + [-0.004, 0], 15: wr, 16: wr + [-0.004, 0], 23: hp, 24: hp + [-0.004, 0],
           25: kn, 26: kn + [-0.004, 0], 27: an, 28: an + [-0.004, 0], 29: an + [-0.03, 0.0], 30: an + [-0.034, 0.0], 31: an + [0.09, 0.0], 32: an + [0.086, 0.0]}
    for j in range(33):
        base = pts.get(j, no if j < 11 else (wr if 17 <= j <= 22 else an))
        A[i, j] = [(CX + base[0] * U) / W, (GY - base[1] * U) / H, 0.0, 0.99 if j % 2 == 1 or j in (0,) else 0.93]
m, ser, X = analyze(A, T, FPS, W, H, "wrists", None, "DEMO simulation (not a real workout)")
side = SIDES = {"left": [0, 11, 13, 15, 23, 25, 27], "right": [0, 12, 14, 16, 24, 26, 28]}[m["side_used"]]
lm = [[[round(float(A[i, j, 0]), 4), round(float(A[i, j, 1]), 4)] for j in side] for i in range(T)]
out = dict(source="demo", label="DEMO DATA · SIMULATED MOVEMENT · NOT A REAL WORKOUT", fps=FPS, size=[W, H], frames=T, lm=lm, series=ser, metrics=m)
json.dump(out, open("public/data/ep53-analysis.json", "w"))
print("reps", len(m["reps"]), [(r["rep"], r["up_s"], r["down_s"], r["knee_min_deg"], r["elbow_max_deg"], r["peak_up_speed_BHs"]) for r in m["reps"]], "speed drop", m["speed_drop_first_to_last_pct"])
