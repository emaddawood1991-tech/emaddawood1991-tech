#!/usr/bin/env python3
"""Ep50 (SEO / AEO / GEO / AIO / SXO, Style 2) timeline: scene frames from the narration timing, word frames for subtitles and callouts, robot lip envelope."""
import json, wave, numpy as np
E = "../episodes/50-style2-seo-aeo-geo-aio-sxo/"; FPS = 30
d = json.load(open(E + "audio/dialog_timing.json"))
END = round(d["total"] + 1.6, 2)          # voice ends at ~66.2 s; tail holds the end card
w = wave.open(E + "audio/narration.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
if w.getnchannels() == 2: x = x[::2]
n = int(END * FPS); a = []
for f in range(n):
    s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
a = np.array(a); p = np.percentile(a[a > 5], 98) if (a > 5).any() else 1
a = np.convolve(np.clip(a / p, 0, 1.2), np.array([.25, .5, .25]), mode="same"); lip = [round(float(v), 3) for v in np.clip(a, 0, 1)]
ids = [l["id"] for l in d["lines"]]; ls = {l["id"]: l for l in d["lines"]}
starts = [0.0] + [ls[i]["start"] - 0.12 for i in ids[1:]]
scenes = [{"id": k, "start": round(starts[i] * FPS), "len": (round(starts[i + 1] * FPS) if i + 1 < len(ids) else round(END * FPS)) - round(starts[i] * FPS)} for i, k in enumerate(ids)]
lines = [{"id": l["id"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS), "text": l["show"]} for l in d["lines"]]
words = [{"w": t["w"], "line": t["line"], "s": round(t["s"] * FPS), "e": max(round(t["e"] * FPS), round(t["s"] * FPS) + 3)} for t in d["words"]]
json.dump({"fps": FPS, "frames": round(END * FPS), "scenes": scenes, "lines": lines, "words": words, "lip": lip}, open("public/data/ep50-timeline.json", "w"))
print(round(END * FPS), "frames", END, "s", [(s["id"], s["start"], s["len"]) for s in scenes])
