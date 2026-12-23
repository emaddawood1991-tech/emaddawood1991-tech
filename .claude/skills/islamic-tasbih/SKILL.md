---
name: islamic-tasbih
description: Animated digital misbaha with pearl, turquoise, gold, amber or olive-wood beads, circular counter and voice-synchronised counting for dhikr videos.
---

# Digital tasbih

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Set `repetitions` (10, 33, 34, 99, 100 or custom) and `material` in episode.json.
2. A count presented as prescribed needs a verified claim in sources.json. Otherwise label it `عدد تدريبيّ اختياريّ`.
3. With narration, beads follow the voice (`scripts/ticks.py`, one utterance per repetition with a short pause between).
4. Bead click is optional: `"beadSound": true`.
5. Never calculate rewards or imply that watching earns them.

## Scripts
- `scripts/ticks.py`

## Reusable components
- `components/tasbih/Tasbih.tsx`: `Tasbih`, `evenTicks`, `tickState`, `arabicDigits`

## Input examples
- `{"repetitions": 33, "material": "olivewood"}`

## Output requirements
- Bead, ring and counter change on the same frame

## Quality control checklist
- [ ] Final count equals repetitions
- [ ] Label matches the evidence
- [ ] Counter digits are Arabic and legible

## Error recovery
- Tick count mismatch: re-record with clearer pauses or pass `--expect` a matching count.

## Dhikr rules (permanent, user request)
1. Verify exact Arabic wording.
2. Verify the authentic source.
3. Verify whether a specific count is established.
4. Respect the original religious context.
5. Never default to five.
6. If the chosen narration gives a count, complete it.
7. If no count is established, never present an editorial count as Sunnah.
8. Set duration from comfortable recitation speed.
9. Never cut repetitions to fit a short video.
10. Fountain ambience only unless explicitly told otherwise.
