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

## بوصلة الحياة production rules (permanent, user request)
1. Every episode produces two separate videos in one continuous production session.
2. Video A always uses the original speaker audio.
3. Video B always uses fountain ambience only.
4. Always verify religious wording and repetition counts before production.
5. Never default to five repetitions.
6. Always complete the selected verified count.
7. Always include the DhikrPulse animation once per completed repetition.
8. Preserve the approved Andalusian identity.
9. Choose a different appropriate Dhikr for each new episode.
10. Never reduce religious repetition counts to fit short social media durations.

Dhikr already used: سبحان الله (demo), أستغفر الله, أستغفر الله الذي لا إله إلا هو الحي القيوم وأتوب إليه, سبحان الله وبحمده.
Long counts: `bash scripts/make-plate.sh moonlight`, `props.plate`, then `scripts/check_dhikr.py` on the MP4.

Bilingual default: Arabic plus English (see `skill-islamic`, Bilingual subtitles).
