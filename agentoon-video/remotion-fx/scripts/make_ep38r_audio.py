#!/usr/bin/env python3
"""Style 3 Ep01 REV 2 audio: episode.json for kit/py/style3_audio.py from the RE-TIMED cube schedule (public/data/ep38r-timeline.json) so pickup / contact / stack clicks and the
quiet servo of the hands land on the exact frames of the animation. Music + approved sound design unchanged. Usage (from remotion-fx/):
  python3 scripts/make_ep38r_audio.py && python3 ../kit/py/style3_audio.py ../episodes/38b-style3-views-to-buyers-rev2/episode.json
(narration.wav must be in ../episodes/38b-style3-views-to-buyers-rev2/audio/)"""
import json
REV = "../episodes/38b-style3-views-to-buyers-rev2/"; TL = json.load(open("public/data/ep38r-timeline.json")); OLD = json.load(open("public/data/ep38-timeline.json")); total = TL["frames"] / 30
OL = [(l["sf"] / 30, l["ef"] / 30) for l in OLD["lines"]]; NL = [(l["sf"] / 30, l["ef"] / 30) for l in TL["lines"]]
def RM(t):
    if t <= OL[0][0]: return t + NL[0][0] - OL[0][0]
    if t >= OL[-1][1]: return t + NL[-1][1] - OL[-1][1]
    for k in range(len(OL)):
        if t <= OL[k][1]: return NL[k][0] + (t - OL[k][0]) / (OL[k][1] - OL[k][0]) * (NL[k][1] - NL[k][0])
        if k < len(OL) - 1 and t < OL[k + 1][0]: return NL[k][1] + (t - OL[k][1]) / (OL[k + 1][0] - OL[k][1]) * (NL[k + 1][0] - NL[k][1])
    return t
lvl = {k: v["level"] for k, v in TL["slots"].items()}; sfx = []
for a in TL["actions"]:
    if a["origin"] != "carry":
        sfx.append({"name": "servo", "t": round(a["tg"] - 0.14, 3), "gain": 0.12})          # fingers close on the cube
        sfx.append({"name": "cube_pick", "t": round(a["tg"] + 0.02, 3), "gain": 0.40})
    sfx.append({"name": "cube_place", "t": round(a["tp"], 3), "gain": 0.62})
    if lvl[a["slug"]] > 0 and a["origin"] != "slot": sfx.append({"name": "stack", "t": round(a["tp"] + 0.035, 3), "gain": 0.45})
    sfx.append({"name": "servo", "t": round(a["tp"] + 0.02, 3), "gain": 0.10})               # fingers open: release
for k, t in TL["towerDone"].items(): sfx.append({"name": "confirm", "t": round(t + 0.12, 3), "gain": 0.34})
sfx += [{"name": "paper", "t": round(RM(1.68), 3), "gain": 0.10}, {"name": "paper", "t": round(RM(34.05), 3), "gain": 0.10}, {"name": "paper", "t": round(RM(38.15), 3), "gain": 0.08}, {"name": "paper", "t": round(RM(49.75), 3), "gain": 0.10}, {"name": "sparkle", "t": round(RM(32.2), 3), "gain": 0.10}]
json.dump({"total": round(total, 2), "music": [{"t0": 0, "t1": round(RM(4.3), 2), "mood": "hook"}, {"t0": round(RM(4.3), 2), "t1": round(RM(34.1), 2), "mood": "disc"}, {"t0": round(RM(34.1), 2), "t1": round(total, 2), "mood": "result"}], "sfx": sorted(sfx, key=lambda c: c["t"])}, open(REV + "episode.json", "w"), indent=1)
print(len(sfx), "sfx")
