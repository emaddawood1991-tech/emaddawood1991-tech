#!/usr/bin/env python3
"""Ep53 audio: kit mix (voices + original music + quiet SFX) + a faint gym/lab room tone and a soft sub-bass hit on the hook -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/53-style4-claude-code-fitness-analysis/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep53-timeline.json')); total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(53); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
x = rs.randn(n); o = lp(lp(x, 140), 70); o = o / np.sqrt(np.mean(o ** 2)); swell = 0.8 + 0.2 * np.sin(2 * np.pi * t / 11.0)
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
hum = np.sin(2 * np.pi * 60 * t) * 0.0016 + np.sin(2 * np.pi * 120 * t) * 0.0008     # faint equipment hum
sub = np.sin(2 * np.pi * 46 * t) * np.exp(-np.clip(t - 0.1, 0, None) / 0.8) * (t > 0.1)
amb = (o * swell * 0.011 + hum) * fade + sub * 0.045
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep53-mix.wav')
print('audio ok', round(total, 1), 's')
