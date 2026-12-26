---
name: islamic-storytelling
description: Symbolic visual storytelling for Islamic lessons: seed to tree, light in a dark room, rain, door, garden path, balance, river, candle, manuscript, sunrise.
---

# Symbolic storytelling

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. State the lesson in one line and its verified basis (`islamic-verification`).
2. Beats: hook, tension, turn, reflection, source. One symbol per idea.
3. Use the story pieces in the motion library over one environment.
4. Label personal reflection as `تأمّل` so it is never read as Quran or Hadith.
5. No depiction of Allah, Prophets, Messengers or companions.

## Style 09
Scene vignettes live in `components/story/Vignettes.tsx`; compose them in `episode.json` and render the `story` composition.

## Scripts
- `node scripts/episode.mjs new <slug>` (storyboard template)

## Reusable components
- `components/motion/library.tsx` storytelling pieces

## Input examples
- "A 30s lesson on patience using the seed symbol"

## Output requirements
- storyboard.md with time, camera, text, audio per beat

## Quality control checklist
- [ ] Symbol supports the text and adds no claim
- [ ] Reflection labelled
- [ ] Pauses left for the viewer

## Error recovery
- No fitting symbol: use light and environment only.

Bilingual default: Arabic plus English (see `skill-islamic`, Bilingual subtitles).
