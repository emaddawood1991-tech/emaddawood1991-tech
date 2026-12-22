#!/usr/bin/env python3
"""Ep57 audio: kit mix (voice + original music + quiet SFX) + rain bed (ducked under key explanations) + office room tone -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/57-style5-claude-masterclass-class04/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep57-timeline.json')); total = tl['frames'] / FPS
ep = json.load(open(E + 'episode.json'))
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(57); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
# rain: broadband hiss (high-passed) + sparse droplet ticks; ducked 40% under the teaching lines (the voice sits above anyway)
hiss = rs.randn(n); hiss = hiss - lp(hiss, 60); hiss = lp(hiss, 3); hiss /= np.sqrt(np.mean(hiss ** 2))
drops = np.zeros(n); idx = rs.randint(0, n, int(total * 22)); drops[idx] = rs.rand(len(idx)) * 1.0; drops = lp(drops, 5) * 14
rain = (hiss * 0.8 + drops * 0.6) * 0.012
duck = np.ones(n)
for l in tl['lines']:
    if l['id'] in ('l3', 'l3b', 'l4', 'l4b', 'l5', 'l6', 'l6b', 'l7'):
        a, b = int(l['sf'] / FPS * SR), int(l['ef'] / FPS * SR); duck[a:b] = 0.55
duck = lp(duck, int(0.35 * SR))
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
room = (np.sin(2 * np.pi * 60 * t) * 0.0014 + np.sin(2 * np.pi * 120 * t) * 0.0007) * fade          # faint HVAC / office hum
thump = np.sin(2 * np.pi * 52 * t) * np.exp(-np.clip(t - 0.12, 0, None) / 0.7) * (t > 0.12) * 0.05    # one low hit on the hook
amb = rain * duck * fade + room + thump
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep57-mix.wav'); print('audio ok', round(total, 1), 's')
