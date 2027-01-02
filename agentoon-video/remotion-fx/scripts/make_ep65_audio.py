#!/usr/bin/env python3
"""Ep65 audio: kit mix (voice + original music + quiet SFX) + golden sunset into night (soft air, a warm pad, city hush that grows, a few dusk-bird chirps early, crickets late) -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/65-style5-claude-masterclass-class08/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep65-timeline.json')); total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(65); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def sm(x, a, b): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
room = (np.sin(2 * np.pi * 60 * t) * 0.0014 + np.sin(2 * np.pi * 120 * t) * 0.0007) * fade
thump = np.sin(2 * np.pi * 52 * t) * np.exp(-np.clip(t - 0.12, 0, None) / 0.7) * (t > 0.12) * 0.05
air = rs.randn(n); air = lp(air, 24) - lp(air, 600); air /= np.sqrt(np.mean(air ** 2)); air *= 0.009 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 9.0))
city = lp(lp(rs.randn(n), 140), 70); city /= np.sqrt(np.mean(city ** 2)); city *= 0.0065 * sm(t, 1.0, total * 0.6)          # distant evening city hush grows as the lights come on
pad = sum(np.sin(2 * np.pi * fr * t + k) * g for k, (fr, g) in enumerate([(110.0, 1.0), (138.59, 0.7), (164.81, 0.8), (220.0, 0.5), (277.18, 0.35), (329.63, 0.3)])); pad *= 0.0042 * sm(t, 1.0, 9.0) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 8.0))   # warm G-major pad
chirp = np.zeros(n)
for c in (2.4, 5.6, 9.1, 13.8, 19.5, 26.2):                                                                                                       # a few soft dusk-bird chirps early on
    for k in range(3):
        a = int((c + k * 0.16) * SR); L = int(0.09 * SR); tt = np.arange(L) / SR; chirp[a:a + L] += np.sin(2 * np.pi * (3200 + 900 * k) * tt + 6 * np.sin(2 * np.pi * 14 * tt)) * np.hanning(L) * 0.006
cr = np.zeros(n)
for st in np.arange(total * 0.55, total - 1.5, 0.37):                                                                                                    # soft night crickets as the evening settles
    a = int(st * SR); L2 = int(0.05 * SR); tt = np.arange(L2) / SR
    if a + L2 < n: cr[a:a + L2] += np.sin(2 * np.pi * 4300 * tt) * np.hanning(L2) * 0.0022 * sm(np.array([st]), total * 0.55, total * 0.8)[0]
amb = (room + thump + air + city + pad + chirp + cr) * fade
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep65-mix.wav'); print('audio ok', round(total, 1), 's')
