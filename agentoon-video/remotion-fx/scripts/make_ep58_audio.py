#!/usr/bin/env python3
"""Ep58 audio: kit mix (voice + original music + quiet SFX) + rain bed (ducked under key explanations) + office room tone -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/58-style5-claude-masterclass-class05/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep58-timeline.json')); total = tl['frames'] / FPS
ep = json.load(open(E + 'episode.json'))
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(58); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
# rain: broadband hiss (high-passed) + sparse droplet ticks; ducked 40% under the teaching lines (the voice sits above anyway)
hiss = rs.randn(n); hiss = hiss - lp(hiss, 60); hiss = lp(hiss, 3); hiss /= np.sqrt(np.mean(hiss ** 2))
drops = np.zeros(n); idx = rs.randint(0, n, int(total * 22)); drops[idx] = rs.rand(len(idx)) * 1.0; drops = lp(drops, 5) * 14
rain = (hiss * 0.8 + drops * 0.6) * 0.012
def sm(x, a, b): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
duck = 1 - sm(t, 20.0, 30.0)               # the rain bed starts to fade at exactly 20.0 s and is gone by 30 s (weather change, see src/fx/weather.ts)
duck = lp(duck, int(0.35 * SR))
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
room = (np.sin(2 * np.pi * 60 * t) * 0.0014 + np.sin(2 * np.pi * 120 * t) * 0.0007) * fade          # faint HVAC / office hum
thump = np.sin(2 * np.pi * 52 * t) * np.exp(-np.clip(t - 0.12, 0, None) / 0.7) * (t > 0.12) * 0.05    # one low hit on the hook
# morning atmosphere: soft 'air' (band-limited noise, slow swell) + a warm major pad (A-C#-E) that fades in as the sun comes out (20 s -> 35 s); both well below the voice
air = rs.randn(n); air = lp(air, 24) - lp(air, 600); air /= np.sqrt(np.mean(air ** 2)); air *= 0.010 * sm(t, 21.0, 34.0) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 9.0))
pad = sum(np.sin(2 * np.pi * fr * t + k) * g for k, (fr, g) in enumerate([(110.0, 1.0), (138.59, 0.7), (164.81, 0.8), (220.0, 0.5), (277.18, 0.35), (329.63, 0.3)])); pad *= 0.0045 * sm(t, 21.0, 36.0) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 7.0))
amb = rain * duck * fade + room + thump + (air + pad) * fade
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep58-mix.wav'); print('audio ok', round(total, 1), 's')
