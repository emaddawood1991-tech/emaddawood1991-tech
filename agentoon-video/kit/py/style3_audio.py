#!/usr/bin/env python3
"""Style 3 audio: physical cube SFX (pickup, contact, stacking click, tower-complete confirmation) + quiet office ambience on top of kit/py/build_audio.py.
Usage: style3_audio.py <episode.json>   (episode.json: total, music[], sfx[] with names cube_pick/cube_place/stack/confirm/room or any kit SFX)"""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_audio as BA
_sfx, _music = BA.sfx, BA.music
def sfx(name, sr, seed=1):
    rs = np.random.RandomState(seed)
    if name == "cube_pick":      # soft plastic lift: tiny scrape + light tick
        n = int(0.16 * sr); t = np.arange(n) / sr; y = rs.randn(n).astype(np.float32); k = np.hanning(int(0.0022 * sr)); y = np.convolve(y, k / k.sum(), "same")
        return 0.30 * y * np.sin(np.pi * t / 0.16) ** 2 + 0.16 * np.sin(2 * np.pi * 620 * t) * np.exp(-t * 45)
    if name == "cube_place":     # matte block contact: low thump + short mid knock + damped tick
        n = int(0.22 * sr); t = np.arange(n) / sr; th = 0.75 * np.sin(2 * np.pi * (150 - 70 * t / 0.22) * t) * np.exp(-t * 26)
        kn = 0.45 * np.sin(2 * np.pi * 980 * t) * np.exp(-t * 85) + 0.25 * np.sin(2 * np.pi * 1730 * t) * np.exp(-t * 130)
        nz = rs.randn(n).astype(np.float32) * np.exp(-t * 260) * 0.25; return th + kn + nz
    if name == "servo":          # very quiet mechanical hand actuator: short band-limited whirr with a tiny detent tick (rev 2)
        n = int(0.14 * sr); t = np.arange(n) / sr; f = 760 + 520 * t / 0.14; ph = 2 * np.pi * np.cumsum(f) / sr
        return 0.22 * np.sin(ph) * np.sin(np.pi * t / 0.14) ** 2 + 0.10 * np.sin(2 * ph) * np.sin(np.pi * t / 0.14) ** 2 + 0.12 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 120)
    if name == "stack":          # second, lighter click as the cube settles on the one below
        n = int(0.09 * sr); t = np.arange(n) / sr; return 0.35 * np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 150) + 0.2 * np.sin(2 * np.pi * 1300 * t) * np.exp(-t * 110)
    if name == "confirm":        # light two-note confirmation
        a = BA.tone(784, 0.45, sr, 0.25, (1, 0.25), 0.003, 0.4); b = BA.tone(1175, 0.55, sr, 0.22, (1, 0.2), 0.003, 0.5); y = np.zeros(int(0.7 * sr), np.float32); y[: len(a)] += a; i = int(0.09 * sr); y[i:i + len(b)] += b; return y
    return _sfx(name, sr, seed)
def music(total, sections, sr):
    m = _music(total, sections, sr); rs = np.random.RandomState(4); n = len(m)
    # quiet office room tone: brown-ish noise, very low level, plus a faint soft rain bed (the approved office has rain outside the window)
    x = rs.randn(n).astype(np.float32); x = np.cumsum(x); x -= np.convolve(x, np.ones(2400) / 2400, "same"); x = x / (np.max(np.abs(x)) + 1e-6)
    r = rs.randn(n).astype(np.float32); k = np.hanning(int(0.0009 * sr)); r = np.convolve(r, k / k.sum(), "same"); r = r / (np.max(np.abs(r)) + 1e-6)
    return m + 0.010 * x + 0.006 * r
BA.sfx = sfx; BA.music = music
if __name__ == "__main__": BA.mix(sys.argv[1])
