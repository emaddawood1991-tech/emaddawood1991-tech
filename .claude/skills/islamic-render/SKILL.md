---
name: islamic-render
description: Render, export and quality-check Islamic videos in 9:16 or 16:9 with real frame inspection.
---

# Render and QA

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. `node scripts/render.mjs <comp> --still N` first, and view it.
2. Full episode: `node scripts/episode.mjs render <slug>` (verify, render, ambience or voice, QA).
3. Compositions: `env-<name>`, `env-<name>-wide`, `dhikr`, `dhikr-wide`.
4. Extract frames from the final MP4 and view them (`scripts/sheet.sh`). A successful compile is not a pass.

## Scripts
- `render.mjs`, `qa.py`, `sheet.sh`, `stills.sh`

## Reusable components
- `documentation/QUALITY_CHECKLIST.md`

## Input examples
- `node scripts/render.mjs env-rain --out renders/rain.mp4`

## Output requirements
- H.264, yuv420p, 30 FPS, exact size; `.qa.json` beside the video

## Quality control checklist
- [ ] QA passed
- [ ] Frames viewed
- [ ] Duration and aspect correct
- [ ] No clipped text, safe zones respected

## Error recovery
- Timeout: lower `--concurrency` in render.mjs.
- Do not point Remotion at desktop Chrome; use headless shell.

Bilingual default: Arabic plus English (see `skill-islamic`, Bilingual subtitles).
