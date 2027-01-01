#!/usr/bin/env python3
"""Ep63 timeline: per-line frames, ASR-aligned word times (faster-whisper in the scratch venv), merged display words (SKILL.md, social-caption, ZIP), Dawoud lip envelope, SFX/music plan."""
import json, wave, re, subprocess, difflib, numpy as np, os
E = "../episodes/63-style5-claude-masterclass-class06/"; FPS = 30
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
os.makedirs("/tmp/a63", exist_ok=True); paths = []
for l in d["lines"]:
    p = f"/tmp/a63/{l['id']}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True); paths.append(p)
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
    sw = l["text"].split(); aw = asr[f"/tmp/a63/{l['id']}.wav"]; a = [norm(x) for x in sw]; b = [norm(x[0]) for x in aw]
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
    # merge spoken forms into their display forms so captions read "SKILL.md", "social-caption", "ZIP"
    out = []; i = 0
    while i < len(lw):
        seq = [norm(x["w"]) for x in lw[i:i + 4]]
        if seq[:4] == ["skill", "dot", "m", "d"]: out.append({**lw[i], "w": "SKILL.md" + re.sub(r"[A-Za-z0-9 ]", "", lw[i + 3]["w"]), "e": lw[i + 3]["e"]}); i += 4; continue
        if seq[:2] == ["social", "caption"]: out.append({**lw[i], "w": "social-caption" + re.sub(r"[A-Za-z0-9 ]", "", lw[i + 1]["w"]), "e": lw[i + 1]["e"]}); i += 2; continue
        if seq[:3] == ["slash", "social", "caption"]: out.append({**lw[i], "w": "/social-caption" + re.sub(r"[A-Za-z0-9 ]", "", lw[i + 2]["w"]), "e": lw[i + 2]["e"]}); i += 3; continue
        if seq[0] == "zip": out.append({**lw[i], "w": lw[i]["w"].upper()})
        else: out.append(lw[i])
        i += 1
    words += out
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "lines": lines, "words": words, "lipE": env("narration")}, open("public/data/ep63-timeline.json", "w"))
L = {l["id"]: l for l in lines}
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
def Wc(lid, word, nth=0):
    ws = [w for w in words if w["line"] == lid and word in norm(w["w"])]; return (ws[nth] if nth < len(ws) else ws[0])["s"] if ws else L[lid]["sf"]
sfx = [x("power", 0.15, 0.5)]
for lid in ("l2", "l3", "l3b", "l4", "l4b", "l5", "l6", "l6b", "l7", "l8"): sfx.append(x("whoosh", (L[lid]["sf"] - 4) / FPS, 0.16))
sfx += [x("pop", Wc("l1", w) / FPS, 0.26) for w in ("typing", "prompt", "every")] + [x("chime", Wc("l1", "reusable") / FPS, 0.3)]
sfx += [x("pop", Wc("l2", w) / FPS, 0.24) for w in ("reusable", "teaches", "specific", "whenever")]
sfx += [x("type", (L["l3"]["sf"] + 24) / FPS, 0.24, dur=6.0, cps=44), x("sparkle", (L["l3"]["ef"] - 6) / FPS, 0.26)]
sfx += [x("pop", Wc("l3b", w) / FPS, 0.26) for w in ("writes", "folder", "zip")] + [x("chime", Wc("l3b", "root") / FPS, 0.28)]
sfx += [x("tick", Wc("l4", w) / FPS, 0.26) for w in ("plugins", "upload", "customize", "skills")] + [x("chime", Wc("l4", "select") / FPS, 0.28)]
sfx += [x("pop", Wc("l4b", "code") / FPS, 0.26), x("tick", Wc("l4b", "switched") / FPS, 0.26)]
sfx += [x("type", (L["l5"]["sf"] + 20) / FPS, 0.24, dur=3.4, cps=44), x("chime", (L["l5"]["sf"] + 140) / FPS, 0.3)]
sfx += [x("pop", Wc("l6", w) / FPS, 0.26) for w in ("skill", "skills")] + [x("tick", Wc("l6", "slash") / FPS, 0.26)]
sfx += [x("type", (L["l6b"]["sf"] + 4) / FPS, 0.24, dur=2.2, cps=40), x("chime", Wc("l6b", "command") / FPS, 0.28)]
sfx += [x("pop", Wc("l7", w) / FPS, 0.26) for w in ("save", "consistency", "context", "once")]
sfx += [x("step", (L["l8"]["sf"] - 10 + i * 11) / FPS, 0.2) for i in range(3)] + [x("chime", Wc("l8", "class") / FPS, 0.3), x("sparkle", (L["l8"]["ef"] + 8) / FPS, 0.4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": END - 14, "mood": "demo"}, {"t0": END - 14, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
print(frames, "frames", round(END, 1), "s; words", len(words), "; lines", {l["id"]: (round(l["sf"] / FPS, 1), round(l["ef"] / FPS, 1)) for l in lines})
