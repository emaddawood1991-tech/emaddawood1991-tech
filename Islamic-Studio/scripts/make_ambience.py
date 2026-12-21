#!/usr/bin/env python3
"""Synthesised ambience (original, no third-party samples). Usage: make_ambience.py <preset> <seconds> <out.wav>
preset: parts joined by '+': fountain rain wind birds night room page beads"""
import sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def band(n, lo, hi):
    """Band-limited noise via FFT, soft edges."""
    f = np.fft.rfftfreq(n, 1 / SR)
    s = np.fft.rfft(rng.standard_normal(n))
    s *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    x = np.fft.irfft(s, n)
    return x / (np.abs(x).max() + 1e-9)

def lfo(n, period, phase=0.0):
    return 0.5 + 0.5 * np.sin(2 * np.pi * np.arange(n) / SR / period + phase)

def events(n, per_sec, make):
    out = np.zeros(n)
    for _ in range(int(n / SR * per_sec)):
        e = make()
        i = rng.integers(0, max(n - len(e), 1))
        out[i:i + len(e)] += e[: n - i]
    return out

def tone(dur, f0, f1, decay):
    t = np.arange(int(dur * SR)) / SR
    f = np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * np.minimum(t * 200, 1)

def fountain(n):
    bubbles = events(n, 45, lambda: tone(0.05, f := rng.uniform(500, 1900), f * 1.5, 70) * rng.uniform(0.05, 0.3))
    return band(n, 900, 6500) * (0.2 + 0.05 * lfo(n, 3.1)) + bubbles * 0.5

def rain(n):
    drops = events(n, 70, lambda: tone(0.02, rng.uniform(1500, 5000), 900, 240) * rng.uniform(0.05, 0.4))
    return band(n, 500, 9000) * 0.3 + drops * 0.4

def wind(n):
    return band(n, 80, 500) * (0.15 + 0.35 * lfo(n, 7.3) * lfo(n, 4.1, 1))

def birds(n):
    def call():
        base = rng.uniform(2600, 4200)
        parts = [tone(0.09, base * rng.uniform(0.9, 1.2), base * rng.uniform(1.0, 1.4), 18) for _ in range(rng.integers(2, 5))]
        return np.concatenate([np.concatenate([p, np.zeros(int(0.05 * SR))]) for p in parts]) * rng.uniform(0.08, 0.2)
    return events(n, 0.8, call)

def night(n):
    t = np.arange(n) / SR
    cricket = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0.3) * np.clip(np.sin(2 * np.pi * t / 1.4), 0, 1)
    return band(n, 60, 350) * 0.1 + cricket * 0.012

def room(n):
    return band(n, 40, 300) * 0.12

def page(n):
    out = np.zeros(n)
    for at in np.arange(3.0, n / SR - 1, 7.0):
        m = int(0.7 * SR); i = int(at * SR)
        out[i:i + m] += band(m, 1500, 8000) * np.sin(np.pi * np.arange(m) / m) ** 2 * 0.35
    return out

def beads(n):
    return events(n, 0.5, lambda: tone(0.04, 2100, 1700, 160) * 0.3)

def main(preset, seconds, out):
    n = int(float(seconds) * SR)
    parts = {k: v for k, v in globals().items() if k in "fountain rain wind birds night room page beads".split()}
    chans = []
    for _ in range(2):  # independent noise per channel gives natural width
        x = sum(parts[p](n) for p in preset.split("+"))
        fade = np.minimum(np.minimum(np.arange(n) / (SR * 1.2), (n - np.arange(n)) / (SR * 1.2)), 1)
        chans.append(x * fade)
    a = np.stack(chans, 1)
    a = a / (np.abs(a).max() + 1e-9) * 0.5
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())

main(*sys.argv[1:4])
