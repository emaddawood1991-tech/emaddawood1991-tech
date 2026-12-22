#!/usr/bin/env python3
"""Ep58 timeline: per-line frames, ASR-aligned word times (faster-whisper in the scratch venv), Dawoud lip envelope, SFX/music plan."""
import json, wave, re, subprocess, difflib, numpy as np, os
E = "../episodes/58-style5-claude-masterclass-class05/"; FPS = 30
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
os.makedirs("/tmp/a58", exist_ok=True); paths = []
for l in d["lines"]:
    p = f"/tmp/a58/{l['id']}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True); paths.append(p)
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
    sw = l["text"].split(); aw = asr[f"/tmp/a58/{l['id']}.wav"]; a = [norm(x) for x in sw]; b = [norm(x[0]) for x in aw]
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
json.dump({"fps": FPS, "frames": frames, "lines": lines, "words": words, "lipE": env("narration")}, open("public/data/ep58-timeline.json", "w"))
L = {l["id"]: l for l in lines}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
def Wc(lid, word, nth=0):
    ws = [w for w in words if w["line"] == lid and word in norm(w["w"])]; return (ws[nth] if nth < len(ws) else ws[0])["s"]
sfx = [x("power", 0.15, 0.5)]
for lid in ("l2", "l2b", "l3", "l4", "l4b", "l5", "l5b", "l6", "l6b", "l7"): sfx.append(x("whoosh", (L[lid]["sf"] - 4) / FPS, 0.16))
sfx += [x("pop", Wc("l1", "questions") / FPS, 0.24), x("chime", Wc("l1", "finish") / FPS, 0.3), x("pop", Wc("l1", "entire") / FPS, 0.28), x("pop", (Wc("l1", "entire") + 9) / FPS, 0.28)]
sfx += [x("chime", Wc("l2", "further") / FPS, 0.26)] + [x("pop", Wc("l2", w) / FPS, 0.24) for w in ("plan", "files", "deliverables")]
sfx += [x("pop", Wc("l2b", w) / FPS, 0.26) for w in ("chat", "answer", "cowork", "goal", "plan", "delivers")] + [x("pop", Wc("l2b", "work", 1) / FPS, 0.26)]
sfx += [x("pop", Wc("l3", w) / FPS, 0.26) for w in ("open", "desktop", "paid", "select")] + [x("tick", Wc("l3", "describe") / FPS, 0.24), x("sparkle", (Wc("l3", "describe") + 6) / FPS, 0.26)]
sfx += [x("pop", Wc("l4", w) / FPS, 0.26) for w in ("tasks", "meeting", "brief")] + [x("chime", Wc("l4", "two") / FPS, 0.26), x("pop", Wc("l4", "files", 1) / FPS, 0.26)]
tp = L["l4b"]["sf"] - 4 + 6; sfx += [x("type", tp / FPS, 0.26, dur=3.2, cps=34)] + [x("pop", Wc("l4b", w) / FPS, 0.26) for w in ("plan", "missing", "modifies")]
sfx += [x("tick", Wc("l5", w) / FPS, 0.24) for w in ("steps", "reads", "organizes")] + [x("pop", Wc("l5", "builds") / FPS, 0.28), x("sparkle", Wc("l5", "steer") / FPS, 0.28)]
sfx += [x("pop", Wc("l5b", w) / FPS, 0.26) for w in ("goal", "format", "inputs")]
sfx += [x("pop", Wc("l6", "excel") / FPS, 0.26), x("pop", Wc("l6", "word") / FPS, 0.26)] + [x("tick", Wc("l6", w) / FPS, 0.24) for w in ("date", "owner", "status")] + [x("chime", Wc("l6", "fix") / FPS, 0.28)]
sfx += [x("pop", Wc("l6b", w) / FPS, 0.26) for w in ("plan", "deleting", "stop")]
sfx += [x("step", (L["l7"]["sf"] - 4 + 8 + i * 11) / FPS, 0.2) for i in range(4)] + [x("chime", Wc("l7", "skills") / FPS, 0.3), x("sparkle", (L["l7"]["ef"] + 8) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": 26.0, "mood": "demo"}, {"t0": 26.0, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s; words", len(words), "; scenes", {k: [round(v[0], 1), round(v[1], 1)] for k, v in sc.items()})
