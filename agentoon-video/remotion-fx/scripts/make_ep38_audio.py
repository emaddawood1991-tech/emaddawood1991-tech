#!/usr/bin/env python3
"""episode.json for the Style 3 SFX mix, derived from the SAME cube schedule that drives the animation (sound lands on the frame of contact)."""
import json
E = "../episodes/38-style3-views-to-buyers/"; TL = json.load(open("public/data/ep38-timeline.json")); total = TL["frames"] / 30
lvl = {k: v["level"] for k, v in TL["slots"].items()}; sfx = []
for a in TL["actions"]:
    if a["origin"] != "carry": sfx.append({"name": "cube_pick", "t": round(a["tg"] + 0.02, 3), "gain": 0.40})
    sfx.append({"name": "cube_place", "t": round(a["tp"], 3), "gain": 0.62})
    if lvl[a["slug"]] > 0 and a["origin"] != "slot": sfx.append({"name": "stack", "t": round(a["tp"] + 0.035, 3), "gain": 0.45})
for k, t in TL["towerDone"].items(): sfx.append({"name": "confirm", "t": round(t + 0.12, 3), "gain": 0.34})
sfx += [{"name": "paper", "t": 1.68, "gain": 0.10}, {"name": "paper", "t": 34.05, "gain": 0.10}, {"name": "paper", "t": 38.15, "gain": 0.08}, {"name": "paper", "t": 49.75, "gain": 0.10}, {"name": "sparkle", "t": 32.2, "gain": 0.10}]
json.dump({"total": round(total, 2), "music": [{"t0": 0, "t1": 4.3, "mood": "hook"}, {"t0": 4.3, "t1": 34.1, "mood": "disc"}, {"t0": 34.1, "t1": total, "mood": "result"}], "sfx": sorted(sfx, key=lambda c: c["t"])}, open(E + "episode.json", "w"), indent=1)
print(len(sfx), "sfx")
