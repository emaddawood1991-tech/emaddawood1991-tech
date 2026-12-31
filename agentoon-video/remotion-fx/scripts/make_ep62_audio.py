#!/usr/bin/env python3
"""Ep62 audio: kit mix (voice + original music + quiet SFX) + synthetic city hush, soft distant firework thumps and a gentle crowd murmur synced to scene times -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/62-style4-dubai-nye-2027/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep62-timeline.json')); S = {s['id']: s for s in tl['scenes']}; total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(62); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def win(a, b, fi=1.0, fo=1.0):
    w = np.zeros(n); i0, i1 = int(a * SR), min(n, int(b * SR)); w[i0:i1] = 1
    r = np.minimum(np.clip((t - a) / fi, 0, 1), np.clip((b - t) / fo, 0, 1)); return w * r
sec = lambda sid: (S[sid]['start'] / FPS, (S[sid]['start'] + S[sid]['len']) / FPS)
o = lp(lp(rs.randn(n), 140), 70); o = o / np.sqrt(np.mean(o ** 2)); swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / 8.0)
amb = o * swell * win(0, total, 1.0, 2.0) * 0.012                         # low city hush
sub = np.sin(2 * np.pi * 46 * t) * np.exp(-np.clip(t - 0.15, 0, None) / 0.9) * (t > 0.15) * 0.05   # soft impact under the hook headline
def boom(at, g=0.05):                                                       # distant firework thump: low sine pulse + short filtered crackle
    d = np.clip(t - at, 0, None); e = np.exp(-d / 0.28) * (t >= at)
    c = lp(rs.randn(n), 9) * np.exp(-d / 0.5) * (t >= at + 0.05) * 0.5
    return (np.sin(2 * np.pi * 58 * t) * e + c) * g
fx = np.zeros(n)
for sid, offs in (('s5', [0.6, 1.3, 2.1]), ('s6', [1.7, 2.9, 4.4, 5.3, 6.2]), ('s7', [2.0, 3.0, 4.0]), ('s8', [0.4, 0.8, 1.3, 2.3, 2.9, 3.7, 4.6, 5.3])):
    a, b = sec(sid)
    for k in offs:
        if a + k < b: fx += boom(a + k, 0.045)
crowd = lp(rs.randn(n), 30) * (win(*sec('s5'), 1, 1) + win(*sec('s6'), 1, 1) * 0.8) * 0.02       # faint crowd murmur
mono = amb + sub + fx + crowd
sf.write(E + 'audio/ambience.wav', np.stack([mono, mono], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', '-ac', '2', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep62-mix.wav')
print('audio ok', round(total, 1), 's')
