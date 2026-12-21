---
name: islamic-verification
description: Verify Quran verses, Hadith wording and grade, dua attribution, rewards, counts and rulings before they appear in any Islamic video.
---

# Religious verification

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. List every religious statement, on screen or spoken, in `episodes/<slug>/sources.json`.
2. Run `python3 scripts/verify.py episodes/<slug>`; it matches the text against Uthmani Quran and hadith datasets and writes verification.json.
3. A text match does not prove authenticity. Record the grade and who graded it; outside Bukhari and Muslim, check a scholarly grading (e.g. sunnah.com) and ask the user when unsure.
4. Rewards, counts and rulings each need their own evidence. If unverifiable, omit or flag. Never invent or paraphrase as Quran or Hadith.

## Scripts
- `scripts/verify.py`

## Reusable components
- `.cache/` holds downloaded source editions

## Input examples
- `{"type":"quran","surah":3,"ayah":173,"field":"phrase","arabic":"…"}`
- `{"type":"hadith","collection":"bukhari","number":4564,"grade":"Sahih","field":"phrase","arabic":"…"}`

## Output requirements
- verification.json with `passed: true`

## Quality control checklist
- [ ] Surah and ayah correct
- [ ] Wording exact
- [ ] Grade recorded
- [ ] Narrator attribution checked
- [ ] Nothing unlisted on screen

## Error recovery
- FAIL: compare the excerpt, fix number or wording.
- Dataset unreachable: do not render; verify later.
