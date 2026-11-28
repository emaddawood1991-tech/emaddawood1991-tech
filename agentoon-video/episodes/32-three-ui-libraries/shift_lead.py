"""Adds the 1.3 s monitor-only opening (lead-in) to dialogue audio + timing (run once after build_dialog.py)."""
import json, numpy as np, soundfile as sf, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "audio"); LEAD = 0.8
for f in ("narration.wav", "speakerA.wav", "speakerC.wav"):
    x, sr = sf.read(f"{D}/{f}", dtype="float32"); sf.write(f"{D}/{f}", np.concatenate([np.zeros(int(LEAD * sr), np.float32), x]), sr)
t = json.load(open(f"{D}/dialog_timing.json")); assert not t.get("shifted")
for l in t["lines"]: l["start"] = round(l["start"] + LEAD, 3); l["end"] = round(l["end"] + LEAD, 3)
for w in t["words"]:
    for k in ("s", "e"): w[k] = round(w[k] + LEAD, 3)
t["total"] = round(t["total"] + LEAD, 3); t["shifted"] = True; json.dump(t, open(f"{D}/dialog_timing.json", "w"))
print(t["total"])
