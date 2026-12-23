#!/usr/bin/env python3
"""Extend a loopable ambience to any length: segments from random points, equal-power crossfades,
so the 10 s source never repeats on an audible cycle. Level is unchanged.
Usage: extend_ambience.py <in.wav> <seconds> <out.wav>"""
import sys, wave
import numpy as np

src, seconds, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
with wave.open(src) as w:
    rate, ch, width, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
    assert width == 2
    loop = np.frombuffer(w.readframes(n), np.int16).reshape(-1, ch).astype(np.float64)
rng = np.random.default_rng(100)
fade, total = int(1.5 * rate), int(seconds * rate)
up = np.sin(np.linspace(0, np.pi / 2, fade))[:, None]
res = np.zeros((total + len(loop), ch))
pos = 0
while pos < total:
    idx = (np.arange(int(rng.integers(6 * rate, 9 * rate))) + rng.integers(len(loop))) % len(loop)
    seg = loop[idx].copy()
    if pos: seg[:fade] *= up
    seg[-fade:] *= up[::-1]
    res[pos:pos + len(seg)] += seg
    pos += len(seg) - fade
res = res[:total]
a, b = int(0.5 * rate), int(1.0 * rate)
res[:a] *= np.linspace(0, 1, a)[:, None]
res[-b:] *= np.linspace(1, 0, b)[:, None]
with wave.open(out, "wb") as w:
    w.setnchannels(ch); w.setsampwidth(2); w.setframerate(rate)
    w.writeframes(np.clip(res, -32768, 32767).astype(np.int16).tobytes())
