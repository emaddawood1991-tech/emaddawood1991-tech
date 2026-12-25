#!/usr/bin/env python3
"""Windows+R Part 8 timeline: per-line frames, ASR-aligned word times (faster-whisper in the scratch venv), lip envelope from narration.wav. Output: public/data/win8-timeline.json (WinRun7 format)."""
import json, wave, re, subprocess, difflib, numpy as np, os
E = "../episodes/59-windows-run-part8/"; FPS = 30; TAIL = 3.0
d = json.load(open(E + "audio/dialog_timing.json")); END = max(l["end"] for l in d["lines"]) + TAIL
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
os.makedirs("/tmp/a59", exist_ok=True); paths = []
for l in d["lines"]:
    p = f"/tmp/a59/{l['id']}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + f"audio/dawoud/{l['id']}.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True); paths.append(p)
r = subprocess.run([VENV, "-c", asr_src] + paths, capture_output=True, text=True); asr = json.loads(r.stdout.strip().splitlines()[-1])
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
words = []; lines = []
for l in d["lines"]:
    sf0, ef0 = round(l["start"] * FPS), round(l["end"] * FPS); lines.append({"id": l["id"], "sf": sf0, "ef": ef0})
    sw = l["text"].split(); aw = asr[f"/tmp/a59/{l['id']}.wav"]; a = [norm(x) for x in sw]; b = [norm(x[0]) for x in aw]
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
    for i, w in enumerate(sw): words.append({"w": w, "line": l["id"], "s": round(sf0 + t[i][0] * FPS), "e": round(sf0 + t[i][1] * FPS)})
x = wave.open(E + "audio/narration.wav"); sr = x.getframerate(); sig = np.frombuffer(x.readframes(x.getnframes()), dtype=np.int16 if x.getsampwidth() == 2 else np.float32).astype(float)
if x.getsampwidth() == 2: sig /= 32768
fps = 24; n = int(len(sig) / sr * fps) + 2
env = np.array([np.sqrt(np.mean(sig[int(i * sr / fps):int((i + 1) * sr / fps)] ** 2) + 1e-12) if int(i * sr / fps) < len(sig) else 1e-6 for i in range(n)])
env = np.convolve(env, [.25, .5, .25], "same"); env = np.clip(env / (np.percentile(env, 98) + 1e-9), 0, 1)
frames = round(END * FPS)
json.dump({"fps": FPS, "frames": frames, "lines": lines, "words": words, "lip": {"fps": fps, "a": [round(float(v), 2) for v in env]}}, open("public/data/win8-timeline.json", "w"))
print(frames, round(frames / FPS, 1), "s;", len(words), "words;", lines)
