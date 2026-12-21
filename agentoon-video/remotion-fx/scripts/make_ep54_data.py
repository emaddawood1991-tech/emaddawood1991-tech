#!/usr/bin/env python3
"""Ep54 timeline: per-line frames, ASR-aligned word times (faster-whisper in the scratch venv), Dawoud lip envelope, SFX/music plan."""
import json, wave, re, subprocess, difflib, numpy as np, os
E = "../episodes/54-style5-claude-masterclass-class01/"; FPS = 30
d = json.load(open(E + "audio/dialog_timing.json")); END = d["total"] + 2.2
VENV = "/tmp/claude-0/s/737012913194/scratchpad/ep53/venv/bin/python"
asr_src = '''
import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8"); out = {}
for p in sys.argv[1:]:
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype("float32") / 32768; assert w.getframerate() == 16000
    segs, _ = m.transcribe(x, language="en", word_timestamps=True, beam_size=5)
    out[p] = [(wd.word.strip(), wd.start, wd.end) for s in segs for wd in s.words]
print(json.dumps(out))
'''
# per-line 16 kHz wavs for ASR
os.makedirs("/tmp/a54", exist_ok=True); paths = []
for l in d["lines"]:
    p = f"/tmp/a54/{l['id']}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True); paths.append(p)
r = subprocess.run([VENV, "-c", asr_src] + paths, capture_output=True, text=True); asr = json.loads(r.stdout.strip().splitlines()[-1])
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
def env(name):
    w = wave.open(E + f"audio/{name}.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16 if w.getsampwidth() == 2 else np.float32).astype(float)
    n = int(END * FPS); a = []
    for f in range(n):
        s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
    a = np.array(a); p = np.percentile(a[a > 0.002 * (32768 if w.getsampwidth() == 2 else 1)], 98) if (a > 0).any() else 1
    a = np.clip(a / p, 0, 1.2); a = np.convolve(a, np.array([.25, .5, .25]), mode="same"); return [round(float(v), 3) for v in np.clip(a, 0, 1)]
words = []; lines = []; sc = {}
for l in d["lines"]:
    sf0, ef0 = round(l["start"] * FPS), round(l["end"] * FPS); lines.append({"id": l["id"], "scene": l["scene"], "sf": sf0, "ef": ef0, "text": l["text"]})
    s = sc.setdefault(l["scene"], [l["start"], l["end"]]); s[0] = min(s[0], l["start"]); s[1] = max(s[1], l["end"])
    sw = l["text"].split(); aw = asr[f"/tmp/a54/{l['id']}.wav"]; a = [norm(x) for x in sw]; b = [norm(x[0]) for x in aw]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False); t = [None] * len(sw)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): t[i + k] = (aw[j + k][1], aw[j + k][2])
    # fill gaps by interpolation between neighbours (or the line ends)
    dur = l["end"] - l["start"]
    for i in range(len(sw)):
        if t[i] is None:
            p = max([k for k in range(i) if t[k]], default=None); q = min([k for k in range(i + 1, len(sw)) if t[k]], default=None)
            t0 = t[p][1] if p is not None else 0.0; t1 = t[q][0] if q is not None else dur
            gap = [k for k in range(len(sw)) if t[k] is None and (p is None or k > p) and (q is None or k < q)]
            j = gap.index(i); step = (t1 - t0) / (len(gap) + 0); t[i] = (t0 + step * j, t0 + step * (j + 1))
    for i, w in enumerate(sw): words.append({"w": w, "line": l["id"], "s": round(sf0 + t[i][0] * FPS), "e": round(sf0 + t[i][1] * FPS)})
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "lines": lines, "words": words, "lipE": env("narration")}, open("public/data/ep54-timeline.json", "w"))
L = {l["id"]: l for l in lines}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
W = lambda lid, i: next(w for w in words if w["line"] == lid and words.index(w) == [q for q, ww in enumerate(words) if ww["line"] == lid][0] + i)["s"]
sfx = [x("power", 0.15, 0.5)]
for lid in ("l2", "l5", "l8", "l10", "l13", "l14"): sfx.append(x("whoosh", (L[lid]["sf"] - 4) / FPS, 0.16))
for i in range(8): sfx.append(x("tick", (L["l2"]["sf"] + 40 + i * 14) / FPS, 0.22))      # eight factor rows highlighted (refined below by word cues)
for i in range(4): sfx.append(x("pop", (L["l3"]["sf"] + 20 + i * 36) / FPS, 0.26))
for i in range(3): sfx.append(x("pop", (L["l5"]["sf"] + 16 + i * 60) / FPS, 0.28))
sfx.append(x("type", (L["l13"]["sf"] + 40) / FPS, 0.24, dur=4.0, cps=14))
sfx += [x("chime", (L["l13"]["ef"] + 4) / FPS, 0.3), x("sparkle", (L["l15"]["ef"] + 8) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 7.0, "mood": "hook"}, {"t0": 7.0, "t1": END - 10, "mood": "demo"}, {"t0": END - 10, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s; words", len(words), "; scenes", {k: [round(v[0], 1), round(v[1], 1)] for k, v in sc.items()})
