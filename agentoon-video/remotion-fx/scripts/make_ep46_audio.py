#!/usr/bin/env python3
"""Ep46 audio: kit mix (voice + original music + quiet SFX) + synthetic ocean, machinery, steel clanks and crane creak synced to scene times -> -15 LUFS mix."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/46-style4-guggenheim-abu-dhabi/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep46-timeline.json')); S = {s['id']: s for s in tl['scenes']}; total = tl['frames'] / FPS
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(46); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def win(a, b, fi=1.0, fo=1.0):  # amplitude window in seconds with linear fades
    w = np.zeros(n); i0, i1 = int(a * SR), min(n, int(b * SR)); w[i0:i1] = 1
    r = np.minimum(np.clip((t - a) / fi, 0, 1), np.clip((b - t) / fo, 0, 1)); return w * r
sec = lambda sid: (S[sid]['start'] / FPS, (S[sid]['start'] + S[sid]['len']) / FPS)
# ocean: low-passed noise with slow swell, present on the water shots (hook..foundations, opening, finale)
x = rs.randn(n); o = lp(lp(x, 90), 40); o = o / np.sqrt(np.mean(o ** 2)); swell = 0.7 + 0.3 * np.sin(2 * np.pi * t / 7.0)
ocean = o * swell * (win(0, sec('s4')[1], 0.5, 1.5) + 0.8 * win(sec('s9')[0], total, 1.5, 1.0))
# machinery: low rumble + irregular metallic clanks (construction scenes s4-s6)
r = rs.randn(n); rum = lp(r, 400); rum = rum / np.sqrt(np.mean(rum ** 2)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 3.3))
mach = rum * win(sec('s4')[0], sec('s6')[1] - 1, 1.5, 2.0)
clank = np.zeros(n)
for tc in np.arange(sec('s4')[0] + 1.0, sec('s6')[1] - 1.5, 1.7):
    tc += rs.uniform(-0.4, 0.4); i = int(tc * SR); m = min(int(0.35 * SR), n - i); tt = np.arange(m) / SR
    f0 = rs.choice([620, 840, 1130, 1490]); clank[i:i + m] += np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.07) * 0.5 + np.sin(2 * np.pi * f0 * 2.7 * tt) * np.exp(-tt / 0.04) * 0.25
# crane creak: slow pitch-swept filtered tone while the cranes slew (s5)
a, b = sec('s5'); cr = np.sin(2 * np.pi * np.cumsum(180 + 40 * np.sin(2 * np.pi * (t - a) / 4.0)) / SR) * win(a + 0.5, b - 0.5, 1.0, 1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 1.7))
amb = ocean * 0.011 + mach * 0.016 + clank * 0.008 + cr * 0.0045
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep46-mix.wav')
os.makedirs('/tmp/pub46/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', '/tmp/pub46/audio/ep46-mix.wav')
print('audio ok', round(total, 1), 's')
