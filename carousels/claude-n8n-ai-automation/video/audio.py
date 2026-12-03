#!/usr/bin/env python3
"""Original 8s soundtrack for the Agentoon.ai Claude x n8n intro (no voice, no samples) (synthesised with numpy; no samples, no copyrighted music).
Music: soft A-minor pad + pentatonic plucks (low level). SFX: switch-on rise, impacts, module blips, card ticks, swipe whoosh.
Usage: python3 audio.py out.wav"""
import sys, wave
import numpy as np
SR = 48000; DUR = 8.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def env(n, a=0.005, d=0.2, p=3.0):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d * p / 3)
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def tone(f, d, shape="sin"):
    x = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * x)
def sweep(f0, f1, d):
    x = np.arange(int(d * SR)) / SR
    f = f0 * (f1 / f0) ** (x / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d):
    return rng.standard_normal(int(d * SR))
def lp(sig, k=40):
    return np.convolve(sig, np.ones(k) / k, mode="same")
# ---- music: pad ----
pad = np.zeros(N)
for f, g in [(110.0, .5), (164.81, .35), (220.0, .3), (261.63, .22), (329.63, .14)]:
    for dt in (-0.6, 0.0, 0.7):
        pad += g * np.sin(2 * np.pi * (f + dt) * t + rng.uniform(0, 6.28)) / 3
lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t)
fade = np.minimum(1, t / 1.2) * np.minimum(1, (DUR - t) / 0.5)
pad *= lfo * fade * 0.10
L += pad; R += pad * 0.95
# soft pulse (kick-like sub every 0.5s from 0.8s)
for k in range(int((DUR - 0.8) / 0.5)):
    at = 0.8 + 0.5 * k
    sub = sweep(70, 45, 0.25) * env(int(0.25 * SR), .002, .12)
    add(sub, at, 0.05 * (0.6 if at < 2 else 1))
# pentatonic plucks (A minor penta) from 2.0s
scale = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
pat = [0, 2, 4, 5, 4, 2, 1, 3]
for k in range(int((DUR - 2.0) / 0.25)):
    at = 2.0 + 0.25 * k
    f = scale[pat[k % len(pat)]] * (2 if (k // 8) % 2 else 1)
    p = tone(f, 0.35) * env(int(0.35 * SR), .004, .09) + 0.3 * tone(f * 2, 0.35) * env(int(0.35 * SR), .003, .05)
    add(p, at, 0.025, pan=((k % 5) - 2) * 0.2)
# ---- SFX ----
def click(at, f=3000, g=0.10, pan=0.0):
    s = lp(noise(0.03), 3) * env(int(0.03 * SR), .0005, .012) + 0.5 * tone(f, 0.03) * env(int(0.03 * SR), .0005, .008)
    add(s, at, g, pan)
# soft keyboard clicks 2.0-4.4 (Claude "typing" the workflow) and 4.1-5.9 (nodes)
for k, at in enumerate(np.cumsum(rng.uniform(0.07, 0.16, 26)) + 2.0):
    if at < 4.4: click(at, 2400 + 500 * rng.random(), 0.09, pan=rng.uniform(-.4, .4))
# 0.35 soft rise-in
add(sweep(180, 1600, 0.6) * env(int(0.6 * SR), .05, .6, 2) * 0.4, 0.35, 0.07)
# 2.4 activation: digital connection sweep + chime
add(sweep(300, 2200, 0.7) * env(int(0.7 * SR), .02, .5, 2) * 0.5, 2.4, 0.12)
add(tone(880, 0.5) * env(int(0.5 * SR), .005, .3), 2.5, 0.07)
# 2.55-3.6 nodes snap: short digital blips
for k, at in enumerate([2.55, 2.73, 2.91, 3.09]):
    add((tone(1046 * 2 ** (k / 4), 0.14) + 0.4 * tone(2093, 0.14)) * env(int(0.14 * SR), .002, .07), at + 0.35, 0.08, pan=-0.3 + 0.2 * k)
# 3.5 link established: two-note confirm
add(tone(1318, 0.2) * env(int(0.2 * SR), .003, .12), 3.5, 0.07); add(tone(1760, 0.3) * env(int(0.3 * SR), .003, .2), 3.62, 0.07)
# 4.15-5.55 workflow nodes appear: ticks
for k, at in enumerate([4.15, 4.5, 4.85, 5.2, 5.55]):
    add(tone(1500 + 120 * k, 0.07) * env(int(0.07 * SR), .001, .04), at, 0.07, pan=-0.2 + 0.1 * k)
    click(at + 0.05, 3400, 0.07)
# 6.1 success ping
add((tone(1568, 0.4) + tone(2093, 0.4)) * env(int(0.4 * SR), .002, .22), 6.1, 0.06)
# 6.02 ONE restrained impact
imp2 = sweep(150, 46, 1.0) * env(int(1.0 * SR), .002, .55)
n2 = lp(noise(0.9), 50) * env(int(0.9 * SR), .002, .25) * 0.4
imp2[: len(n2)] += n2
add(imp2, 6.02, 0.38)
# 6.65 pill tick + 7.0 soft transition swish
add(tone(1760, 0.08) * env(int(0.08 * SR), .001, .05), 6.65, 0.06)
wh = lp(noise(0.5), 25) * np.sin(np.pi * np.arange(int(0.5 * SR)) / int(0.5 * SR)) ** 2
add(wh, 6.95, 0.22, pan=0.3)
# master
st = np.stack([L, R], 1)
st = np.tanh(st * 1.4) / np.tanh(1.4)
peak = np.max(np.abs(st)); st = st / peak * (10 ** (-4 / 20))
fin = np.minimum(1, (DUR - t) / 0.3)[:, None]; st *= fin
pcm = (st * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1], "peak dBFS", 20 * np.log10(np.max(np.abs(st))))
