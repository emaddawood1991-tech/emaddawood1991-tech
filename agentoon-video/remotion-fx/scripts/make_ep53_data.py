#!/usr/bin/env python3
"""Ep53 (Claude Code fitness analysis) timeline: scenes from dialogue timing, per-frame lip envelopes (Dawoud = speakerC, robot = speakerA), SFX/music plan."""
import json, wave, numpy as np
E = "../episodes/53-style4-claude-code-fitness-analysis/"
d = json.load(open(E + "audio/dialog_timing.json")); FPS = 30
END = d["total"] + 1.8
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
json.dump({"fps": FPS, "frames": frames, "scenes": scenes, "lines": lines, "lipE": env("speakerC"), "lipR": env("speakerA")}, open("public/data/ep53-timeline.json", "w"))
L = {l["id"]: l for l in lines}; S = {s["id"]: s for s in scenes}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
sfx = [x("power", 0.1, 0.5)]
for s in scenes[1:]: sfx.append(x("whoosh", s["start"] / FPS - 0.12, 0.18))
for i in range(4): sfx.append(x("pop", (L["l3"]["sf"] + 24 + i * 34) / FPS, 0.28))               # credit card + three discovery callouts
for i in range(4): sfx.append(x("tick", (L["l4"]["sf"] + 20 + i * 36) / FPS, 0.26))              # workflow nodes build on the words
for i in range(6): sfx.append(x("tick", (L["l7"]["sf"] + 24 + i * 22) / FPS, 0.24))              # measurement readouts
sfx.append(x("type", (L["l10"]["sf"] + 6) / FPS, 0.26, dur=2.6, cps=24))                         # install command typing
for i in range(3): sfx.append(x("tick", (L["l11"]["sf"] + 30 + i * 40) / FPS, 0.24))
sfx += [x("pop", (L["l13"]["sf"] + 40) / FPS, 0.3), x("pop", (L["l13"]["sf"] + 74) / FPS, 0.3), x("chime", (L["l13"]["sf"] + 112) / FPS, 0.4), x("sparkle", (L["l15"]["ef"] + 10) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": END - 8, "mood": "demo"}, {"t0": END - 8, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s", [(s["id"], s["start"], s["len"]) for s in scenes])
