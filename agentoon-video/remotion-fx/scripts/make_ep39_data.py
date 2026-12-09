#!/usr/bin/env python3
"""Style 2 Episode 39 data: narration timing -> public/data/ep39-timeline.json (lines, words, lip envelope, frames).
  python3 scripts/make_ep39_data.py                  (local TTS timing from the episode folder)
  python3 scripts/make_ep39_data.py --words w.json --audio narration.wav   (ElevenLabs words[{text,start,end}] of ONE generation of all lines)"""
import json, argparse, numpy as np, soundfile as sf
FPS = 30; E = "../episodes/39-style2-google-alone-not-enough/"
ap = argparse.ArgumentParser(); ap.add_argument("--words"); ap.add_argument("--audio"); a = ap.parse_args()
dlg = json.load(open(E + "dialogue.json"))["lines"]
if a.words:
    W = json.load(open(a.words)); audio = a.audio; i = 0; lines = []; words = []
    for l in dlg:
        sp = l["speak"].split(); sh = l["show"].split(); ch = W[i:i + len(sp)]; i += len(sp); assert len(ch) == len(sp)
        spans = [(k, k) for k in range(len(sh))] if len(sp) == len(sh) else [(k, k) for k in range(len(sh) - 1)] + [(len(sh) - 1, len(sp) - 1)]   # "Agentoon dot A I" -> "Agentoon.ai"
        for k, (s0, s1) in enumerate(spans): words.append({"w": sh[k], "line": l["id"], "s": round(ch[s0]["start"] * FPS), "e": round(ch[s1]["end"] * FPS)})
        lines.append({"id": l["id"], "scene": l["scene"], "sf": round(ch[0]["start"] * FPS), "ef": round(ch[-1]["end"] * FPS)})
else:
    d = json.load(open(E + "audio/dialog_timing.json")); audio = E + "audio/narration.wav"
    lines = [{"id": l["id"], "scene": l["scene"], "sf": round(l["start"] * FPS), "ef": round(l["end"] * FPS)} for l in d["lines"]]
    words = [{"w": w["w"], "line": w["line"], "s": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in d["words"]]
x, sr = sf.read(audio, dtype="float32"); x = x if x.ndim == 1 else x.mean(1)
fps = 24; n = int(len(x) / sr * fps) + 1
env = np.array([np.sqrt(np.mean(x[int(k * sr / fps):int((k + 1) * sr / fps)] ** 2) + 1e-12) for k in range(n)]); env = np.convolve(env, [.25, .5, .25], "same"); env = np.clip(env / (np.percentile(env, 98) + 1e-9), 0, 1)
frames = round((max(len(x) / sr, lines[-1]["ef"] / FPS) + 0.6) * FPS)
json.dump({"frames": frames, "lines": lines, "words": words, "lipA": {"fps": fps, "a": [round(float(v), 2) for v in env]}}, open("public/data/ep39-timeline.json", "w"))
print("frames", frames, round(frames / FPS, 2), "s; words", len(words))
