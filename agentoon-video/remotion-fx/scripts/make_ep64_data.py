#!/usr/bin/env python3
"""Ep64 timeline: per-line frames, ASR-aligned word times (faster-whisper in the scratch venv), merged display words (SKILL.md, social-caption, ZIP), Dawoud lip envelope, SFX/music plan."""
import json, wave, re, subprocess, difflib, numpy as np, os
E = "../episodes/64-style5-claude-masterclass-class07/"; FPS = 30
d = json.load(open(E + "audio/dialog_timing.json")); END = d["total"] + 2.6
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
os.makedirs("/tmp/a64", exist_ok=True); paths = []
for l in d["lines"]:
    p = f"/tmp/a64/{l['id']}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True); paths.append(p)
r = subprocess.run([VENV, "-c", asr_src] + paths, capture_output=True, text=True); asr = json.loads(r.stdout.strip().splitlines()[-1])
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
def env(name):
    w = wave.open(E + f"audio/{name}.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16 if w.getsampwidth() == 2 else np.float32).astype(float)
    n = int(END * FPS); a = []
    for f in range(n):
        s = x[int(f / FPS * sr):int((f + 1) / FPS * sr)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
    a = np.array(a); p = np.percentile(a[a > 0.002 * (32768 if w.getsampwidth() == 2 else 1)], 98) if (a > 0).any() else 1
    a = np.clip(a / p, 0, 1.2); a = np.convolve(a, np.array([.25, .5, .25]), mode="same"); return [round(float(v), 3) for v in np.clip(a, 0, 1)]
words = []; lines = []
for l in d["lines"]:
    sf0, ef0 = round(l["start"] * FPS), round(l["end"] * FPS); lines.append({"id": l["id"], "sf": sf0, "ef": ef0, "text": l["show"]})
    sw = l["text"].split(); aw = asr[f"/tmp/a64/{l['id']}.wav"]; a = [norm(x) for x in sw]; b = [norm(x[0]) for x in aw]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False); t = [None] * len(sw)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): t[i + k] = (aw[j + k][1], aw[j + k][2])
    dur = l["end"] - l["start"]
    for i in range(len(sw)):
        if t[i] is None:
            p = max([k for k in range(i) if t[k]], default=None); q = min([k for k in range(i + 1, len(sw)) if t[k]], default=None)
            t0 = t[p][1] if p is not None else 0.0; t1 = t[q][0] if q is not None else dur
            gap = [k for k in range(len(sw)) if t[k] is None and (p is None or k > p) and (q is None or k < q)]
            j = gap.index(i); step = (t1 - t0) / len(gap); t[i] = (t0 + step * j, t0 + step * (j + 1))
    lw = [{"w": w, "line": l["id"], "s": round(sf0 + t[i][0] * FPS), "e": round(sf0 + t[i][1] * FPS)} for i, w in enumerate(sw)]
    # merge spoken forms into their display forms so captions read "/context", "/compact", "/clear"
    out = []; i = 0
    while i < len(lw):
        seq = [norm(x["w"]) for x in lw[i:i + 2]]
        if seq[0] == "slash" and len(seq) > 1 and seq[1] in ("context", "compact", "clear"): out.append({**lw[i], "w": "/" + lw[i + 1]["w"], "e": lw[i + 1]["e"]}); i += 2; continue
        out.append(lw[i]); i += 1
    words += out
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "lines": lines, "words": words, "lipE": env("narration")}, open("public/data/ep64-timeline.json", "w"))
L = {l["id"]: l for l in lines}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
def Wc(lid, word, nth=0):
    ws = [w for w in words if w["line"] == lid and word in norm(w["w"])]; return (ws[nth] if nth < len(ws) else ws[0])["s"] if ws else L[lid]["sf"]
sfx = [x("power", 0.15, 0.5)]
for lid in ("l1b", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "l9"): sfx.append(x("whoosh", (L[lid]["sf"] - 4) / FPS, 0.16))
sfx += [x("tick", (L["l1"]["sf"] + 8) / FPS, 0.24), x("chime", Wc("l1", "tokens") / FPS, 0.3)] + [x("pop", (L["l1"]["sf"] + t) / FPS, 0.22) for t in (64, 92, 120)]
sfx += [x("pop", (L["l1b"]["sf"] + 4 + 5 * k) / FPS, 0.22) for k in range(6)]
sfx += [x("pop", Wc("l2", w) / FPS, 0.24) for w in ("conversation", "attachments", "tools", "longer")] + [x("chime", Wc("l2", "consume") / FPS, 0.28)]
sfx += [x("tick", Wc("l3", w) / FPS, 0.26) for w in ("settings", "usage", "session", "weekly")] + [x("pop", Wc("l3b", "resets") / FPS, 0.24)]
sfx += [x("pop", Wc("l4", "unrelated") / FPS, 0.24), x("tick", Wc("l4", "new") / FPS, 0.3), x("chime", Wc("l4", "new") / FPS + 0.6, 0.26)]
sfx += [x("type", (L["l5"]["sf"] + 6) / FPS, 0.26, dur=0.9, cps=12), x("pop", Wc("l5", "shows") / FPS, 0.26), x("tick", Wc("l5", "occupying") / FPS, 0.24), x("tick", Wc("l5", "window") / FPS, 0.24)]
sfx += [x("type", (Wc("l6", "compact") - 2) / FPS, 0.26, dur=2.0, cps=34), x("chime", (Wc("l6", "compact") + 70) / FPS, 0.3), x("pop", Wc("l6", "summarizes") / FPS, 0.26), x("pop", Wc("l6b", "lose") / FPS, 0.24)]
sfx += [x("pop", Wc("l7", "save") / FPS, 0.24), x("type", (Wc("l7", "clear") - 4) / FPS, 0.24, dur=0.5, cps=12), x("sparkle", (Wc("l7", "clear") + 20) / FPS, 0.26), x("pop", Wc("l7b", "delete") / FPS, 0.24), x("tick", Wc("l7b", "reset") / FPS, 0.26)]
sfx += [x("pop", Wc("l8", w) / FPS, 0.26) for w in ("lower", "research", "connected")] + [x("chime", Wc("l8", "need") / FPS, 0.26)]
sfx += [x("step", (L["l9"]["sf"] - 10 + i * 11) / FPS, 0.2) for i in range(3)] + [x("chime", Wc("l9", "smarter") / FPS, 0.3), x("sparkle", (L["l9"]["ef"] + 8) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": END - 14, "mood": "demo"}, {"t0": END - 14, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s; words", len(words), "; lines", {l["id"]: (round(l["sf"] / FPS, 1), round(l["ef"] / FPS, 1)) for l in lines})
