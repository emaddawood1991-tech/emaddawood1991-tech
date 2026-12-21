#!/usr/bin/env python3
"""Ep55 audio: kit mix (voice + original music + quiet SFX) + rain bed (ducked under key explanations) + office room tone -> -15 LUFS."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E = '../episodes/55-style5-claude-masterclass-class02/'; FPS = 30; SR = 48000
tl = json.load(open('public/data/ep55-timeline.json')); total = tl['frames'] / FPS
ep = json.load(open(E + 'episode.json'))
subprocess.run(['python3', '../kit/py/build_audio.py', 'mix', E + 'episode.json'], check=True)
n = int(total * SR); rs = np.random.RandomState(55); t = np.arange(n) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
# rain: broadband hiss (high-passed) + sparse droplet ticks; ducked 40% under the teaching lines (the voice sits above anyway)
hiss = rs.randn(n); hiss = hiss - lp(hiss, 60); hiss = lp(hiss, 3); hiss /= np.sqrt(np.mean(hiss ** 2))
drops = np.zeros(n); idx = rs.randint(0, n, int(total * 22)); drops[idx] = rs.rand(len(idx)) * 1.0; drops = lp(drops, 5) * 14
rain = (hiss * 0.8 + drops * 0.6) * 0.012
duck = np.ones(n)
for l in tl['lines']:
    if l['id'] in ('l3', 'l4', 'l5', 'l6', 'l8', 'l8b', 'l9', 'l10'):
        a, b = int(l['sf'] / FPS * SR), int(l['ef'] / FPS * SR); duck[a:b] = 0.55
duck = lp(duck, int(0.35 * SR))
fade = np.minimum(np.clip(t / 1.0, 0, 1), np.clip((total - t) / 2.0, 0, 1))
room = (np.sin(2 * np.pi * 60 * t) * 0.0014 + np.sin(2 * np.pi * 120 * t) * 0.0007) * fade          # faint HVAC / office hum
thump = np.sin(2 * np.pi * 52 * t) * np.exp(-np.clip(t - 0.12, 0, None) / 0.7) * (t > 0.12) * 0.05    # one low hit on the hook
words = tl['words']
def wf(lid, w, nth=0):
    ws = [q for q in words if q['line'] == lid and w in ''.join(c for c in q['w'].lower() if c.isalnum())]; return (ws[nth] if nth < len(ws) else ws[0])['s'] / FPS
# subtle supercar pass-by (band-passed noise swell, Doppler-like pan of pitch) under the analogy
c0 = wf('l2', 'supercar'); m = int(1.1 * SR); tc = np.arange(m) / SR
car = rs.randn(m); car = lp(car, 14) - lp(car, 90); car /= (np.abs(car).max() + 1e-9)
carenv = np.sin(np.pi * np.clip(tc / 1.1, 0, 1)) ** 2 * (0.5 + 0.5 * np.sin(2 * np.pi * (46 + 40 * tc / 1.1) * tc))
car = car * carenv * 0.05; i0 = int(c0 * SR); car_full = np.zeros(n); car_full[i0:i0 + m] = car[:max(0, min(m, n - i0))]
# soft distant thunder (low-passed noise swells) at the hook tail and the Opus scene
def thunder(t0, amp):
    k = int(3.2 * SR); tt = np.arange(k) / SR; z = lp(rs.randn(k), 900); z /= (np.abs(z).max() + 1e-9); env = np.clip(tt / 0.5, 0, 1) * np.exp(-np.clip(tt - 0.5, 0, None) / 1.1)
    out = np.zeros(n); a = int(t0 * SR); out[a:a + k] = (z * env * amp)[:max(0, min(k, n - a))]; return out
tl_ = thunder(wf('l1', 'right') + 0.6, 0.05) + thunder(wf('l6', 'start') + 0.3, 0.06)
amb = rain * duck * fade + room + thump + car_full + tl_
sf.write(E + 'audio/ambience.wav', np.stack([amb, amb], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E + 'audio/mix.wav', '-i', E + 'audio/ambience.wav', '-filter_complex', '[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', E + 'audio/mix_amb.wav'], check=True)
os.makedirs('public/audio', exist_ok=True); shutil.copy(E + 'audio/mix_amb.wav', 'public/audio/ep55-mix.wav'); print('audio ok', round(total, 1), 's')
