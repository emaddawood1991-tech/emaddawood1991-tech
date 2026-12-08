"""
Original FMC PREMIUM SOFT FX textures (preset B only) — synthesised with numpy, no samples, no third-party material (no licence issue).
Three very quiet, slow, band-limited textures. Nothing percussive, no whoosh/swish, no metallic or electronic character, no piano, no bass drop.
  fmc-soft-air-texture.wav          gentle airy texture (band-passed pink-ish noise, slow swell)
  fmc-soft-tonal-movement.wav       subtle soft tonal movement (two detuned sine partials, tiny glide, slow envelope)
  fmc-soft-atmosphere-emphasis.wav  quiet atmospheric emphasis (warm low-mid air swell, no sub bass)
These files are UNREVIEWED by ear (humanReviewed=false). Preset B stays off until the user approves it for an episode and a listening review passes.
Usage: python3 scripts/audio/compose_soft_fx.py assets/audio/sfx-optional
"""
import sys, os, wave, numpy as np
SR = 48000
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11)

def smooth_env(n, a, r):
    t = np.linspace(0, 1, n)
    env = np.sin(np.clip(t / a, 0, 1) * np.pi / 2) ** 2 * np.cos(np.clip((t - (1 - r)) / r, 0, 1) * np.pi / 2) ** 2
    return env.astype(np.float32)

def bandpass_noise(n, lo, hi, tilt=1.0):
    x = rng.standard_normal(n).astype(np.float32)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    mask = np.where((f >= lo) & (f <= hi), 1.0, 0.0)
    # gentle slopes (raised-cosine edges) and pink-ish tilt
    edge_lo = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) ** 2 * (f < hi) * (f >= lo * 0.7)
    edge_hi = np.clip((hi * 1.4 - f) / (hi * 0.4 + 1e-9), 0, 1) ** 2 * (f >= hi) * (f <= hi * 1.4)
    shape = np.maximum(mask, np.maximum(edge_lo, edge_hi)) / np.maximum(f, 40.0) ** (0.5 * tilt)
    y = np.fft.irfft(X * shape, n).astype(np.float32)
    return y / (np.max(np.abs(y)) + 1e-9)

def write(name, sig, peak_db=-12.0):
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * (10 ** (peak_db / 20))
    st = np.stack([sig, np.roll(sig, 37)], 1)   # tiny inter-channel delay = width without panning artefacts
    pcm = (st * 32767).astype(np.int16)
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('wrote', name, f'{len(sig) / SR:.2f}s')

# 1) airy texture 3.0 s
n = int(3.0 * SR); air = bandpass_noise(n, 500, 3800, 1.0) * smooth_env(n, 0.42, 0.55)
write('fmc-soft-air-texture.wav', air)
# 2) tonal movement 3.2 s: two sine partials with a slow 1-semitone glide
n = int(3.2 * SR); t = np.arange(n) / SR
f1 = 220.0 * 2 ** (np.linspace(0, 1, n) / 12.0); f2 = 329.63 * 2 ** (np.linspace(0, 0.7, n) / 12.0)
ph1 = 2 * np.pi * np.cumsum(f1) / SR; ph2 = 2 * np.pi * np.cumsum(f2) / SR
tone = (np.sin(ph1) * 0.8 + np.sin(ph2) * 0.45 + np.sin(ph1 * 2) * 0.08).astype(np.float32) * smooth_env(n, 0.38, 0.55)
write('fmc-soft-tonal-movement.wav', tone)
# 3) atmosphere emphasis 3.4 s (no content below 150 Hz → no bass drop)
n = int(3.4 * SR); atm = bandpass_noise(n, 180, 1400, 1.4) * smooth_env(n, 0.5, 0.5)
write('fmc-soft-atmosphere-emphasis.wav', atm)
