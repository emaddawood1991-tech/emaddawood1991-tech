# QC · Windows + R Part 8, commands 56-60: PREVIEW (not FINAL) · checked 2026-12-25
File: out/WINDOWS-RUN-PART8-PREVIEW.mp4 · 85.6 s · 1080x1920 · 30 fps · H.264 yuv420p · AAC 48 kHz. Cover: out/WINDOWS-RUN-PART8-COVER.png. Engine: Remotion only (no Blender, no HyperFrames).

## PASS (validate-render.sh: 0 fail)
Codec, pixel format, fps, duration (limit 75-90 s), loudness -15.2 LUFS, true peak -1.4 dBTP, no silence gap >= 1 s. Speaking pace 169 wpm (204 words / 72.4 s of speech; the script's 143 wpm warning counts scene pauses and the end card).
Registry: commands 56-60 repeat nothing in docs/WINDOWS-COMMAND-REGISTRY.md (episodes 06, 09, 17, 26, 33, 45); registry updated.
Sources: powercfg /batteryreport, netstat -a -b -n -o, ms-settings:clipboard / appsfeatures, Win+V clipboard history and the Display Color Calibration page read on Microsoft pages 2026-12-25 (data/OFFICIAL-SOURCES.md).
Frames reviewed (phone-size sheets): battery report cold open, keyboard with Win and R lit and fingers, five window scenes with highlights following the narration, Ctrl+Shift+Enter chips, recap 56-60, closing text. Robot legs and feet visible in every scene; subtitles sit at the top, clear of the windows and the robot.
Safety wording: no claim that an unfamiliar connection or program is malware; nothing reset, restarted, uninstalled or switched off; calibration is cancelled.

## FAIL / BLOCKERS (why this stays PREVIEW)
1. **No Windows PC (cloud Linux container): the five commands were NOT run or tested on genuine Windows 11.** Every Windows window is an original drawing labelled "ILLUSTRATION · NOT A REAL WINDOWS RECORDING". The brief asked for real recordings and real results; those are listed in data/MUST-RECORD.md.
2. **Battery numbers are EXAMPLES** (50,000 / 41,000 mWh = 82%, cycle count 212) and the netstat rows use sample addresses (RFC 5737 documentation ranges), blurred. Labelled on screen. Nothing was calculated from a real report.
3. `dccw` and Ctrl+Shift+Enter are not stated on the Microsoft pages read; they must be confirmed on a PC.
4. **Voice (VOICE LOCK check 2026-12-26: PASS):** `verify_voices.py` confirms 7 Dawoud lines = his own voice + Studio Voice (manifest written retroactively from the generation log); the robot has no spoken lines, so no Alan audio exists and nothing was replaced; the video was not re-rendered. Earlier note: Dawoud = his Chatterbox clone with the approved Studio Voice (permanent voice system). The brief's "ElevenLabs Adam / Alan" is superseded; the robot has no spoken lines in this brief, so it only gestures (mouth closed) while Dawoud narrates. Say if you want a short robot line in its own voice.
5. Brand name: the closing line was checked with speech recognition; it hears "AgentTune.ai", the known limit of the recognizer (the spelling "Agent toon dot A I" was confirmed by the owner by ear on 2026-12-20). Listen to resources/Dawoud-closing-line-check.mp3.
6. No realistic 3D laptop (no Blender laptop asset in the repo): the keyboard is the CSS-3D graphic with two fingers, the laptop in the closing card is a graphic. The hook shows an example battery report, not a real one.
7. Motion profile is low (0 motion bursts, longest gap 82 s) although something changes every 3-5 s (typing, highlights, zooms, cards); no "cinematic camera moves" beyond zooms and a push.
8. Lip-sync check: robot mouth closed by design; Dawoud has no on-screen face in this episode.

## MUST RECORD: see data/MUST-RECORD.md
## Tools that actually ran
Remotion (all composition, windows, keyboard, robot), Chatterbox via agentoon_voice.py (Dawoud), faster-whisper (word timing, closing-line check), kit build_audio.py (SFX and music), Firecrawl (Microsoft pages).
Not used: Blender, HyperFrames, Figma, Motion Canvas, OneTake, Lemo Opuscar, Vercel.
