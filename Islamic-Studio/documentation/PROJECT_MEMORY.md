# Project memory
- 2026-12-21: Al Andalus studio built (infrastructure phase). All designs pending user review.
- Signature location: The Courtyard of Light. Main style: Andalus Moonlight.
- Narration voice chosen by user: "Dawoud", Chatterbox, Arabic. Recording not yet supplied.
- Legacy campfire/starry renderer kept inside skill-islamic; not part of this identity.
- Demo phrase سبحان الله, 5 optional repetitions, source Sahih Muslim 2137.
- 2026-12-21: EP01 (moral story) produced as Style 09. Keep third-party audio and renders that contain it out of the public repo.
- The Dawoud voice reference exists on branch ccr-c020fdfe-f0dcgo (agentoon-video/assets/style4/voices).

## Voice preference (user correction, 2026-12-22)
- Do not add the user's voice to videos. No Chatterbox/Dawoud narration unless the user asks for it in that request.
- Keep the original audio of a supplied clip; otherwise ambience only, no music.

## Official Dhikr template (user request)
- Use `presets/styles/dhikr-andalus.json` for every Dhikr episode: change only the dhikr and its verified supporting text. Same fountain-only audio, no voice.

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

## Episodes
- EP01 akhlaq (55 s), EP02 Quran guidance (81 s), EP02 Istighfar (10 s, 5 optional reps).
- EP03 A مثقف السوق (72.5 s, market environment). Check by ear: "آدم وحواء" at ~49 s.
- EP03 B Istighfar x3 (29 s), count verified in Sahih al-Targhib 1623 (shamela.ws/book/171/901; dorar.net blocks automation).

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

- EP04 A الثبات في زمن الفتن (83.7 s, speaker audio 75.6 s; source clip shows no speaker name).
- EP04 B سبحان الله وبحمده x100 (255 s, Bukhari 6405).

- EP06 A ٩٥٠ سنة من الصبر (87.4 s; speaker audio; source handle @boslat.alhaya). Check by ear: الحقبة المكية (~27 s), ولم ييأس نوح (~54 s).
- EP06 B سبحان الله وبحمده عدد خلقه... x3 (Muslim 2726, full wording). Dhikr now used.

- EP07 A لماذا نصوم رمضان (90 s; speaker audio cut at 81.7 s; @boslat.alhaya).
- EP07 B أذكار ما بعد الصلاة (13 parts, 111 counted repetitions, composition `adhkar`). Fajr/Maghrib additions left out.

## Bilingual subtitles (permanent default, user request, from Episode 08)
Every episode, both videos, carries Arabic and English.
- Arabic on top: Amiri, ivory, word-synced gold highlight, RTL, larger than before (96 px in talks).
- English directly underneath: sans-serif, soft white, about 70% of the Arabic size, LTR.
- Maximum two lines per language in talks. Short dhikr videos show the full text and its meaning.
- Translate the meaning accurately, keep religious terms, and check the whole translation before export. The English is a translation, never narration or recitation.
- Talks also export `.ar.srt` and `.en.srt` (`scripts/srt.py`, which fails if any caption lacks English).

## Episode 08
- A لماذا كان يدعو الله أن ينجيه (38.8 s, interfaith discussion, speakers' audio; scenes in components/story/Dialogue.tsx). Never depict prophets or crucifixion imagery.
- B بسم الله الذي لا يضر x3, 12 s each (Abu Dawud 5088, sahih per al-Albani).

## Episode 09 (special edition)
- One combined bilingual video from two talk excerpts; no dhikr video for this one only. The two-video workflow stays for later episodes.
- Interfaith topics: present claims as the speakers' view, note the other side's position, never depict prophets or other faiths' symbols.

## Guided Dua module
- `presets/styles/guided-dua.json`, composition `guided-dua`: for authentic supplications with no prescribed count. Progress ring, one pulse, fountain only, never a repetition number.
- EP10: A هل العلم مكانة أم مسؤولية؟ (Dr. Nayef bin Nahar, original audio); B دعاء العلم النافع (Ibn Majah 925).

## Episode 11 (2026-12-31): combined single-video format
- On request, talk + guided dua + signature ending can be ONE video (composition `combined`, `src/combined.tsx`); the two-video rule stays the default.
- A source with a music bed: `scripts/voice_only.py <media> <out.wav>` keeps the speaker only (offline UVR model). Run it BEFORE transcribing; transcription is far better on the isolated voice.
- Guided dua options: `lively` (one bead advances after the pulse, travelling light), `noDip` (join to another scene). Ending: `SignatureEnding` in components/story/Compass.tsx.
