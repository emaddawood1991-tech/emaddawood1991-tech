---
name: islamic-motion
description: Premium Islamic motion graphics: crescent, stars, geometric ornaments, lanterns, rain, birds, leaves, fountains, progress circles, title cards, verse and hadith frames, transitions.
---

# Motion graphics

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. List pieces in `documentation/MOTION_LIBRARY.md`.
2. Use `<Motion name="..." p={progress} f={frame} size={px}/>`; drive from `useCurrentFrame()`, never CSS animation.
3. Every movement must carry meaning; calm easing; no bounce or shake.
4. Transitions: `ArchWipe`, `Dip`.

## Scripts
- `node scripts/render.mjs motion-sheet --still 100` (visual check of all pieces)

## Reusable components
- `components/motion/library.tsx`
- `components/transitions/transitions.tsx`

## Input examples
- "Add a hadith reference card after the intro"

## Output requirements
- Vector, resolution independent, in token colours

## Quality control checklist
- [ ] Nothing covers religious text
- [ ] No cropped pieces
- [ ] Meaning of each motion is clear

## Error recovery
- Unknown name: check the keys in `library.tsx`.
