---
name: skill-islamic
description: Use whenever the user asks for an Islamic video (dhikr, dua, tasbih counter, Quran or Hadith clip, Ramadan/Eid reel). Renders verified 1080x1920 30fps animated videos with Arabic typography, glowing prayer beads, synchronized counter and atmospheric scenes.
---

# Islamic Video Studio

`SKILL_DIR` = the folder holding this file.

## Production standards
- 1080x1920, 30 FPS, H.264 MP4.
- Amiri font (bundled, OFL) with full tashkeel; never letter-space Arabic.
- Glowing prayer beads, one shared timeline for counter/beads/ring/text pulse.
- Cinematic atmospheric background, symbolic motion graphics, soft easing.
- No depictions of prophets, companions or God. Prefer no human figures at all.
- No background music unless the user asks for it.
- Keep text between y=200 and y=1550 (platform UI safe area).

## Workflow
1. Verify the religious text first: `references/religious-accuracy.md`. No verification, no render.
2. Copy `studio/videos/hasbiyallah.json` to a new config; set phrase, reference, style, duration, repetitions, and the `verification` block.
3. First run only: `bash SKILL_DIR/scripts/setup.sh`
4. Preview: `node SKILL_DIR/scripts/render.mjs <config.json> --preview-only` then LOOK at `preview.jpg` (Arabic joined, diacritics unclipped, nothing overlapping).
5. Export: `node SKILL_DIR/scripts/render.mjs <config.json>` from the project root. Output: `islamic-videos/<slug>/` (MP4, preview, poster, config, verification report).
6. Show the user the preview and MP4, and state the source of the text.

## Styles (`studio/styles/*.json`)
`night-campfire` (default), `starry-night`, `campfire`. To save a reusable style: add a JSON file there and register it in `studio/src/Root.tsx`.

## References and source material
- Reference video: `bash SKILL_DIR/scripts/analyze-reference.sh <file> <outdir>`; view the contact sheet and palette, then make a new style. Imitate mood and pacing, do not copy footage or designs.
- Recitation / voice audio: set `"audio": "relative/path.mp3"` in the config. Use only audio the user supplies. Match `durationSeconds` to it. Counting is evenly spaced; it does not auto-detect syllables.
- Lectures: transcribe with a speech-to-text tool if one is available, then verify every quoted verse or hadith independently. A transcript is not a source.
