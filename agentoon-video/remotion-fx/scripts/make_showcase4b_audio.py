#!/usr/bin/env python3
"""Showcase4B audio: original synth music + SFX placed from the composition's own frame constants (free, local, deterministic).
Writes episodes/V4-showcase/episode.json + silent narration.wav (no voice in this test), then runs kit/py/build_audio.py mix -> audio/mix.wav,
copied to remotion-fx/public/audio/v4-showcase-mix.wav. Frame numbers below mirror src/showcase4/Showcase4B.tsx (segment-local frames)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
EP = os.path.join(ROOT, "episodes", "V4-showcase"); os.makedirs(EP + "/audio", exist_ok=True)
FPS = 30; TR = 12; DUR = [75, 360, 510, 360, 420, 75]
START = [sum(DUR[:k]) - TR * k for k in range(len(DUR))]; TOTAL_F = START[-1] + DUR[-1]; TOTAL = TOTAL_F / FPS
sfx = []
def at(seg, lf): return round((START[seg] + lf) / FPS, 3)
def add(seg, lf, name, gain=0.4): sfx.append({"name": name, "t": at(seg, lf), "gain": gain})
def typ(seg, lf, dur, cps, gain=0.22): sfx.append({"name": "type", "t": at(seg, lf), "dur": dur, "cps": cps, "gain": gain})
# transitions (whoosh at the start of each incoming segment)
for k in range(1, 6): sfx.append({"name": "whoosh", "t": round(START[k] / FPS, 3), "gain": 0.30})
# intro
add(0, 4, "pop", .35); add(0, 22, "pop", .4)
# style 1
add(1, 6, "pop", .4); add(1, 10, "pop", .35); add(1, 26, "pop", .35); add(1, 128, "whoosh", .25); add(1, 140, "pop", .4); add(1, 188, "whoosh", .25)
typ(1, 150, .8, 22); typ(1, 190, .8, 40); typ(1, 212, .45, 40); add(1, 226, "sparkle", .35); add(1, 230, "tick", .45); add(1, 262, "tick", .45)
# style 2
add(2, 6, "pop", .4); add(2, 32, "tick", .5); add(2, 112, "whoosh", .25)
typ(2, 128, 1.5, 26)
for f in (168, 178, 190, 200, 210): add(2, f, "tick", .3)
add(2, 206, "tick", .5); add(2, 246, "whoosh", .3)
for f in (262, 283, 304, 325): add(2, f, "pop", .4)           # Motion Canvas boxes (video t = 0.4, 1.1, 1.8, 2.5 s after frame 250)
for f in (348, 367, 386): add(2, f, "tick", .4)              # data packet landings
add(2, 396, "whoosh", .25)
for f in (412, 421, 430): add(2, f, "tick", .4)              # TextScan flags
add(2, 440, "whoosh", .3); add(2, 484, "sparkle", .4)
# style 3: excerpt cube pickups and contacts (excerpt seconds 0.35/1.75, 2.5/3.9, 4.6/6.1, 6.8/8.0)
for f in (10, 75, 138, 204): add(3, f, "tick", .35)
for f in (52, 117, 183, 240): add(3, f, "pop", .5)
add(3, 226, "whoosh", .3)
for f in (284, 292, 300): add(3, f, "pop", .35)
add(3, 340, "sparkle", .4)
# style 4
add(4, 6, "pop", .35); add(4, 6, "whoosh", .2)
for i in range(9): add(4, 30 + round(i * 1.2) + 4, "tick", .25)
add(4, 44, "pop", .45); add(4, 146, "whoosh", .35); add(4, 160, "pop", .4)
typ(4, 204, 1.3, 20); add(4, 244, "sparkle", .4); add(4, 214, "whoosh", .2); add(4, 230, "pop", .3)
add(4, 262, "whoosh", .3); add(4, 270, "pop", .4); typ(4, 296, 1.4, 22)
for f in (286, 296, 306): add(4, f, "tick", .35)
add(4, 330, "tick", .5); add(4, 352, "sparkle", .4); add(4, 306, "pop", .3); add(4, 310, "pop", .3)
# outro
add(5, 2, "pop", .4); typ(5, 10, 1.2, 22); add(5, 50, "sparkle", .45)
sfx.sort(key=lambda c: c["t"])
ep = {"total": round(TOTAL, 3), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": 46.0, "mood": "demo"}, {"t0": 46.0, "t1": TOTAL, "mood": "result"}], "sfx": sfx}
json.dump(ep, open(EP + "/episode.json", "w"), indent=1)
sf.write(EP + "/audio/narration.wav", np.zeros(int(TOTAL * 24000) + 24000, dtype="float32"), 24000)   # silent: this test has no voice
subprocess.run([sys.executable, os.path.join(ROOT, "kit", "py", "build_audio.py"), "mix", EP + "/episode.json"], check=True)
os.makedirs(os.path.join(HERE, "..", "public", "audio"), exist_ok=True)
subprocess.run(["cp", EP + "/audio/mix.wav", os.path.join(HERE, "..", "public", "audio", "v4-showcase-mix.wav")], check=True)
print("frames", TOTAL_F, "seconds", round(TOTAL, 2), "sfx", len(sfx))
