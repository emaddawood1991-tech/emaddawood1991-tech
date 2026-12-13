# 05 — Audio A/B report (آلام وتنميل اليد)

Episode preset: **FMC PREMIUM SOFT FX, requested explicitly by the user for THIS episode only** (approval `SFX-hand-numbness-1797185492552` in `config/audio-preset-approvals.json`, slug `hand-numbness`). Calm remains the default for every other episode.

## Files
| | File | Contents |
|---|---|---|
| A | `output/HandNumbness/FMC_Hand_Pain_Numbness_Premium_V2_A_calm.mp4` (stems in `stems/A_calm/`) | Narration + one soft pad bed. No SFX source. |
| B | `output/HandNumbness/FMC_Hand_Pain_Numbness_Premium_V2.mp4` (stems in `stems/B_premium/`) | Same mix + 3 soft accents. |
Separate stems per version: `narration.wav`, `music.wav`, `sound_effects.wav`, `final_mix.wav`, plus `mix-report.json/.md`. Footage audio is never mixed (all clips muted by policy).

## Frame-accurate cue sheet (30 fps)
| # | Scene | Time (s / frame) | Visual event | Audio event | Fade | Mixer gain on asset | Reason |
|---|---|---|---|---|---|---|---|
| 1 | hn_hook | 0.5 s / f15 | Title "تنميل اليد… من أين يأتي؟" starts its reveal | `fmc-soft-tonal-movement.wav` (softTonal, original, generated) | 150 ms in, asset tail fades out | −28.0 dB | Warm tonal bed under the first title so the opening is not bare silence |
| 2 | hn_median | 7.0 s / f210 | Footage dissolves into the 3D wrist anatomy (FMCAnatomyReveal) | `fmc-soft-atmosphere-emphasis.wav` (atmosphericEmphasis, original) | 150 ms in, asset tail fades out | −22.7 dB (asset is quieter; measured result ≈ −28 dB under narration) | The single outside→inside-the-body moment |
| 3 | closing | 67.8 s / f2034 | Original FMC logo + name reveal (FMCBrandedOutro starts f2040) | `fmc-soft-closing-tone.wav` (softTonal, C4+G4+faint E5, no glide, 3.4 s) | 150 ms in, asset tail fades out | −27.4 dB | Restrained marker at the logo reveal |

Everything else (transitions, camera moves, text, nerve/arrow animation) is silent apart from narration and the bed.

## Measured (automated, `audio:validate`)
| | A Calm | B Premium Soft FX |
|---|---|---|
| Result | PASS, 0 errors, 0 warnings | PASS, 0 errors, 4 warnings (below) |
| Integrated | −16.3 LUFS | −16.3 LUFS |
| True peak | −2.3 dBTP | −2.1 dBTP |
| Clipped samples | 0 | 0 |
| SFX stem | digital silence | peak −30.3 dBFS, integrated −41.7 LUFS (narration stem −16.1 LUFS, music −33.9 LUFS) |
| Non-speech transients near scene seams | none | none |

B warnings: (1) cue-spacing override (below), (2–4) the 3 cue assets "not yet reviewed by listening".
SFX windows measure about −44.7 dB RMS, roughly 25–28 dB below the narration level, i.e. inside the brief's reference range. These are starting references; nothing replaces listening.

## Spacing override (disclosed)
The default rule asks for 10 s clear space between accents. The brief fixes accents 1 and 2 about 6.5 s apart, so this episode records an explicit override (`minGapSec: 3`, floor 3 s, reason ≥ 30 chars) in `docs/hand-numbness/sfx-cues.json`. It appears as a WARN in the validator and in `mix-report.md`. The default behaviour for other episodes is unchanged and tested.

## Nested-component check (no old SFX triggers)
- `npm run audio:qc` (code scan, Calm file A): PASS; `HandNumbnessReel.tsx` contains only `<NarrationAudio>` and two muted video elements; no raw `<Audio>`, no `sfx` in `content/hand-numbness.json` (also asserted by `tests/hand-numbness.test.ts`).
- Composition components used (`fmc-motion`, `fmc-effects`, `Clip`) import no audio.
- `audio:qc` on file B reports an ERROR "sound_effects stem is not silent": expected, because `audio:qc` applies the Calm rule; B is validated by the preset-aware `audio:validate` instead. This is a limitation of `audio:qc`, not a hidden SFX.

## Which version is final
`FMC_Hand_Pain_Numbness_Premium_V2.mp4` is **B**, because B passes the automated checks. **No human has listened to either version.** Per the brief B stays the final only if it is comfortable on listening; if any accent is noticeable or unpleasant, deliver A (`..._A_calm.mp4`), which is already exported. Synthesized pad/texture assets and the narration voice (Gemini TTS) are unreviewed by a native listener.
