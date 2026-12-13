---
name: fmc-motion-graphics
description: Kinetic Arabic typography, subtitles, medical info cards, number reveals, chapter timeline, movement arrows and educational comparison panels for FMC (مركز الفيصل الطبي) Remotion videos. Use whenever an FMC video needs on-screen Arabic text animation, keyword emphasis, subtitle timing, a chapter indicator, exercise/movement direction arrows or a split-screen educational comparison. Reuses the project components in src/components/fmc-motion (frame-driven, RTL, whole-word animation only); never adds sound, never animates Arabic letter by letter.
argument-hint: <scene or overlay to build, e.g. neck rotation arrows + chapter bar>
---

# FMC Motion Graphics

Coordinated by `fmc-video-producer`. Read `CLAUDE.md` first (identity, Arabic, safe zones). Planning, stills and tests are allowed at any time; **never render a video until the user authorises production**.

## When to use
Any on-screen graphic that is not the doctor, footage or anatomy itself: headlines, key terms, subtitles, info cards with numbers, chapter progress, movement direction arrows, "comfortable vs strained" comparisons. Use the sibling skills for effects over anatomy (`fmc-cinematic-effects`) and audio (`fmc-sound-design`).

## Production instructions
1. Plan one purposeful visual change every 3–5 s; each adds information (term, number, direction, comparison). Keep focus on the movement/anatomy; ≤ 3 cards, ≤ 6 words per card, one idea per frame.
2. Titles: `FMCAnimatedTitle` (whole-word reveal in reading order, right→left), terms via `keywords`; Latin gloss only through `glossary`. Subtitles: `FMCArabicSubtitle` (phrase cues). Facts: `FMCMedicalInfoCard` (+ `FMCNumberReveal`, optional Arabic-Indic digits).
3. Chapters: `FMCChapterTimeline` with `chaptersFromTimeline(specs, timeline)` from the REAL scene timing; pass `avoid` rectangles (patient, anatomy, subtitles, exercise area); it moves to the top band or hides rather than cover them.
4. Arrows: `FMCMovementArrows kind=…` over the moving part, `facing` for the subject direction. 15 kinds (neck rotation/lateral flexion/flexion/extension, chin tuck, shoulder elevation/external rotation, scapular retraction, knee flexion/extension, spine flexion/extension, muscle stretch, nerve glide, sports lunge). Turquoise only.
5. Comparison: `FMCMedicalComparison` for two STATES (e.g. وضعية مريحة / وضعية مجهدة). Never before/after, never results (labels containing قبل/بعد/before/after/guarantee/cure throw).
6. Fonts: the host composition must call `loadFonts()`; text is real RTL layers (`dir="rtl" lang="ar"`), cards ≥ 40 px, titles ≥ 64 px, safe zones from `makeLayout`.

## Tools / libraries
Remotion `useCurrentFrame` only (no wall clock, timers, CSS transitions, GSAP). Pure helpers in `src/lib/fmcMotion.ts` (easing, word split, keyword match, cues, chapters, geometry, wipe). No new dependencies.

## Components
`src/components/fmc-motion/`: FMCAnimatedTitle, FMCKeywordHighlight, FMCArabicSubtitle, FMCMedicalInfoCard, FMCNumberReveal, FMCChapterTimeline, FMCMovementArrows, FMCMedicalComparison. Showcase (stills only): composition `FMCMotionKit`.

## Quality requirements
Whole words move; Arabic joining is never broken; subtitles stay readable (near-opaque navy chip); no red bars; chapter bar white/navy/turquoise; arrow direction matches the real movement; no frame overloaded; turquoise accent consistent with FMC.

## Error prevention
- Subtitle timing built from text length is `timing:'estimated'`; do not call it word-accurate without ASR word timings.
- Mirror arrows with `facing`, never by CSS scaleX on Arabic text.
- Do not stack overlays over the face or the demonstrated joint. Do not add motion sound.
- Medical wording (terms, numbers, sources) needs a clinician; cite the source in the content file.

## Validation
`npx tsc --noEmit`; `npx tsx --test tests/fmc-motion.test.ts tests/fmc-components.test.ts`; still check: `npx remotion still FMCMotionKit out.png --props='{"view":"typography"}' --frame=120 --gl=angle` (use the installed headless shell via `--browser-executable`). Look at the PNG (RTL order, overlap, safe zones). Report what was and was not verified.

## Added with Hand Pain & Numbness
`FMCSensoryTerritory` (props `mode: median|ulnar|compare`, `mirror` default true, `gap`, `from/to`, `x/y/width`), movement kinds `fingerFlexion`, `fingerExtension`, `wristNeutralHold`. Digits only; add the "schematic, varies between people" caption; never imply a finger pattern confirms a diagnosis. Unit tests: `tests/fmc-motion.test.ts`.
