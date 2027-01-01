#!/usr/bin/env python3
"""Ep63 audio: kit mix (voice + original music + quiet SFX) + warm evening atmosphere (soft air, a major pad, distant city hush, a few dusk-bird chirps early) -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/63-style5-claude-masterclass-class06/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep63-timeline.json')); total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(63); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def sm(x, a, b): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
room = (np.sin(2 * np.pi * 60 * t) * 0.0014 + np.sin(2 * np.pi * 120 * t) * 0.0007) * fade
thump = np.sin(2 * np.pi * 52 * t) * np.exp(-np.clip(t - 0.12, 0, None) / 0.7) * (t > 0.12) * 0.05
air = rs.randn(n); air = lp(air, 24) - lp(air, 600); air /= np.sqrt(np.mean(air ** 2)); air *= 0.009 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 9.0))
city = lp(lp(rs.randn(n), 140), 70); city /= np.sqrt(np.mean(city ** 2)); city *= 0.006 * sm(t, total * 0.45, total * 0.85)          # distant evening city hush grows as the lights come on
pad = sum(np.sin(2 * np.pi * fr * t + k) * g for k, (fr, g) in enumerate([(98.0, 1.0), (123.47, 0.7), (146.83, 0.8), (196.0, 0.5), (246.94, 0.35), (293.66, 0.3)])); pad *= 0.0042 * sm(t, 1.0, 9.0) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 8.0))   # warm G-major pad
chirp = np.zeros(n)
for c in (4.2, 6.9, 11.5, 15.3):                                                                                                       # a few soft dusk-bird chirps early on
    for k in range(3):
        a = int((c + k * 0.16) * SR); L = int(0.09 * SR); tt = np.arange(L) / SR; chirp[a:a + L] += np.sin(2 * np.pi * (3200 + 900 * k) * tt + 6 * np.sin(2 * np.pi * 14 * tt)) * np.hanning(L) * 0.006
amb = (room + thump + air + city + pad + chirp) * fade
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep63-mix.wav'); print('audio ok', round(total, 1), 's')
