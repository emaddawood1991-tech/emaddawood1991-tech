#!/usr/bin/env python3
"""Style 3 Episode 01 REV 2: re-time the whole episode onto a NEW narration (ElevenLabs Adam) without touching the approved v1 files.
  python3 scripts/make_ep38r_data.py --words words.json --audio ../episodes/38b-style3-views-to-buyers-rev2/audio/narration.wav
  python3 scripts/make_ep38r_data.py --selftest      (re-times the approved v1 narration onto itself: output must equal v1 timing)
words.json = the "words" array returned by ElevenLabs (text,start,end in seconds) for ONE generation of all six lines in order.
Writes: public/data/ep38r-timeline.json (lines, words, lip envelope, retimed cube actions + towerDone, frames), <episode>/audio/dialog_timing.json.
Everything second-valued in the composition (camera keys, plates, badges, SFX) is re-mapped at render time by RM() in src/style3/teacher.tsx from the same line anchors."""
import json, sys, os, argparse
import numpy as np, soundfile as sf
FPS = 30; V1 = "../episodes/38-style3-views-to-buyers/"; REV = "../episodes/38b-style3-views-to-buyers-rev2/"
ap = argparse.ArgumentParser(); ap.add_argument("--words"); ap.add_argument("--audio"); ap.add_argument("--selftest", action="store_true"); ap.add_argument("--showwords", action="store_true", help="words.json holds the SHOW tokens (local TTS timing)"); ap.add_argument("--out", default="public/data/ep38r-timeline.json"); a = ap.parse_args()
norm = lambda s: "".join(c for c in s.lower() if c.isalnum() or c == "'")
dlg = json.load(open(V1 + "dialogue.json"))["lines"]; old = json.load(open("public/data/ep38-timeline.json"))
if a.selftest:
    od = json.load(open(V1 + "audio/dialog_timing.json")); W = [{"text": w["w"], "start": w["s"], "end": w["e"]} for w in od["words"]]; audio = V1 + "audio/narration.wav"
    # selftest words are SHOW tokens already: use show text as the spoken text
    for l in dlg: l["speak"] = l["show"]
else:
    W = json.load(open(a.words)); audio = a.audio
    if a.showwords:
        for l in dlg: l["speak"] = l["show"]
# ---- assign spoken tokens to lines, then show tokens to spans of spoken tokens
i = 0; lines = []; words = []
for l in dlg:
    sp = l["speak"].split(); sh = l["show"].split(); chunk = W[i:i + len(sp)]; i += len(sp)
    assert len(chunk) == len(sp), f"not enough words for {l['id']}"
    for k, (x, y) in enumerate(zip(chunk, sp)):
        if norm(x["text"]) != norm(y): print(f"  warn {l['id']} token {k}: heard '{x['text']}' expected '{y}'")
    if len(sp) == len(sh): spans = [(k, k) for k in range(len(sh))]
    else:                                     # e.g. "Agentoon dot A I." spoken vs "Agentoon.ai." shown: match prefix + suffix, merge the middle
        p = 0
        while p < min(len(sp), len(sh)) and norm(sp[p]) == norm(sh[p]): p += 1
        q = 0
        while q < min(len(sp), len(sh)) - p and norm(sp[-1 - q]) == norm(sh[-1 - q]): q += 1
        spans = [(k, k) for k in range(p)] + [(p, len(sp) - q - 1)] * 1 + [(len(sp) - q + k, len(sp) - q + k) for k in range(q)]
        spans = spans[:len(sh)] if len(spans) >= len(sh) else spans + [(len(sp) - 1, len(sp) - 1)] * (len(sh) - len(spans))
    for k, (s0, s1) in enumerate(spans):
        words.append({"w": sh[k], "line": l["id"], "s": round(chunk[s0]["start"] * FPS), "e": round(chunk[s1]["end"] * FPS)})
    lines.append({"id": l["id"], "scene": l["scene"], "sf": round(chunk[0]["start"] * FPS), "ef": round(chunk[-1]["end"] * FPS)})
x, sr = sf.read(audio, dtype="float32"); x = x if x.ndim == 1 else x.mean(1); dur = len(x) / sr
total = round((max(dur, lines[-1]["ef"] / FPS) + 0.2) * FPS)   # same tail as the approved v1 (audio length + 0.2 s)
fps = 24; n = int(len(x) / sr * fps) + 1
env = np.array([np.sqrt(np.mean(x[int(k * sr / fps):int((k + 1) * sr / fps)] ** 2) + 1e-12) for k in range(n)]); env = np.convolve(env, [.25, .5, .25], "same"); env = np.clip(env / (np.percentile(env, 98) + 1e-9), 0, 1)
lip = {"fps": fps, "a": [round(float(v), 2) for v in env]}
# ---- retime the cube schedule (authored against the approved narration) with the same piecewise-linear map as RM() in teacher.tsx
OL = [(l["sf"] / FPS, l["ef"] / FPS) for l in old["lines"]]; NL = [(l["sf"] / FPS, l["ef"] / FPS) for l in lines]
def RM(t):
    if t <= OL[0][0]: return t + NL[0][0] - OL[0][0]
    if t >= OL[-1][1]: return t + NL[-1][1] - OL[-1][1]
    for k in range(len(OL)):
        if t <= OL[k][1]: return NL[k][0] + (t - OL[k][0]) / (OL[k][1] - OL[k][0]) * (NL[k][1] - NL[k][0])
        if k < len(OL) - 1 and t < OL[k + 1][0]: return NL[k][1] + (t - OL[k][1]) / (OL[k + 1][0] - OL[k][1]) * (NL[k + 1][0] - NL[k][1])
    return t
acts = []
for A in old["actions"]:
    B = dict(A)
    for key in ("t0", "tg", "tp", "t1"): B[key] = round(RM(A[key]), 3)
    if "show" in A: B["show"] = [round(RM(v), 3) for v in A["show"]]
    acts.append(B)
done = {k: round(RM(v), 3) for k, v in old["towerDone"].items()}
out = {**old, "frames": total, "lines": lines, "words": words, "lipA": lip, "actions": acts, "towerDone": done}
json.dump(out, open(a.out, "w")); os.makedirs(REV + "data", exist_ok=True)
json.dump({"total": round(total / FPS, 3), "lines": [{"id": l["id"], "scene": l["scene"], "start": l["sf"] / FPS, "end": l["ef"] / FPS} for l in lines], "words": [{"w": w["w"], "line": w["line"], "s": w["s"] / FPS, "e": w["e"] / FPS} for w in words]}, open(REV + "data/dialog_timing_rev2.json", "w"), indent=1)
wpm = len(words) / ((lines[-1]["ef"] - lines[0]["sf"]) / FPS) * 60
print(f"frames {total} ({total / FPS:.2f}s) words {len(words)} pace {wpm:.0f} wpm (whole narration incl. pauses)")
for l in lines: print(f"  {l['id']} {l['sf'] / FPS:6.2f} - {l['ef'] / FPS:6.2f}")
