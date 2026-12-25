#!/usr/bin/env python3
"""Windows+R Part 8 (repo ep59) dialogue: sequence Dawoud's lines (local Chatterbox + approved Studio chain) with the Part 7 scene pads.
Writes audio/narration.wav + audio/dialog_timing.json. Level matching only (no other processing)."""
import json, subprocess, numpy as np, soundfile as sf
E = "../episodes/59-windows-run-part8/"; SR = 24000; GAP = 0.2
PAD = {"hook": 0.8, "c56": 1.6, "c57": 1.6, "c58": 1.6, "c59": 1.6, "c60": 1.6, "close": 0.0}
dlg = json.load(open(E + "dialogue.json"))
def load(l):
    src = E + f"audio/dawoud/{l['id']}.wav"; x, sr = sf.read(src, dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", "/tmp/_d59.wav"], check=True); x, sr = sf.read("/tmp/_d59.wav", dtype="float32")
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.05 * SR)]
    sf.write("/tmp/_l59.wav", x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_l59.wav", "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(SR), "/tmp/_l59o.wav"], check=True)
    y, _ = sf.read("/tmp/_l59o.wav", dtype="float32"); return y
segs = []; t = 0.15
for l in dlg:
    y = load(l); d = len(y) / SR
    segs.append({"id": l["id"], "scene": l["scene"], "text": l["text"], "start": round(t, 3), "end": round(t + d, 3), "y": y}); t += d + GAP + PAD[l["id"]]
total = round(t + 0.5, 3); n = int(total * SR); N = np.zeros(n, np.float32)
for s in segs: i = int(s["start"] * SR); N[i:i + len(s["y"])] += s["y"]
sf.write(E + "audio/narration.wav", N, SR)
json.dump({"total": total, "lines": [{k: v for k, v in s.items() if k != "y"} for s in segs]}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["text"].split()) for l in dlg); sp = sum(s["end"] - s["start"] for s in segs)
print("total", total, "s | speaking", round(sp, 1), "s | words", words, "| wpm while speaking", round(words / (sp / 60)), "| per line", [(s["id"], round(s["start"], 1), round(s["end"], 1)) for s in segs])
