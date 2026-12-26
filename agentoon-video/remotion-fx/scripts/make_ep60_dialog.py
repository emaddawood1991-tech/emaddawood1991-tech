#!/usr/bin/env python3
"""Episode 60 (Style 1, Opus 5.6 / budget) dialogue sequencing. Robot lines = local Chatterbox robot voice (audio/robot), Claude mascot lines = Kokoro am_michael (audio/claude, approved mascot voice).
Writes audio/narration.wav, audio/speakerA.wav, audio/speakerC.wav (lip envelopes) and audio/dialog_timing.json. Level matching only."""
import json, subprocess, numpy as np, soundfile as sf
E = "../episodes/60-style1-opus-56-budget/"; SR = 24000; GAP = 0.12
PAD = {"l01": 0.05, "l02": 0.0, "l03": 0.0, "l04": 0.25, "l05": 0.0, "l06": 0.3, "l07": 0.35, "l08": 0.45, "l09": 1.7, "l10": 0.0, "l11": 0.05, "l12": 0.0}   # pad AFTER the line (visual beats)
dlg = json.load(open(E + "dialogue.json"))["lines"]
def load(l):
    src = E + ("audio/robot/" if l["who"] == "A" else "audio/claude/") + f"{l['id']}.wav"; x, sr = sf.read(src, dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", "/tmp/_d60.wav"], check=True); x, sr = sf.read("/tmp/_d60.wav", dtype="float32")
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.05 * SR)]
    sf.write("/tmp/_l60.wav", x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_l60.wav", "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(SR), "/tmp/_l60o.wav"], check=True)
    y, _ = sf.read("/tmp/_l60o.wav", dtype="float32"); return y
segs = []; t = 0.2
for l in dlg:
    y = load(l); d = len(y) / SR
    segs.append({"id": l["id"], "who": l["who"], "scene": l["scene"], "text": l["show"], "speak": l["speak"], "start": round(t, 3), "end": round(t + d, 3), "y": y}); t += d + GAP + PAD[l["id"]]
total = round(t + 2.0, 3); n = int(total * SR)
N = np.zeros(n, np.float32); A = np.zeros(n, np.float32); C = np.zeros(n, np.float32)
for s in segs:
    i = int(s["start"] * SR); N[i:i + len(s["y"])] += s["y"]; (A if s["who"] == "A" else C)[i:i + len(s["y"])] += s["y"]
for nm, arr in (("narration", N), ("speakerA", A), ("speakerC", C)): sf.write(E + f"audio/{nm}.wav", arr, SR)
json.dump({"total": total, "lines": [{k: v for k, v in s.items() if k != "y"} for s in segs]}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["show"].split()) for l in dlg); sp = sum(s["end"] - s["start"] for s in segs)
print("total", total, "s | speaking", round(sp, 1), "s | words", words, "| wpm while speaking", round(words / (sp / 60)), "|", [(s["id"], s["who"], round(s["start"], 1), round(s["end"], 1)) for s in segs])
