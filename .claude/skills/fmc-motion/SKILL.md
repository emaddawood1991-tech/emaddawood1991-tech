---
name: fmc-motion
description: Professional FMC (مركز الفيصل الطبي) medical motion graphics for Remotion videos - animated Arabic titles and kinetic keywords, medical info cards, chapter timeline, movement arrows, sensory-territory and comparison graphics, tracked overlays registered to footage, and calm cinematic camera moves. Use when the user types /fmc-motion or asks for animated Arabic text, cards, arrows, chapter bar or overlay motion in an FMC video.
argument-hint: <scene or episode + what to animate, e.g. "hand numbness: median nerve title + sensory card">
---

# /fmc-motion — FMC medical motion graphics

Front door for motion graphics. It does not re-implement anything: it routes to the working FMC components and the installed third-party skills, and refuses what FMC policy forbids. Project root: `FMC-Medical-Video-Studio/`. Coordinated by `fmc-video-producer`; deeper rules in `fmc-motion-graphics`. **No video render unless the user has authorised production for that video** (stills and tests are always fine).

## Request: $ARGUMENTS

## 1. Pick the component (all frame-driven, real RTL text layers, original logo only)
| Need | Component (`src/components/fmc-motion`, `fmc-effects`) |
|---|---|
| Arabic title / headline with keyword emphasis | `FMCAnimatedTitle`, `FMCKeywordHighlight` (whole words only, never letter-by-letter) |
| Subtitles | `FMCArabicSubtitle` (timing from `computeTimeline`, estimated unless word-aligned) |
| Symptom / term / assessment card, number reveal | `FMCMedicalInfoCard`, `FMCNumberReveal` |
| Chapter timeline (real scene timing, no red banner) | `FMCChapterTimeline` + `chaptersFromTimeline` (`src/lib/fmcMotion.ts`) |
| Movement arrows (neck, shoulder, knee, spine, hand: `fingerFlexion`, `fingerExtension`, `wristNeutralHold`, …) | `FMCMovementArrows` |
| Normal vs abnormal / stages / joint position | `FMCMedicalComparison` |
| Median / ulnar sensory territory | `FMCSensoryTerritory` (digits only, schematic caption) |
| Pain marker, nerve route, anatomy reveal, tracked highlight, zoom, outro | go to `/fmc-medical-vfx` |

Working examples to copy: `src/compositions/HandNumbnessReel.tsx` (+ `src/lib/handNumbnessPlan.ts` for per-scene coordinates), `src/compositions/FMCMotionKit.tsx` (views `typography`, `arrows`, `effects`, `outro`).

## 2. Third-party skills (installed, use only as reference unless noted)
- `remotion-best-practices`, `remotion-markup`, `remotion-captions` (official Remotion skills): consult for Remotion API correctness and caption timing. FMC's renderer stays Remotion.
- `motion-broll` (Barty-Bart, MIT): a talking-head B-roll engine with its own HTML renderer. **Not wired into the FMC timeline**; borrow ideas (cursor-driven spring motion, word-timed cutaways) only. Never let it replace Remotion.
- `hyperframes-*` reference skills via the pinned adapter (`npm run hf -- lint|check|keyframes|timeline`). Never `media-use`, `/hyperframes:hyperframes`, `render`, `tts`, `publish`, `cloud` (paid / HeyGen / catalog audio).

## 3. Workflow
1. Read the scene's narration in `content/<slug>.json`; timing comes from the manifest/`computeTimeline`, never guessed.
2. Add props/coordinates to a plan file (`src/lib/<episode>Plan.ts`); keep Arabic clean (no diacritics on screen), ≤ 3 cards, ≤ 6 words per card, safe zones (top 270, bottom 420).
3. Use `OffthreadVideo` only inside `<Sequence from=…>` (otherwise it plays from composition time 0).
4. One purposeful visual change every 3–5 s; nothing covers hands, anatomy or the exercise.
5. Verify without video: `npx tsc --noEmit`, `npx tsx --test tests/fmc-motion.test.ts`, stills via `npx tsx scripts/stills.ts <CompositionId> <props.json> <outDir> <frames>` (set `FMC_BROWSER` to the installed headless shell if the default path is missing) and look at them.

## 4. Never
Wall-clock/timers/CSS transitions/GSAP in renders; AI-generated Arabic text in images; recreated or recoloured logo; production-status banners; claims that an overlay is diagnostic imaging; effects that promise results; audio of any kind (motion adds no sound: see `/fmc-soft-sfx`).
