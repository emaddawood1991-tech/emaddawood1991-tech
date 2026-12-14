#!/usr/bin/env python3
"""Ep46 audio: kit mix (voice + original music + quiet SFX) + synthetic ocean, machinery, steel clanks and crane creak synced to scene times -> -15 LUFS mix."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/48-style4-abu-dhabi-follow-the-capital/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep48-timeline.json')); S = {s['id']: s for s in tl['scenes']}; total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(48); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def win(a, b, fi=1.0, fo=1.0):  # amplitude window in seconds with linear fades
    w = np.zeros(n); i0, i1 = int(a * SR), min(n, int(b * SR)); w[i0:i1] = 1
    r = np.minimum(np.clip((t - a) / fi, 0, 1), np.clip((b - t) / fo, 0, 1)); return w * r
sec = lambda sid: (S[sid]['start'] / FPS, (S[sid]['start'] + S[sid]['len']) / FPS)
# ambience: soft low city/room tone with slow swell + a deep, quiet sub-bass hit under the hook headline
x = rs.randn(n); o = lp(lp(x, 120), 60); o = o / np.sqrt(np.mean(o ** 2)); swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / 9.0)
amb_t = o * swell * win(0, total, 1.0, 2.0)
sub = np.sin(2 * np.pi * 48 * t) * np.exp(-np.clip(t - 0.15, 0, None) / 0.9) * (t > 0.15)
amb = amb_t * 0.013 + sub * 0.05
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep48-mix.wav')
os.makedirs('/tmp/pub48/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', '/tmp/pub48/audio/ep48-mix.wav')
print('audio ok', round(total, 1), 's')
