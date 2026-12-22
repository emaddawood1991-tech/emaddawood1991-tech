# QC REPORT · Class 05 · Stop Chatting With Claude. Start Giving It Real Work. (repo ep58)
Verdict: **PREVIEW** (not FINAL). Checked 2026-12-22 on the rendered MP4 `out/Agentoon_Style05_EP58_Claude_Masterclass_Class05-PREVIEW.mp4`.

## PASS (automated, `validate-render.sh`: 0 fail, 0 warn)
- 1080x1920, h264, yuv420p, 30 fps, AAC 48 kHz, 97.6 s (limit 110 s)
- -15.1 LUFS integrated, true peak -1.2 dBTP, no silence gap >= 1 s
- Retention map linted: 0 errors, 0 BORING rows (1 warning: 97.6 s > 90 s)
## PASS (manual, viewed frames)
- Weather change starts at frame 600 = exactly 20.0 s: rain thins 20-30 s, clouds drift, sky brightens, sun reaches the desk by about 35 s; same office and skyline geometry (Blender Cycles daylight plates cross-faded, no light beam, no background swap)
- Dawoud teaches throughout; thin gold outline on; standing wide shot with full legs in the closing scene
- Real crops of official pages shown with highlights (Availability, "Start a Cowork session" note, five steps, briefing, usage, deleting, stop/redirect); all dated 2026-12-22
- Lip-sync spot check at three speaking frames: mouth open; wide shot shows posture only
- Brand text correct (Agentoon.ai, @agentoon.ai), signature line present
## FAIL / LIMITS (why this stays PREVIEW)
- **No real Cowork recording.** Cowork sits behind a login; the prompt screen is a labelled recreation and the prompt is marked "NOT RUN IN THIS VIDEO". No Claude plan, progress, or result is shown as real.
- **The Excel tracker and Word report are EXAMPLE files** built locally by `resources/demo/build_demo_deliverables.py` from the fictional demo data. They are labelled on screen and are NOT Claude's output.
- No official Cowork footage used (no verified reuse right). No Excel/Word logos (no verified official source).
- Pace 174 wpm on the whole video (about 182 while speaking), above the 155-170 target; slowing would change the approved voice.
- Motion profile is weak: alive time 12%, one motion burst, longest gap between bursts 50 s (target about 3 s). The look is calm on purpose (insets and typed text), but a reviewer should check it holds attention.
- Closing line ASR hears "AgentTune.ai" (known limit of the recognizer; the brand spelling lexicon was confirmed by the owner by ear on 2026-12-20). The owner should listen to `resources/Dawoud-closing-line-check.mp3`.
- Only five office plates exist; wide shots reuse A/B/C/L/M. Dubai skyline is illustrative (PROPOSED direction until the owner approves).
## MUST RECORD (to become FINAL)
1. Real Cowork session on the demo files (upload or approved folder): plan shown before files, progress, completed XLSX and DOCX, with account details hidden.
2. Open the real generated files and check dates, owners and statuses against the three sources.
3. Real "Cowork" option or the unified chat in the message box, on an eligible paid plan.
## Engines and tools that actually ran
Blender (bpy, Cycles) for daylight plates; Remotion for all composition; three/Remotion components for the skyline weather layer; Chatterbox (local) via `agentoon_voice.py` for Dawoud; faster-whisper for word timing and the closing-line check; Firecrawl for the official pages; LibreOffice/openpyxl/python-docx for the example files.
Not used: Figma, Motion Canvas, HyperFrames, OneTake, Lemo Opuscar, ClaudeAnimationBase, Vercel, Pexels, Shotcut.
