#!/usr/bin/env python3
"""Ep62 (Style 4, Dubai NYE 2027): sequence Chatterbox lines (Dawoud = Studio Voice, robot) -> speakerC (Dawoud) / speakerA (robot) tracks, narration, dialog_timing.json."""
import json, wave, numpy as np, soundfile as sf
E = "../episodes/62-style4-dubai-nye-2027/"; SR = 24000
D = json.load(open(E + "dialogue.json"))
SCENE = {"l01": "s1", "l02": "s2", "l03": "s3", "l04": "s3", "l05": "s4", "l06": "s5", "l07": "s6", "l08": "s6", "l09": "s7", "l10": "s8", "l11": "s8"}
PAD = {"l01": 0.0, "l02": 0.30, "l03": 0.40, "l04": 0.18, "l05": 0.32, "l06": 0.32, "l07": 0.32, "l08": 0.16, "l09": 0.30, "l10": 0.34, "l11": 0.16}
def wav(who, i):
    x, sr = sf.read(E + f"audio/{who}/{i}.wav"); x = x if x.ndim == 1 else x.mean(1)
    assert sr == SR, (who, i, sr)
    return x.astype(np.float32)
t = 0.10; lines = []; segs = []
for l in D:
    who = l["speaker"]; x = wav(who, l["id"]); t += PAD[l["id"]]
    # trim leading/trailing near-silence so timing is tight
    a = np.abs(x); idx = np.where(a > 0.01 * a.max())[0]; x = x[max(0, idx[0] - 240): idx[-1] + 480]
    lines.append({"id": l["id"], "who": "D" if who == "dawoud" else "A", "scene": SCENE[l["id"]], "start": round(t, 3), "end": round(t + len(x) / SR, 3), "show": l["text"]})
    segs.append((who, t, x)); t += len(x) / SR
total = round(t, 3); n = int((total + 3) * SR)
C = np.zeros(n, np.float32); A = np.zeros(n, np.float32)
for who, s, x in segs:
    i = int(s * SR); (C if who == "dawoud" else A)[i:i + len(x)] += x
nar = C + A
for name, arr in (("speakerC", C), ("speakerA", A), ("narration", nar)): sf.write(E + f"audio/{name}.wav", arr, SR, subtype="PCM_16")
json.dump({"total": total, "lines": lines}, open(E + "audio/dialog_timing.json", "w"), indent=1)
words = sum(len(l["text"].split()) for l in D)
print("total", total, "s", "words", words, "pace(speaking)", round(words / (sum(l["end"] - l["start"] for l in lines) / 60)), "wpm")
for l in lines: print(l["id"], l["who"], l["scene"], l["start"], l["end"])
