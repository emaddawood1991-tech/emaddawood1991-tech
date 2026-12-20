# QC report - Episode 53 (Style 4) - verdict: PREVIEW (not FINAL)

## Why PREVIEW
The workout movement is a **labelled simulation** (red badge "DEMO DATA · SIMULATED MOVEMENT · NOT A REAL WORKOUT"). The owner has not yet shared a rights-cleared side-view clip. Swap procedure: run `kit/py/lift_analysis.py` on the real clip, write `public/data/ep53-analysis.json` with `source:"clip"` (same schema), add the clip to the Stage, re-render. Nothing else is re-timed.

## PASS
- 1080x1920, H.264, yuv420p, 30 fps, AAC 48 kHz, 80.2 s (target 70-80; 0.2 s over).
- Loudness -15.1 LUFS, true peak -1.4 dBTP, no silence gap >= 1 s (`validate-render.sh`: 0 fail, 0 warn).
- Retention map lints with 0 errors, 0 boring sections (7 re-hooks).
- Voices: both local Chatterbox; Dawoud through his approved Studio Voice chain; robot addresses him as Dawoud.
- Both characters show full bodies with legs and feet in every scene; character outline on.
- Real material: github.com screenshots, our own install check (VERBATIM), our own code excerpt.
- Honesty labels: DEMO DATA on every simulated view; creator quote marked "reported, not verified"; $6,000 marked illustrative; body-height units instead of metres; no clinical claims.

## FAIL / limits (be honest)
- **No real footage:** the central visual is simulated. Blocker for FINAL.
- **Speaking pace** is about 182 wpm (the cloned voice is fast; whole-video average 169 wpm). Slightly above the 155-170 target.
- **Motion profile is weak:** mean energy 0.5, only a few percent "alive" frames, long low-energy stretches flagged. Content changes on the words, but there are no big camera/transition bursts beyond the viewfinder pulse and slow push.
- **Not used although requested:** Figma (dashboard coded directly), Motion Canvas (workflow built in Remotion), Blender and 3D anatomical illustrations, the developers.google.com page (host blocked), original creator's footage (no licence).
- Lip-sync = audio envelope (robot) and text-derived visemes (Dawoud); only checked on stills.
- `final-gate.sh`, `no-placeholders.sh`, `mobile-check.sh` target HyperFrames episodes: not applicable.

## MUST RECORD / PROVIDE
1. Owner's side-on barbell clip(s) (rights confirmed; optional height in cm for estimated metres).
2. Optional real Claude Code session recording of the analysis run.
3. Optional developers.google.com Pose Landmarker screenshot.
