#!/usr/bin/env python3
"""Ep57 (Style 5 Class 04) dialogue: sequence Dawoud's lines (local Chatterbox + approved Studio chain) with short gaps.
Writes audio/narration.wav + audio/dialog_timing.json. Level matching only (no other processing)."""
import json, subprocess, numpy as np, soundfile as sf
E = "../episodes/57-style5-claude-masterclass-class04/"; SR = 24000; GAP = 0.2
dlg = json.load(open(E + "dialogue.json"))
def load(l):
    src = E + f"audio/dawoud/{l['id']}.wav"; x, sr = sf.read(src, dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", "/tmp/_d57.wav"], check=True); x, sr = sf.read("/tmp/_d57.wav", dtype="float32")
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.05 * SR)]
    sf.write("/tmp/_l57.wav", x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_l57.wav", "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(SR), "/tmp/_l57o.wav"], check=True)
    y, _ = sf.read("/tmp/_l57o.wav", dtype="float32"); return y
segs = []; t = 0.2
for l in dlg:
    y = load(l); d = len(y) / SR
    segs.append({"id": l["id"], "scene": l["scene"], "text": l["text"], "start": round(t, 3), "end": round(t + d, 3), "y": y})
    t += d + GAP + (0.25 if l["id"] in ("l3", "l4", "l6", "l7", "l8") else 0)       # slightly longer breath before the three turning points
total = round(t + 0.6, 3); n = int(total * SR); N = np.zeros(n, np.float32)
for s in segs: i = int(s["start"] * SR); N[i:i + len(s["y"])] += s["y"]
sf.write(E + "audio/narration.wav", N, SR)
json.dump({"total": total, "lines": [{k: v for k, v in s.items() if k != "y"} for s in segs]}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["text"].split()) for l in dlg); sp = sum(s["end"] - s["start"] for s in segs)
print("total", total, "s | speaking", round(sp, 1), "s | words", words, "| wpm while speaking", round(words / (sp / 60)))
