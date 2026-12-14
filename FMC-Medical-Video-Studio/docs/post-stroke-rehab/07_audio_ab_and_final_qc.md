# 07 · Audio A/B, cue sheet and final QC (automated checks only)
Files (output/PostStroke, git-ignored): `FMC_Post_Stroke_Neuro_Rehabilitation_Premium.mp4` (B, Premium Soft FX), `..._A_calm.mp4` (A, Calm). Stems per version in `stems/A_calm`, `stems/B_premium` (narration, music, sound_effects, final_mix). Footage audio is never mixed.
| Cue | Time | Visual event | Asset | Reason |
|---|---|---|---|---|
| accent-1-opening | 0.5 s | first title reveal | fmc-soft-tonal-movement | avoid a bare-silence opening |
| accent-2-brain-reveal | 9.6 s | footage hands over to the brain model | fmc-soft-atmosphere-emphasis | the one outside→inside moment |
| accent-3-closing-logo | 74.2 s | original logo outro | fmc-soft-closing-tone | marks the end of the content |
Gap accent 1→2 is ≈ 9 s (< 10 s default), covered by the disclosed `spacingOverride` (3 s floor). Gains (≈ −25…−28 dB re narration) are starting references only.
Measured: A −16.4 LUFS, validator PASS, 0 SFX sources. B first mix measured +0.6 dBTP after AAC encoding (FAIL); remixed with 1 dB less gain: −17.3 LUFS, −2.5 dBTP, 0 clipped, validator PASS, 3 SFX cues (+ the stem). `audio:qc` would flag B's non-silent effects stem by design (Calm rule).
Picture: 1080×1920, 30 fps, 78.7 s, yuv420p; no black frames; only freeze = final logo hold (76–78.7 s). Frames viewed at 13 timestamps.
Not done: any human listening, pronunciation approval (`npm run approve -- pronunciation …`), clinician review, native Arabic review.
