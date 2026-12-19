#!/usr/bin/env python3
"""Ep52 (Fastsh) data + audio: concatenates the 7 Alan lines (ElevenLabs), builds timeline JSON (frames, lines, word starts from ElevenLabs word timings,
robot lip envelope), SFX/music plan, then the kit mix + faint room tone -> -15 LUFS -> public/audio/ep52-mix.wav."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os, wave
E = "../episodes/52-style2-fastsh-claude-code/"; FPS = 30; SR = 48000; GAP = 0.10
TXT = {d["id"]: d["text"] for d in json.load(open(E + "audio/robot_lines.json"))}
SHOW = lambda t: t.replace("Fast S H", "Fastsh").replace("Agentoon dot A I", "Agentoon.ai")
def est_words(text, x, sr, t0):
    """Local Chatterbox gives no word timings: estimate word starts proportionally (length + punctuation pauses) between the first and last audible sample."""
    pk = np.abs(x).max(); idx = np.where(np.abs(x) > 0.02 * pk)[0]; a, b = idx[0] / sr, idx[-1] / sr
    ws = text.split(); wt_ = [len(w) + (7 if w[-1] in ",;:" else 0) + (11 if w[-1] in ".?!" else 0) for w in ws]; tot = sum(wt_); acc = 0; out = []
    for w, k in zip(ws, wt_): out.append((w, t0 + a + (b - a) * acc / tot)); acc += k
    return out
SC = {"l1": "s1", "l2": "s2", "l3": "s3", "l4": "s4", "l5": "s5", "l6": "s6", "l7": "s7"}
ids = list(TXT); clips = []; t = 0.0; lines = []
for i in ids:
    wav = E + f"audio/robot/{i}.wav"
    x, sr = sf.read(wav, dtype="float32")
    if sr != 24000: raise SystemExit("expected 24 kHz")
    dur = len(x) / sr; est = est_words(SHOW(TXT[i]), x, sr, t)
    clips.append((t, x))
    lines.append({"id": i, "scene": SC[i], "sf": round(t * FPS), "ef": round((t + dur) * FPS), "text": SHOW(TXT[i]), "words": [[w, round(s_ * FPS)] for w, s_ in est]})
    t += dur + GAP
speech_end = t - GAP; END = speech_end + 0.7; n = int(END * 24000)
buf = np.zeros(n, dtype=np.float32)
for s, x in clips:
    a = int(s * 24000); buf[a:a + len(x)] += x[: n - a]
sf.write(E + "audio/narration.wav", buf, 24000)
def lip():
    a = []
    for f in range(round(END * FPS)):
        s = buf[int(f / FPS * 24000):int((f + 1) / FPS * 24000)]; a.append(float(np.sqrt((s ** 2).mean())) if len(s) else 0.0)
    a = np.array(a); p = np.percentile(a[a > 1e-3], 98) if (a > 1e-3).any() else 1
    a = np.clip(a / p, 0, 1.2); a = np.convolve(a, np.array([.25, .5, .25]), mode="same"); return [round(float(v), 3) for v in np.clip(a, 0, 1)]
starts = [0.0] + [l["sf"] / FPS - 0.12 for l in lines[1:]]
scenes = [{"id": l["scene"], "start": round(starts[k] * FPS), "len": (round(starts[k + 1] * FPS) if k + 1 < len(lines) else round(END * FPS)) - round(starts[k] * FPS)} for k, l in enumerate(lines)]
os.makedirs("public/data", exist_ok=True)
json.dump({"fps": FPS, "frames": round(END * FPS), "scenes": scenes, "lines": lines, "lipR": lip()}, open("public/data/ep52-timeline.json", "w"))
L = {l["id"]: l for l in lines}
def wt(i, w, k=0):  # absolute second of the k-th word starting with w
    c = [s for ww, s in L[i]["words"] if ww.lower().startswith(w.lower())]; return c[k] / FPS
x = lambda n, t, g, **k: {"name": n, "t": round(t, 3), **k, "gain": g}
sfx = [x("power", 0.1, 0.4)]
for s in scenes[1:]: sfx.append(x("whoosh", s["start"] / FPS - 0.1, 0.16))
sfx += [x("tick", wt("l1", "twice"), .3), x("pop", wt("l2", "native"), .3), x("pop", wt("l3", "keeps"), .3), x("tick", wt("l3", "batches"), .3), x("sparkle", wt("l3", "Fewer"), .3)]
sfx += [x("tick", wt("l4", "thirty"), .3), x("tick", wt("l4", "twenty"), .3), x("tick", wt("l4", "Eleven"), .3), x("tick", wt("l4", "two"), .3), x("tick", wt("l4", "API"), .3), x("chime", wt("l4", "forty"), .4)]
sfx += [x("pop", wt("l5", "x86"), .3), x("pop", wt("l5", "ARM64"), .3), x("type", wt("l5", "verify"), .24, dur=1.8, cps=26), x("type", wt("l5", "dash") + .3, .24, dur=1.5, cps=26), x("tick", wt("l5", "SHA"), .3)]
sfx += [x("type", wt("l6", "install") + .1, .24, dur=1.6, cps=26), x("pop", wt("l6", "review"), .3), x("tick", wt("l6", "restart"), .3), x("type", wt("l6", "Fast"), .24, dur=0.8, cps=20), x("chime", L["l6"]["ef"] / FPS - .1, .3)]
sfx += [x("pop", wt("l7", "Codex"), .3), x("pop", wt("l7", "Google"), .3), x("sparkle", wt("l7", "follow") + .8, .4)]
json.dump({"total": round(END, 2), "music": [{"t0": 0, "t1": 6.0, "mood": "hook"}, {"t0": 6.0, "t1": END - 9, "mood": "demo"}, {"t0": END - 9, "t1": END, "mood": "result"}], "sfx": sfx}, open(E + "episode.json", "w"))
subprocess.run(["python3", "../kit/py/build_audio.py", "mix", E + "episode.json"], check=True)
nn = int(END * SR); rs = np.random.RandomState(52); tt = np.arange(nn) / SR
def lp(x_, k): return np.convolve(x_, np.ones(k) / k, "same")
o = lp(lp(rs.randn(nn), 140), 70); o = o / np.sqrt(np.mean(o ** 2)); fade = np.minimum(np.clip(tt / 1.0, 0, 1), np.clip((END - tt) / 2.0, 0, 1))
amb = (o * (0.8 + 0.2 * np.sin(2 * np.pi * tt / 11.0)) * 0.008) * fade + np.sin(2 * np.pi * 46 * tt) * np.exp(-np.clip(tt - 0.1, 0, None) / 0.8) * (tt > 0.1) * 0.04
sf.write(E + "audio/ambience.wav", np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", E + "audio/mix.wav", "-i", E + "audio/ambience.wav", "-filter_complex", "[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", E + "audio/mix_amb.wav"], check=True)
os.makedirs("public/audio", exist_ok=True); shutil.copy(E + "audio/mix_amb.wav", "public/audio/ep52-mix.wav")
print("frames", round(END * FPS), "END", round(END, 2), "s; speech", round(speech_end, 2), [(s["id"], s["start"], s["len"]) for s in scenes])
