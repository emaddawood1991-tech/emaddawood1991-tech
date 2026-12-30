# Repository: Islamic Video Studio — Al Andalus

For ANY Islamic video request (dhikr, dua, tasbih, Quran/Hadith reel, lesson, Ramadan/Eid), or a reference video to be turned into one, use the `skill-islamic` skill automatically, without waiting for a command. Studio and rules: `Islamic-Studio/CLAUDE.md`.

These rules apply to Islamic videos only, not to other folders or skills in this repo.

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

Dhikr already used: سبحان الله (demo), أستغفر الله, أستغفر الله الذي لا إله إلا هو الحي القيوم وأتوب إليه, سبحان الله وبحمده، سبحان الله وبحمده عدد خلقه ورضا نفسه وزنة عرشه ومداد كلماته، أذكار ما بعد الصلاة (الحلقة ٧)، بسم الله الذي لا يضر مع اسمه شيء (الحلقة ٨).
Long counts: `bash scripts/make-plate.sh moonlight`, `props.plate`, then `scripts/check_dhikr.py` on the MP4.

## Bilingual subtitles (permanent default, user request, from Episode 08)
Every episode, both videos, carries Arabic and English.
- Arabic on top: Amiri, ivory, word-synced gold highlight, RTL, larger than before (96 px in talks).
- English directly underneath: sans-serif, soft white, about 70% of the Arabic size, LTR.
- Maximum two lines per language in talks. Short dhikr videos show the full text and its meaning.
- Translate the meaning accurately, keep religious terms, and check the whole translation before export. The English is a translation, never narration or recitation.
- Talks also export `.ar.srt` and `.en.srt` (`scripts/srt.py`, which fails if any caption lacks English).

## Guided Dua — دعاء بدون عدد محدد (user request, EP10)
Supplications with no prescribed count use `presets/styles/guided-dua.json` (composition `guided-dua`): full Arabic, English meaning, reference, reading-progress ring, one completion pulse, fountain only. Never invent a count.
