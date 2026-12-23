# Islamic Video Studio — Al Andalus

Start every Islamic video with `skill-islamic`; it routes to the other skills. Read `documentation/PROJECT_MEMORY.md` first.

## Rules
- Identity: premium cinematic Andalusian art. No desert, dunes, tents, campfires, neon, cartoon architecture, robots or flat static backgrounds (legacy styles only if explicitly requested).
- 1080x1920, 30 FPS, H.264. 16:9 on request.
- No music by default. No unnecessary effects.
- Verify every verse, hadith, grade, reward and count before rendering (`scripts/verify.py`). Never invent or reword.
- No depiction of Allah, Prophets or Messengers. Religious text is rendered by the type engine only.
- No added voice by default: keep the supplied original audio, else ambience only. Use the Dawoud voice (Chatterbox, Arabic) only when the user asks in that request. No AI Quran recitation. No Agentoon voice.
- Independent from Agentoon and FMC projects.
- No purchases or paid API credits without permission.
- Look at real rendered frames before delivering. Designs stay `pending-review` until the user approves.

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
