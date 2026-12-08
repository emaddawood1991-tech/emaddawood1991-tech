# FMC V8 — Motion Graphics, Visual Effects & Sound Design upgrade

Scope: upgrade of the existing FMC production system (Remotion engine kept; no new project; no Agentoon source touched). **No video was rendered.** Only PNG stills of a dev showcase composition and audio-only test mixes were produced (in `.tmp/v8/`, not committed).

Status vocabulary used below: **installed** (files present) · **implemented** (code works as designed) · **tested** (a named check was run) · **approved** (a human accepted it — *nothing in V8 is approved*).

## 1. What was reused from Agentoon
**Agentoon's source was not accessible in this environment**, so nothing was inspected or copied from it. The comparison used only the two Agentoon skills already synced into the repo and `FMC_AGENTOON_ARCHITECTURE_AUDIT.md`. Concepts adopted as *ideas* (re-implemented originally, no Agentoon branding or robot): a retention beat every 3–5 s, word-timed kinetic captions, continuous camera, a QC checklist, free/local-only tooling. Explicitly **not** imported: Agentoon's SFX conventions (whooshes/impacts), its character, its branding. To verify or reuse more, point me at the Agentoon project folder (`kit/`, `CHECKLIST.md`).

## 2. Skills created (installed, in both `.claude/skills/` locations, identical copies)
`fmc-motion-graphics`, `fmc-cinematic-effects`, `fmc-sound-design` — each with frontmatter, when to use, production instructions, tools, components, quality requirements, error prevention, validation. `fmc-video-producer` now routes to them (still a coordinator, 49 lines). Registry entries added (status CONFIGURED, not "TESTED in production"). `verify:skills` gained a V8 check (frontmatter, name = directory, copies identical, required sections, no placeholders, referenced files exist).
Discovery **tested**: fresh headless `claude -p` sessions started in the repo root and in `FMC-Medical-Video-Studio/` both list `fmc-video-producer`, `fmc-motion-graphics`, `fmc-cinematic-effects`, `fmc-sound-design`. (`verify:skills --fresh-session` still reports FAIL here only because the HyperFrames/Lemo plugins are not installed in this container — pre-existing, environmental.)

## 3. Motion components (implemented; typography/arrows/effects/outro checked on stills)
`src/components/fmc-motion/`: FMCAnimatedTitle, FMCKeywordHighlight, FMCArabicSubtitle, FMCMedicalInfoCard (+ FMCNumberReveal), FMCChapterTimeline, FMCMovementArrows (15 movements), FMCMedicalComparison. Whole-word animation only; RTL real text; frame-driven. Chapter bar derives from real scene timing, hides/moves instead of covering protected regions, white/navy/turquoise (no red). Comparison throws on before/after/guarantee/cure wording.
Limits: subtitle timing from text length is **estimated**; no ASR word alignment exists.

## 4. Effects (implemented; checked on stills, never as playing video)
`src/components/fmc-effects/`: FMCAnatomyReveal, FMCPainMap, FMCNervePathway (sciatic, median/carpal tunnel, brachial plexus), FMCPowerTouch, FMCClinicalZoom, FMCBrandedOutro. Honesty built in: pain map says it is not diagnostic imaging (opacity ≤ 0.62); nerve routes are captioned schematic; outro shows the original logo with object-fit contain plus the exact name and slogan.
A defect was found on a still and fixed: two compression-site labels overlapped (now de-collided).
Style helper `src/lib/fmcVisualStyle.ts`: realistic default; premium 3D only on explicit request; cartoon never auto-selected.

## 5. Audio presets
- **FMC CALM** (default): narration + one extremely soft bed, no effects.
- **FMC PREMIUM SOFT FX** (optional): ≤ 4 cues/60 s, ≥ 10 s apart, ≤ 3.5 s, −32…−24 dB re narration (starting reference), editorial reason required, only airyTexture / softTonal / atmosphericEmphasis; forbidden sound families and automatic triggers rejected. Three original synthesised textures exist in `assets/audio/sfx-optional/` (**unreviewed by ear, unused**; the folder is git-ignored like all `assets/audio/*`, so a fresh clone regenerates them with `python3 scripts/audio/compose_soft_fx.py`).

## 6. Are automatic SFX off by default? Yes, enforced in code
`FMC_DEFAULT_AUDIO_PRESET='calm'`; `requireAudioPreset` throws and `resolveAudioPreset` downgrades without a valid recorded approval (id ≥ 8 chars, approver, date; `TEST…` ids rejected outside a labelled fixture run); legacy effect kinds (transition, camera, character, interface, anatomy, automatic whoosh) stay forbidden in every preset; `audio:qc` now also audits every registered composition (including nested) for raw `<Audio>`/SFX. **No Preset B approval is recorded.**

Mixing/validation: `buildMixPlan`, narration chain, music chain with speech-aware ducking, `scripts/mix-audio.ts` (preset flag, `mix-report.json/.md` listing sources), `scripts/audio-validate.ts` (duplicate/unexpected SFX, footage audio, loudness spikes, clipping/true peak, abrupt cuts, narration gaps/timing).

## 7. Dependencies
Added: none. Reused: Remotion 4.0.505, React, FFmpeg, Python/numpy (soft-FX synthesis). GSAP/HyperFrames/Lemo were **not** used by V8 code (frame-driven equivalents instead). No paid services.

## 8. Tests that passed (this session)
- `npx tsc --noEmit` — clean.
- `npm test`: 66 tests; new files `fmc-motion.test.ts` (15), `fmc-audio-presets.test.ts` (9), `fmc-components.test.ts` (8) all pass; 1 pre-existing test is skipped (end-to-end mix refusal, `# SKIP`); the persistence test passes once this report exists.
- `npm run audio:qc` — passes (warns about embedded audio in unused stock clips, muted by policy).
- `npm run qc:all` — completed with INFO only.
- `verify:skills --quick` — all pass; plugins check SKIP (plugins not installed in this container), fresh-session SKIP.
- Stills of `FMCMotionKit` (typography, arrows, effects, outro) rendered and viewed: Arabic RTL correct, arrow directions as specified, logo undistorted.
- Audio-only mixes for calm and a fixture-approved premium run produced reports (earlier in V8).

## 9. Incomplete / not verified
- Nothing listened to: mix gains, EQ, ducking, the 3 textures are starting points.
- Motion timing checked by math tests and stills, **not** by watching a rendered clip.
- Nerve routes, Arabic anatomy labels and the Agentoon-derived practices have **no clinician/native review**.
- Arrow geometry is generic; it must be placed per shot (`box`, `facing`).
- Components are not yet wired into any production template/episode.
- Subtitle word-accurate sync, GSAP usage, Blender-based anatomy for new regions: not done.
- `npx remotion compositions` not run (the stills render proves the new composition bundles).

## 10. Readiness for a future production test
Ready for a **controlled test**: pick one topic, wire the components into a scene list, render stills first, then a single video after the user authorises production, then human listening/Arabic/medical review. Not ready to be called production-approved.
