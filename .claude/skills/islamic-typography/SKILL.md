---
name: islamic-typography
description: Arabic typography and text animation for Quran verses, Hadith, dhikr, dua, lessons, titles, sources and counters in Islamic videos.
---

# Arabic typography

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Use `<ArabicText text preset anim from dur/>`; presets in `presets/typography.json`.
2. Quran uses the `quran` preset (Amiri Quran) with text copied exactly from the verified source.
3. Animations: goldenReveal, wordByWord, fadeUp, calligraphy, lightSweep, highlight, opacity. Split by word at most, never by letter; never add letter-spacing.
4. Religious text is always rendered by the engine, never by an image or video generator.

## Scripts
- `node scripts/render.mjs type-sheet --still 45`

## Reusable components
- `components/typography/text.tsx`, `presets/typography.json`, `assets/fonts/` (OFL)

## Input examples
- `preset="hadith" anim="wordByWord"`

## Output requirements
- RTL, joined letters, full tashkeel, readable on a phone

## Quality control checklist
- [ ] Spelling matches the source character for character
- [ ] No clipped or colliding marks
- [ ] Contrast strong on this background
- [ ] Inside safe area (y 200–1550 at 1080x1920)

## Error recovery
- Clipped marks: raise lineHeight.
- Missing glyph: switch to Amiri.

Bilingual default: Arabic plus English (see `skill-islamic`, Bilingual subtitles).
