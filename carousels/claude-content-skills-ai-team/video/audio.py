#!/usr/bin/env python3
"""Original 8s soundtrack for the Agentoon.ai intro (synthesised with numpy; no samples, no copyrighted music).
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
    add(sub, at, 0.10 * (0.6 if at < 2 else 1))
# pentatonic plucks (A minor penta) from 2.0s
scale = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
pat = [0, 2, 4, 5, 4, 2, 1, 3]
for k in range(int((DUR - 2.0) / 0.25)):
    at = 2.0 + 0.25 * k
    f = scale[pat[k % len(pat)]] * (2 if (k // 8) % 2 else 1)
    p = tone(f, 0.35) * env(int(0.35 * SR), .004, .09) + 0.3 * tone(f * 2, 0.35) * env(int(0.35 * SR), .003, .05)
    add(p, at, 0.045, pan=((k % 5) - 2) * 0.2)
# ---- SFX ----
# 0.40 switch-on: rising sweep + click
add(sweep(180, 2400, 0.45) * env(int(0.45 * SR), .02, .45, 2) * 0.5, 0.40, 0.16)
add(noise(0.05) * env(int(0.05 * SR), .001, .03), 0.40, 0.10)
# 0.82 cinematic impact
imp = sweep(120, 38, 0.9) * env(int(0.9 * SR), .002, .5)
n1 = lp(noise(0.9), 60) * env(int(0.9 * SR), .002, .25) * 0.6
imp[: len(n1)] += n1
add(imp, 0.82, 0.55)
add(sweep(900, 200, 0.5) * env(int(0.5 * SR), .002, .2) * 0.4, 0.82, 0.12)
# 1.25 text blips (3 quick ticks)
for k in range(3): add(tone(1400 + k * 200, 0.06) * env(int(0.06 * SR), .001, .04), 1.25 + 0.07 * k, 0.07)
# 2.0 robot rise shimmer
add(sweep(300, 1800, 0.5) * env(int(0.5 * SR), .05, .4, 2) * 0.4, 2.0, 0.12)
add(tone(880, 0.6) * env(int(0.6 * SR), .01, .35), 2.35, 0.0)
# module pops
for k, at in enumerate([2.35, 2.6, 2.85, 3.1, 3.35, 3.6]):
    f = [880, 988, 1175, 1319, 1568, 1760][k]
    add((tone(f, 0.18) + 0.4 * tone(f * 1.5, 0.18)) * env(int(0.18 * SR), .002, .09), at, 0.11, pan=(-0.5 if k < 3 else 0.5))
    add(sweep(200, 600, 0.12) * env(int(0.12 * SR), .002, .06), at, 0.06)
# card flips (outputs)
for k in range(6):
    at = 4.0 + 0.15 * k
    sig = lp(noise(0.1), 8) * env(int(0.1 * SR), .001, .05) * 0.6
    tk = tone(2200 + 160 * k, 0.05) * env(int(0.05 * SR), .001, .03) * 0.5
    sig[: len(tk)] += tk
    add(sig, at + 0.2, 0.11, pan=(-0.5 if k < 3 else 0.5))
# flip back softer
for k in range(6): add(tone(1200 - 60 * k, 0.05) * env(int(0.05 * SR), .001, .03), 5.45 + 0.07 * k + 0.2, 0.05)
# 6.02 hero impact
imp2 = sweep(150, 42, 1.1) * env(int(1.1 * SR), .002, .6)
n2 = lp(noise(1.0), 50) * env(int(1.0 * SR), .002, .3) * 0.5
imp2[: len(n2)] += n2
add(imp2, 6.02, 0.60)
sh = sum(tone(f, 1.0) * env(int(1.0 * SR), .01, .6) for f in (880, 1318.5, 1760, 2637))
add(sh / 4, 6.04, 0.12)
# 6.6 swipe pill tick + 7.5 whoosh transition
add(tone(1760, 0.08) * env(int(0.08 * SR), .001, .05), 6.6, 0.08)
wh = lp(noise(0.55), 25) * np.sin(np.pi * np.arange(int(0.55 * SR)) / int(0.55 * SR)) ** 2
add(wh, 7.45, 0.35, pan=0.3)
# master: gentle limiter + normalise to -2 dBFS
st = np.stack([L, R], 1)
st = np.tanh(st * 1.4) / np.tanh(1.4)
peak = np.max(np.abs(st)); st = st / peak * (10 ** (-2 / 20))
fin = np.minimum(1, (DUR - t) / 0.25)[:, None]; st *= fin
pcm = (st * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1], "peak dBFS", 20 * np.log10(np.max(np.abs(st))))
