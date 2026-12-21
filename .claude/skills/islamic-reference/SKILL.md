---
name: islamic-reference
description: Analyse a reference video for an Islamic video (uploaded file, or Instagram, TikTok, YouTube link). Extracts frames, timing, palette and audio and writes a timestamped scene breakdown.
---

# Reference video analysis

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. For a link, try to obtain the file. Social links are often blocked from this environment: say so and ask for the source file. Never describe a video you have not opened.
2. `bash scripts/analyze_reference.sh <video> references/<name>`.
3. View the contact sheet and scene frames with Read.
4. Write `references/<name>/breakdown.md`: duration, resolution, fps, hook, scenes with timestamps, camera moves, composition, motion graphics, Arabic type, timing, transitions, narration, sound, subtitles, palette, emotional arc, ending.
5. Listen claims: narration content can only be described from a transcript or the user; state when there is none.
6. Hand over to `islamic-video-recreation`.

## Speech to text
`python3 scripts/transcribe.py <video> references/<name>` runs offline (no paid API). Cross-check the two outputs, keep the speaker's dialect, and mark unsure words for the user.

## Scripts
- `scripts/analyze_reference.sh`

## Reusable components
- `references/<name>/`

## Input examples
- An uploaded `reel.mp4`
- "https://youtube.com/shorts/…"

## Output requirements
- breakdown.md with timestamps and an "our version" column
- Copies of nobody's artwork, footage or branding

## Quality control checklist
- [ ] Every scene has a timestamp
- [ ] Frames actually viewed
- [ ] Unknowns listed, not guessed

## Error recovery
- Link refused: request the file.
- No audio stream: note it and continue.
