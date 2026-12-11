#!/usr/bin/env python3
"""Ep41 timeline: scene frames from dialogue timing, per-frame lip envelopes (Emad = speakerC, Robot = speakerA), audio episode.json."""
import json, wave, numpy as np, shutil
E = "../episodes/41-style4-human-ai-penthouse-or-ten-apartments/"
d = json.load(open(E + "audio/dialog_timing.json")); FPS = 30
END = d["total"] + 3.0
def env(name):
    w = wave.open(E + f"audio/{name}.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    n = int(END * FPS); a = []
    for f in range(n):
        s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
    a = np.array(a); p = np.percentile(a[a > 5], 98) if (a > 5).any() else 1
    a = np.clip(a / p, 0, 1.2); k = np.array([.25, .5, .25]); a = np.convolve(a, k, mode="same")
    return [round(float(v), 3) for v in np.clip(a, 0, 1)]
sc = {}
for l in d["lines"]:
    s = sc.setdefault(l["scene"], [l["start"], l["end"]]); s[0] = min(s[0], l["start"]); s[1] = max(s[1], l["end"])
ids = list(sc); starts = [0.0] + [sc[i][0] - 0.12 for i in ids[1:]]
scenes = []
for i, k in enumerate(ids):
    a = starts[i]; b = starts[i + 1] if i + 1 < len(ids) else END
    scenes.append({"id": k, "start": round(a * FPS), "len": round(b * FPS) - round(a * FPS)})
OV = {"l10": "One analysis of registered transactions shows a median apartment price near AED 4,300 per sq ft in 2021, and near AED 11,300 in 2025. A rising median is not an investor's profit, Dawoud, and past prices are not guaranteed returns."}
lines = [{"id": l["id"], "who": l["who"], "scene": l["scene"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS), "text": OV.get(l["id"], l["show"])} for l in d["lines"]]
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "scenes": scenes, "lines": lines, "lipE": env("speakerC"), "lipR": env("speakerA")}, open("public/data/ep41-timeline.json", "w"))
shutil.copy(E + "audio/narration.wav", E + "audio/narration_src.wav")
x = lambda n, t, g: {"name": n, "t": round(t, 3), "gain": g}
sfx = []
for s in scenes:
    t = s["start"] / FPS; sfx.append(x("pop", t + 0.05, 0.30))
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.2, "mood": "hook"}, {"t0": 6.2, "t1": 65.6, "mood": "demo"}, {"t0": 65.6, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", [(s["id"], s["start"], s["len"]) for s in scenes])
