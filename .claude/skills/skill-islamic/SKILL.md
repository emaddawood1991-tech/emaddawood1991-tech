---
name: skill-islamic
description: Use for ANY Islamic video request (dhikr, dua, tasbih, Quran or Hadith reel, Islamic lesson or story, Ramadan or Eid). Master workflow of Islamic Video Studio Al Andalus; runs verification, environment, typography, motion, audio and render in order.
---

# Islamic Video Studio — master workflow

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Read `STUDIO/CLAUDE.md` and `STUDIO/documentation/PROJECT_MEMORY.md`.
2. Reference supplied? Run `islamic-reference` first.
3. Verify all religious content with `islamic-verification`. No pass, no render.
4. Write the Arabic script and `storyboard.md` in `episodes/<slug>/` (`node scripts/episode.mjs new <slug>`).
5. Pick environment (`andalus-environment`), camera, motion (`islamic-motion`, `islamic-storytelling`), type (`islamic-typography`), beads (`islamic-tasbih`).
6. Prepare authorised audio (`islamic-audio`).
7. Render a preview, look at real frames, fix, then render the final only when the user authorises it (`islamic-render`).
8. Record approved choices with `islamic-style-registry`.

## Moral stories from a talk (Style 09)
Follow `presets/styles/09-andalusian-moral-stories.json`. Keep the speaker's audio and wording, have captions checked by a person, credit the source, and keep third-party audio out of the public repository.

## Scripts
- `node scripts/episode.mjs new|render <slug> [--narration voice.wav]`

## Reusable components
- Sub-skills: islamic-reference, andalus-environment, islamic-motion, islamic-typography, islamic-tasbih, islamic-storytelling, islamic-audio, islamic-verification, islamic-render, islamic-style-registry, islamic-video-recreation
- Identity: premium cinematic Andalusian art. Never desert, dunes, tents, campfires, neon or cartoon architecture, unless the user explicitly asks for a legacy style (`references/legacy.md`).

## Input examples
- "Make a 20s dhikr video of سبحان الله وبحمده at Fajr"
- "Turn this reel into our style" + file

## Output requirements
- 1080x1920, 30 FPS, H.264 MP4 (16:9 on request)
- `episodes/<slug>/` with episode.json, sources.json, verification.json, storyboard.md
- No music by default; never depict Allah, Prophets, Messengers or companions. Faceless modest silhouettes only, for moral stories

## Quality control checklist
- [ ] Verification passed
- [ ] Frames inspected by eye
- [ ] `renders/<slug>.mp4.qa.json` passed
- [ ] User told what is draft versus approved

## Error recovery
- Verification fails: fix the text or drop the claim; never bypass.
- Render fails: `npx tsc`, then render one still with `scripts/render.mjs <comp> --still 60`.
- Missing dependency: `bash scripts/setup.sh`.

## Dhikr episodes
Follow `presets/styles/dhikr-andalus.json` (official template): only the dhikr and its verified text change; fountain sound only.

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

Dhikr already used: سبحان الله (demo), أستغفر الله, أستغفر الله الذي لا إله إلا هو الحي القيوم وأتوب إليه, سبحان الله وبحمده، بسم الله الذي لا يضر مع اسمه شيء (الحلقة ٨).
Long counts: `bash scripts/make-plate.sh moonlight`, `props.plate`, then `scripts/check_dhikr.py` on the MP4.

## Bilingual subtitles (permanent default, user request, from Episode 08)
Every episode, both videos, carries Arabic and English.
- Arabic on top: Amiri, ivory, word-synced gold highlight, RTL, larger than before (96 px in talks).
- English directly underneath: sans-serif, soft white, about 70% of the Arabic size, LTR.
- Maximum two lines per language in talks. Short dhikr videos show the full text and its meaning.
- Translate the meaning accurately, keep religious terms, and check the whole translation before export. The English is a translation, never narration or recitation.
- Talks also export `.ar.srt` and `.en.srt` (`scripts/srt.py`, which fails if any caption lacks English).
