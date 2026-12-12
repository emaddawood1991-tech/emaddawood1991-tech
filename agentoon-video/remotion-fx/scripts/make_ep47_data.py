#!/usr/bin/env python3
"""Ep47 (Meet Muse) timeline: scenes from narration timing, lip envelope, SFX + music plan, audio mix."""
import json, wave, numpy as np, subprocess, shutil, os
E = "../episodes/47-style2-meet-muse/"
d = json.load(open(E + "audio/dialog_timing.json")); FPS = 30; END = 35.0
w = wave.open(E + "audio/narration.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
n = int(END * FPS); a = []
for f in range(n):
    s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
a = np.array(a); p = np.percentile(a[a > 5], 98); a = np.clip(a / p, 0, 1.2); a = np.convolve(a, np.array([.25, .5, .25]), mode="same")
lip = [round(float(v), 3) for v in np.clip(a, 0, 1)]
ids = [l["scene"] for l in d["lines"]]; starts = [0.0] + [l["start"] - 0.15 for l in d["lines"][1:]]
scenes = [{"id": k, "start": round(starts[i] * FPS), "len": (round(starts[i + 1] * FPS) if i + 1 < len(ids) else round(END * FPS)) - round(starts[i] * FPS)} for i, k in enumerate(ids)]
lines = [{"id": l["id"], "scene": l["scene"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS), "text": l["show"]} for l in d["lines"]]
json.dump({"fps": FPS, "frames": round(END * FPS), "scenes": scenes, "lines": lines, "lip": lip}, open("public/data/ep47-timeline.json", "w"))
S = {s["id"]: s for s in scenes}; L = {l["id"]: l for l in lines}
def at(lid, word):
    l = L[lid]; i = l["text"].lower().index(word.lower()); return (l["sf"] + (l["ef"] - l["sf"]) * i / len(l["text"])) / FPS
sfx = [{"name": "power", "t": 0.15, "gain": 0.5}]
for s in scenes[1:]: sfx.append({"name": "whoosh", "t": round(s["start"] / FPS - 0.1, 2), "gain": 0.22})
for k, wd in (("l1", "do things"), ("l2", "cloud"), ("l2", "browser")): sfx.append({"name": "pop", "t": round(at(k, wd), 2), "gain": 0.3})
for wd in ("Instagram", "email", "calendar", "WhatsApp"): sfx += [{"name": "tick", "t": round(at("l3", wd), 2), "gain": 0.35}, {"name": "pop", "t": round(at("l3", wd) + 0.12, 2), "gain": 0.25}]
for wd in ("Reel", "shopping list"): sfx.append({"name": "click", "t": round(at("l4", wd), 2), "gain": 0.3})
for i in range(4): sfx.append({"name": "tick", "t": round(at("l4", "shopping list") + 0.35 + i * 0.3, 2), "gain": 0.3})
for wd in ("sign in", "choose"): sfx.append({"name": "click", "t": round(at("l5", wd), 2), "gain": 0.3})
sfx += [{"name": "chime", "t": round(at("l5", "access"), 2), "gain": 0.3}, {"name": "sparkle", "t": round(L["l6"]["ef"] / FPS + 0.3, 2), "gain": 0.35}]
sfx.sort(key=lambda c: c["t"])
json.dump({"total": END, "music": [{"t0": 0, "t1": 3, "mood": "hook"}, {"t0": 3, "t1": 25, "mood": "demo"}, {"t0": 25, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
subprocess.run(["python3", "../kit/py/build_audio.py", "mix", E + "episode.json"], check=True)
os.makedirs("public/audio", exist_ok=True); shutil.copy(E + "audio/mix.wav", "public/audio/ep47-mix.wav")
os.makedirs("/tmp/pub47/audio", exist_ok=True); shutil.copy(E + "audio/mix.wav", "/tmp/pub47/audio/ep47-mix.wav")
print([(s["id"], s["start"], s["len"]) for s in scenes])
