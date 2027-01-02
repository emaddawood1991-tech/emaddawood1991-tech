# QC REPORT · Class 07 "Stop Wasting Your Claude Usage" · VERDICT: PREVIEW (not FINAL)
File: `out/Agentoon_Style05_Class07_Stop_Wasting_Your_Claude_Usage-PREVIEW.mp4` · 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 77.7 s (brief 75-85 s).

## PASS
- validate-render.sh: 0 fail, 0 warn. -15.0 LUFS, true peak -1.3 dBTP, no silence >= 1 s.
- Voice lock: `verify_voices.py` OK (13 lines = Dawoud's own Chatterbox voice + Studio Voice). No robot, ElevenLabs or Kokoro.
- Retention map linted clean (17 rows, 10 re-hooks, 0 boring; one warning: the ending tail is 9.8 s).
- Command tests (Claude Code CLI 2.1.358, demo project, headless): `/context` returned a real category table; `/compact Keep project decisions, unfinished tasks and test results.` ran and returned "Compacted" with a real compact event (59,402 to 32,395 context tokens, 27,007 dropped, 18.4 s); `/clear` ran (exit 0) but printed nothing headless.
- Every claim traces to the official pages read 2 Jan 2027 (OFFICIAL-SOURCES.md). No token savings or percentages are claimed; "usage limits not restored" and "some detail can be lost" are on screen.
- Legs: closing scene is a standing wide shot with full body, feet and shadow. Other scenes are desk shots (upper body), per the Style 5 rule.
- Frames checked: 14 final-video frames, cover, lip crops (mouth open while speaking, closed in pauses), captions kept off screen text.

## LIMITS / FAIL (why this is not FINAL)
1. claude.ai Settings > Usage and the chat screens are RECREATED LAYOUTS with no account data (labelled on screen). Real recordings need the owner's login: see MUST-RECORD.md.
2. The `/context` table and the compact fields are real output but from headless runs, not a screen recording. A `/context` run after `/compact` in a separately resumed headless run is not comparable (each resumed run reloads deferred tool definitions), so the video shows the compact event's own before/after fields instead. The /context table omits the long MCP tool list.
3. The compact numbers come from a tiny demo project and are not typical savings; the video does not present them as such.
4. `/clear` printed nothing headless, so that card shows the documented behaviour plus the real NOTES.md (labelled).
5. The graphics (context window, effort cards, compress stack) are illustrations with no data (labelled). The effort and connector toggles are examples, not real settings screens.
6. Speaking pace is about 176 wpm (target 155-170): the approved Chatterbox voice runs fast and the brief's lines were kept. Not sped up.
7. motion-profile.sh still scores the screen inserts as static (15-36 s etc.) although text types, rows highlight and the rail advances every 3-5 s; pixel energy is low.
8. Closing line: speech recognition hears "AgentTune.ai" (recognizer limit; TTS spelling is the owner-confirmed "Agent toon dot A I"). Listen to the last 5 s.
9. Morning sky and moving clouds use the existing Class 05 daylight plates and the skyline layer (no new Blender render).
10. Tools in the brief that did NOT run: HyperFrames, Motion Canvas, Figma, Vercel, a new Blender scene, Lemo Opuscar, OneTake, ClaudeAnimationBase.
