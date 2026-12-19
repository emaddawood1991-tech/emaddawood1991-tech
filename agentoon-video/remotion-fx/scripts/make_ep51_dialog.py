#!/usr/bin/env python3
"""Ep51 dialogue: sequence the approved voices (Dawoud = owner's Chatterbox clone, Alan = ElevenLabs) with short gaps.
Writes audio/narration.wav, speakerC.wav (Dawoud), speakerA.wav (robot) for lip-sync and audio/dialog_timing.json. Level matching only."""
import json, subprocess, numpy as np, soundfile as sf, os, sys
E = "../episodes/51-style4-claude-code-anatomy/"; SR = 24000; GAP = 0.16
dlg = json.load(open(E + "dialogue.json"))
def load(l):
    if l["who"] == "D": x, sr = sf.read(E + f"audio/dawoud/{l['id']}.wav", dtype="float32")
    else:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/alan/{l['id']}.mp3", "-ar", str(SR), "-ac", "1", "/tmp/_a51.wav"], check=True); x, sr = sf.read("/tmp/_a51.wav", dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", str(SR), "-ac", "1", "/tmp/_d51.wav"], check=True); x, sr = sf.read("/tmp/_d51.wav", dtype="float32")
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.05 * SR)]
    tmp = "/tmp/_l51.wav"; sf.write(tmp, x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(SR), "/tmp/_l51o.wav"], check=True)
    y, _ = sf.read("/tmp/_l51o.wav", dtype="float32"); return y
segs = []; t = 0.15
for l in dlg:
    y = load(l); d = len(y) / SR; segs.append({"id": l["id"], "who": l["who"], "scene": l["scene"], "show": l["show"], "start": round(t, 3), "end": round(t + d, 3), "y": y}); t += d + GAP + (0.12 if l["id"] in ("l5", "l10", "l13") else 0)
total = round(t + 0.5, 3); n = int(total * SR); A = np.zeros(n, np.float32); C = np.zeros(n, np.float32)
for s in segs:
    i = int(s["start"] * SR); (C if s["who"] == "D" else A)[i:i + len(s["y"])] += s["y"]
N = A + C; os.makedirs(E + "audio", exist_ok=True)
for nm, a in (("narration", N), ("speakerA", A), ("speakerC", C)): sf.write(E + f"audio/{nm}.wav", a, SR)
json.dump({"total": total, "lines": [{k: v for k, v in s.items() if k != "y"} for s in segs]}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["say"].split()) for l in dlg); print("total", total, "s", "words", words, "wpm", round(words / (sum(s["end"] - s["start"] for s in segs) / 60)))
