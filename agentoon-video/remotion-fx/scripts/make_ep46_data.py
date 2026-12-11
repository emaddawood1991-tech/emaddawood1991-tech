#!/usr/bin/env python3
"""Ep46 (Guggenheim Abu Dhabi) timeline: scene frames from dialogue timing, per-frame lip envelopes (Dawoud = speakerC, robot = speakerA), SFX/music plan."""
import json, wave, numpy as np
E = "../episodes/46-style4-guggenheim-abu-dhabi/"
d = json.load(open(E + "audio/dialog_timing.json")); FPS = 30
END = d["total"] + 7.0
def env(name):
    w = wave.open(E + f"audio/{name}.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    n = int(END * FPS); a = []
    for f in range(n):
        s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
    a = np.array(a); p = np.percentile(a[a > 5], 98) if (a > 5).any() else 1
    a = np.clip(a / p, 0, 1.2); a = np.convolve(a, np.array([.25, .5, .25]), mode="same")
    return [round(float(v), 3) for v in np.clip(a, 0, 1)]
sc = {}
for l in d["lines"]:
    s = sc.setdefault(l["scene"], [l["start"], l["end"]]); s[0] = min(s[0], l["start"]); s[1] = max(s[1], l["end"])
ids = list(sc); starts = [0.0] + [sc[i][0] - 0.12 for i in ids[1:]]
scenes = []
for i, k in enumerate(ids):
    a = starts[i]; b = starts[i + 1] if i + 1 < len(ids) else END
    scenes.append({"id": k, "start": round(a * FPS), "len": round(b * FPS) - round(a * FPS)})
lines = [{"id": l["id"], "who": l["who"], "scene": l["scene"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS), "text": l["show"]} for l in d["lines"]]
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "scenes": scenes, "lines": lines, "lipE": env("speakerC"), "lipR": env("speakerA")}, open("public/data/ep46-timeline.json", "w"))
L = {l["id"]: l for l in lines}; S = {s["id"]: s for s in scenes}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
sfx = [x("power", 0.1, 0.55)]                                   # soft cinematic impact on the hook
for s in scenes[1:]: sfx.append(x("whoosh", s["start"] / FPS - 0.12, 0.22))   # gentle scene carriers (kept quiet)
t7 = (L["l7"]["sf"] + 40) / FPS                                  # pile counters
for i in range(7): sfx.append(x("tick", t7 + i * 0.09, 0.30))
for i in range(5): sfx.append(x("step", (S["s5"]["start"] + 25 + i * 55) / FPS, 0.25))   # concrete/steel placements
sfx += [x("pop", (L["l12"]["sf"] + 20) / FPS, 0.3), x("pop", (L["l12"]["sf"] + 150) / FPS, 0.3)]
t15 = (L["l15"]["sf"] + 24) / FPS
for j in range(3):
    for i in range(6): sfx.append(x("tick", t15 + j * 30 / FPS + i * 0.065, 0.28))   # three stat counters (start +24, +54, +84)
l16 = L["l16"]; txt = l16["text"]; frac = txt.index("December") / len(txt); tdec = (l16["sf"] + frac * (l16["ef"] - l16["sf"]) - 8) / FPS
sfx += [x("chime", tdec + 0.1, 0.45), x("sparkle", (L["l18"]["ef"] + 20) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": 84.5, "mood": "demo"}, {"t0": 84.5, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s", [(s["id"], s["start"], s["len"]) for s in scenes])
