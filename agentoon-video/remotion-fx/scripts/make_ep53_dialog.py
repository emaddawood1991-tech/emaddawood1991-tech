#!/usr/bin/env python3
"""Ep53 dialogue: sequence the approved voices (Dawoud = owner's Chatterbox clone, Alan = ElevenLabs) with short gaps.
Writes audio/narration.wav, speakerC.wav (Dawoud), speakerA.wav (robot) for lip-sync and audio/dialog_timing.json. Level matching only."""
import json, subprocess, numpy as np, soundfile as sf, os, sys
E = "../episodes/53-style4-claude-code-fitness-analysis/"; SR = 24000; GAP = 0.16
dlg = json.load(open(E + "dialogue.json"))
def load(l):
    src = E + (f"audio/dawoud/{l['id']}.wav" if l["who"] == "D" else f"audio/robot/{l['id']}.wav")     # both voices: local Chatterbox (Dawoud with his approved Studio chain)
    x, sr = sf.read(src, dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", "/tmp/_d53.wav"], check=True); x, sr = sf.read("/tmp/_d53.wav", dtype="float32")
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.05 * SR)]
    tmp = "/tmp/_l53.wav"; sf.write(tmp, x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(SR), "/tmp/_l53o.wav"], check=True)   # level matching only
    y, _ = sf.read("/tmp/_l53o.wav", dtype="float32"); return y
segs = []; t = 0.15
for l in dlg:
    y = load(l); d = len(y) / SR; segs.append({"id": l["id"], "who": l["who"], "scene": l["scene"], "show": l["show"], "start": round(t, 3), "end": round(t + d, 3), "y": y}); t += d + GAP + (0.12 if l["id"] in ("l2", "l3", "l5", "l9", "l11", "l13") else 0)
total = round(t + 0.5, 3); n = int(total * SR); A = np.zeros(n, np.float32); C = np.zeros(n, np.float32)
for s in segs:
    i = int(s["start"] * SR); (C if s["who"] == "D" else A)[i:i + len(s["y"])] += s["y"]
N = A + C; os.makedirs(E + "audio", exist_ok=True)
for nm, a in (("narration", N), ("speakerA", A), ("speakerC", C)): sf.write(E + f"audio/{nm}.wav", a, SR)
json.dump({"total": total, "lines": [{k: v for k, v in s.items() if k != "y"} for s in segs]}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["say"].split()) for l in dlg); print("total", total, "s", "words", words, "wpm", round(words / (sum(s["end"] - s["start"] for s in segs) / 60)))
