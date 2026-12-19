# Dawoud studio-voice test (PROPOSED, 2026-12-19, awaiting owner approval)

Same 20.7 s narration (Chatterbox, the owner's approved voice reference), three versions, all at **-18.0 LUFS integrated**:

| File | What it is |
|---|---|
| `Dawoud_A_original.mp3` | Raw take. Only resampled to 48 kHz and one linear gain (-1.8 dB). No EQ, no compression. |
| `Dawoud_B_studio.mp3` | Clean and natural: declip, 70 Hz high-pass, very light noise reduction, -2.5 dB at 300 Hz, +3 dB presence at 3 kHz, de-esser, ~2:1 compression, safety limiter. |
| `Dawoud_C_broadcast.mp3` | Warmer and denser: B plus +2.5 dB low shelf at 120 Hz, +4 dB presence at 3.2 kHz, ~3:1 compression. |

Nothing changes pitch, speed or formants, so voice identity and accent are untouched by construction.

## Measured on the raw take (why these settings)
- 72 samples at full scale (small clipping) and +0.2 dBTP: repaired with `adeclip`, then limited at -1.5 dBFS.
- Dark, boxy tone: only ~0.35 % of the energy is at 2-5 kHz, centroid 566 Hz, thin fundamental (1.4 % below 150 Hz): hence the presence lift and, for C, the low shelf.
- Noise and room: quiet floor already below -45 dBFS and sentence tails fall 40 dB or more within about 0.5 s, so there is **no real noise or reverb problem to remove**. Only a very light denoise is applied. ffmpeg has no true de-reverberation, and none was needed.
- Sibilance is low (0.5 % at 5-9 kHz); the de-esser is only a guard after the presence boost.

## Measured results (matched loudness)
| | LRA (volume spread) | 2-5 kHz share | 5-9 kHz share | Centroid | True peak |
|---|---|---|---|---|---|
| A original | 6.6 LU | 0.35 % | 0.51 % | 566 Hz | -1.8 dBTP |
| B studio | 3.8 LU | 1.12 % | 1.63 % | 685 Hz | -1.5 dBTP |
| C broadcast | 2.8 LU | 1.71 % | 2.64 % | 766 Hz | -1.5 dBTP |

Honest limits: these numbers come from measurement. Nobody has listened to the files except the owner, who decides. Sibilance rose with presence, so if B or C sounds harsh, the 3 kHz boost or de-esser is the setting to change. The comparison is at -18 LUFS so the raw take needs no limiting; production mixes still target about -15 LUFS.

Reproduce: `kit/py/dawoud_studio.py Dawoud_raw_take_24k.wav outdir` (needs numpy + scipy, e.g. the Chatterbox venv). The registry (`kit/voices/voices.json`) is NOT changed until the owner approves one version.
