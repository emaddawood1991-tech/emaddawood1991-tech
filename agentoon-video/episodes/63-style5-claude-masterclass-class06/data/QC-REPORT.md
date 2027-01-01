# QC REPORT · Class 06 "Stop Repeating Prompts. Build Your Own Claude Skills." · VERDICT: PREVIEW (not FINAL)
File: `out/Agentoon_Style05_Class06_Build_Your_Own_Claude_Skills-PREVIEW.mp4` · 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 77.3 s.

## PASS
- validate-render.sh: 0 fail, 0 warn. -15.1 LUFS, true peak -1.3 dBTP, no silence >= 1 s, 77.3 s (brief 70-80 s).
- Voice lock: `verify_voices.py` OK (11 lines = Dawoud's own Chatterbox voice + approved Studio Voice). No robot, no ElevenLabs, no Kokoro.
- Retention map linted clean (15 rows, 9 re-hooks, 0 boring). Hook 1 ("Still typing the same long prompt...") pays off inside 10 s.
- Every step comes from the official pages read 1 Jan 2027 (OFFICIAL-SOURCES.md). No statistics; the usage line is labelled "no guaranteed savings".
- The example skill was TESTED for real (Claude Code CLI 2.1.358): `/social-caption` works; a natural-language request also triggers it; the generated SKILL.md and ZIP are valid (skill folder at the ZIP root).
- Legs: standing wide shot with full body, feet and shadow in the closing scene. Seated scenes are desk shots (upper body), per the Style 5 rule.
- Sunset: warm golden-hour office and sky, then the lit evening skyline. Rain never enters the interior (no rain this class).
- Frames checked: contact sheet of 10 final-video frames, captions off the screens, lip crops show mouth open vs closed.

## LIMITS / FAIL (why this is not FINAL)
1. The claude.ai window is RECREATED (labelled on screen); real claude.ai recordings of create, download, upload, enable and the chat result are not possible without the owner's login. See MUST-RECORD.md.
2. The Claude Code terminal and caption results are VERBATIM text from real CLI runs on this build, not a screen recording.
3. Speaking pace is ~178 wpm (target 155-170): the approved Chatterbox voice runs fast and the brief's lines were kept exact. Not sped up.
4. motion-profile.sh still scores the monitor-insert holds as static (13-58 s) even after narration-timed zooms; the screens change every 3-5 s (typing, steps, rail, labels) but pixel energy is low.
5. Sunset is a colour grade of the existing Class 05 daylight plates plus a new sky layer; no new Blender render was made.
6. Closing line: speech recognition hears "AgentTune.ai" (recognizer limit; the TTS spelling is the owner-confirmed "Agent toon dot A I"). The owner should listen to the last 5 s.
7. Tools named in the brief that did NOT run: HyperFrames, Motion Canvas, Figma, a new Blender scene, Lemo Opuscar, OneTake, ClaudeAnimationBase.
