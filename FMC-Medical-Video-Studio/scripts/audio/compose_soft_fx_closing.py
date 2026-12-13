"""
Original FMC PREMIUM SOFT FX texture for brand closings (preset B only) — numpy synthesis, no samples, no third-party material.
  fmc-soft-closing-tone.wav   restrained consonant tone (C4 + G4 + a faint E5), NO glide, 1.4 s attack / 1.6 s release, no transient, no content below 200 Hz.
Kind: softTonal. Unreviewed by ear until a human listens (same status as the other soft-FX textures).
Usage: python3 scripts/audio/compose_soft_fx_closing.py assets/audio/sfx-optional
"""
import sys, os, wave, numpy as np
SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
n = int(3.4 * SR); t = np.arange(n) / SR
tt = np.linspace(0, 1, n)
env = (np.sin(np.clip(tt / 0.42, 0, 1) * np.pi / 2) ** 2) * (np.cos(np.clip((tt - 0.5) / 0.5, 0, 1) * np.pi / 2) ** 2)
sig = np.sin(2 * np.pi * 261.63 * t) * 0.8 + np.sin(2 * np.pi * 392.0 * t) * 0.5 + np.sin(2 * np.pi * 659.25 * t) * 0.1
sig = (sig * env).astype(np.float32)
sig = sig / (np.max(np.abs(sig)) + 1e-9) * (10 ** (-12 / 20))
st = np.stack([sig, np.roll(sig, 37)], 1)
with wave.open(os.path.join(out, 'fmc-soft-closing-tone.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('wrote fmc-soft-closing-tone.wav', f'{n / SR:.2f}s')
