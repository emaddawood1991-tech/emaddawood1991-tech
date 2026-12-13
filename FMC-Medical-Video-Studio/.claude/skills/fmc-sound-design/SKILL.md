---
name: fmc-sound-design
description: Audio presets, mixing and validation for FMC (مركز الفيصل الطبي) videos. Default preset FMC CALM = Arabic narration plus one extremely soft ambient bed with no sound effects. Optional preset FMC PREMIUM SOFT FX allows a few subtle, purposeful textures only after the user's explicit recorded approval. Use for any FMC audio decision - mixing narration and music, ducking, loudness, adding or refusing effects, validating a mix, or reporting which audio sources a video contains. Enforced in code (audioPolicy, fmc-audio, mix-audio), never auto-adds whooshes or transition sounds.
argument-hint: <audio task, e.g. validate the mix for neck-pain>
---

# FMC Sound Design

Coordinated by `fmc-video-producer`. Audio is mixed after rendering by `scripts/mix-audio.ts`; Remotion renders narration only through `<NarrationAudio>`.

## When to use
Mixing, ducking, loudness, choosing/refusing effects, validating audio, source report, or a request to "add sound". Calm is the default; premium is opt-in.

## Production instructions
1. **FMC CALM (default)**: narration (≈ −18 LUFS) + one ambient bed (≈ −34 LUFS, speech-aware ducking, 2 s fade-in / 3 s fade-out); final −16 LUFS, true peak ≤ −1.5 dBTP. No transition, movement, camera, UI or footage audio.
2. **FMC PREMIUM SOFT FX** only if the user explicitly approves: record it with `npm run approve -- audio-preset <slug> --by "Name"` (creates the approvals record under `config/` on first use; none exists today). Then `npm run audio:mix -- --preset premium-soft-fx --sfx-cues cues.json …`. Without a valid approval the code refuses (`requireAudioPreset`) or downgrades to Calm.
3. Cue rules (`SOFT_FX_RULES`): ≤ 4 cues/60 s, ≥ 10 s apart, ≤ 3.5 s, gain −32…−24 dB re narration (starting reference only; listening decides), trigger must be `editorial` with a specific reason (≥ 12 chars); kinds airyTexture/softTonal/atmosphericEmphasis; ≤ 34 % on scene seams. Forbidden: sharp whooshes, loud swishes, metallic, beeps, heavy impacts, bass drops, loud piano, cartoon, sci-fi; and any effect triggered by transitions, camera moves, text appearing or anatomy changes.
4. Sources have priority narration > music > effects; stems stay separate; report written to `mix-report.json/.md`.
5. The three original textures in `assets/audio/sfx-optional/` are unreviewed by ear and unused until approved.

## Tools / libraries
FFmpeg (loudnorm, sidechaincompress, ebur128, astats, silencedetect); Python/numpy for `scripts/audio/compose_soft_fx.py`; project modules `src/components/fmc-audio/*`, `src/lib/audioPolicy.tsx`. No paid audio services, no catalog SFX.

## Components / scripts
`FMCAudioPresets.ts`, `FMCAudioValidation.ts`, `FMCAudioMixer.tsx`, `scripts/mix-audio.ts`, `scripts/audio-validate.ts`, `scripts/audio-qc.ts`.

## Quality requirements
Narration always intelligible and first; bed felt, not heard; no clipping, no loudness spikes, no abrupt cuts, no unexplained silence in narration; each effect has a creative reason a person can state.

## Error prevention
- Never edit `FMC_AUDIO` to enable effects; never lower the master to hide a source - find it.
- No embedded stock-footage audio; nested compositions are audited for raw `<Audio>`.
- Gains/EQ are starting points; do not call a mix "approved" without checks AND listening by a person.

## Validation
`npm run audio:qc` (code/composition audit, includes nested-composition and SFX-source checks); `npm run audio:validate -- --audio <mp4|wav> --slug <slug>` (sources, duplicate/unexpected SFX, footage audio, loudness spikes, clipping, abrupt cuts, narration gaps/timing); `npx tsx --test tests/fmc-audio-presets.test.ts tests/audio-policy.test.ts`. Human listening approval is always required and not claimed here.

## Added with Hand Pain & Numbness
Cue files may be an array or `{spacingOverride:{minGapSec,reason}, cues}`; override floor 3 s, reason ≥ 30 chars, always a WARN and written to `mix-report`. Third original soft texture `fmc-soft-closing-tone.wav`. Use `--stems <dir>` per version (`stems/A_calm`, `stems/B_premium`): `mix-audio --audio-only` ignores `--out`. `audio:qc` applies the Calm rule to the stem set (it flags soft-FX stems); `audio:validate` is the preset-aware check. Gains are starting references; no listening approval exists.
