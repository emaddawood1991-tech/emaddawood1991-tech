# QC REPORT · Class 03 "Stop Explaining Yourself to Claude Every Time" (repo episode 56) · VERDICT: PREVIEW (not FINAL)

File: `out/Agentoon_Style05_EP56_Claude_Masterclass_Class03-PREVIEW.mp4` · cover: `out/Agentoon_Style05_EP56_cover.png` · reviewed 2026-12-22.

## PASS
- Format: 1080x1920, H.264 yuv420p, 30 fps, AAC 48 kHz, 95.4 s (brief 95-105 s). `validate-render.sh`: 0 fail, 0 warn.
- Audio: -15.0 LUFS integrated, true peak -1.3 dBTP, no silence gap >= 1 s; voice above rain, music and SFX.
- Voice: Dawoud = his Chatterbox clone, approved Studio Voice (B) via `agentoon_voice.py`; brand lexicon applied ("Agent toon dot A I"); no ElevenLabs used.
- Retention map: 18 rows, 12 re-hooks, 0 BORING, 0 errors (`retention-lint.py`).
- Facts: every on-screen path/option traces to two official help articles read 2026-12-22 (`OFFICIAL-SOURCES.md`); no token savings, scores or "perfect recall" claims; "not perfect recall" stated; personal data not shown.
- Real material: cropped real screenshots of the memory article (settings path, pause/reset, single-chat steps) and the projects article (create steps, knowledge, instructions + the "context is not shared" note), highlights drawn on.
- Office, Dawoud, Dubai skyline in the glass with rain outside only, gold character outline on; standing wide shots with full legs and feet at the catch (about 58-64 s) and the closing (about 82-95 s).
- Characters: Dawoud only (no robot, no Claude mascot) as briefed; the robot is not needed.
- Frame review: stills from every scene at phone size; overlaps found and fixed before the final render (hook label/headline, three-card path bar, controls chips, file chip, cover cards).

## FAIL / LIMITS (why this stays PREVIEW)
1. **No real in-app recording.** claude.ai needs the owner's login; Settings, project creation and a real project chat could not be captured here. The project list, instruction editor and prompt screen are RECREATED and labelled; the prompt is typed but **no Claude response is shown** (screen says "YOUR PROJECT, YOUR RESPONSE · NOT SHOWN HERE"). The brief's "show which requirements appear in the actual result" is therefore not delivered.
2. **Pace:** 175 wpm over the whole video, about 187 while speaking (target 155-170). Slowing it would change the approved voice; tell me if you want it.
3. **Motion profile:** mean energy 1.2, 2 bursts, 8 static stretches by the metric (it does not count overlays building inside the inserts; every row of the retention map still changes the picture every 3-8 s).
4. **Cameras:** only five office plates exist, so no true orbit or over-the-shoulder; the skyline layer is illustrative and still PROPOSED until approved.
5. **Closing line:** speech recognition hears "AgentTune.ai" (known limit of the recognizer; owner confirmed the pronunciation by ear on 2026-12-20). Please listen to `resources/Dawoud-closing-line-check.mp3`.
6. **Minor graphic defect:** in the final "assemble" cards the word INSTRUCTIONS touches the chip edge (about 3 s, 2545-2640 frames). Fixed in the cover; not re-rendered.
7. Lip-sync checked on 3 frames only (mouth varies with the voice envelope).
8. Not used: Figma, Motion Canvas, HyperFrames, new Blender renders (only the approved Blender plates); no Vercel preview.

## Deviations from the brief (all from the official pages)
Memory path is **Settings > Your Claude** (older layout Settings > Memory), not "Capabilities"; project name/description are not visible to Claude; context is **not** shared between chats in a project unless in project knowledge (added "One catch"); memory has Pause vs Reset and a per-chat off switch. Curriculum reordered (03 = this class, 04 beyond the chat, 05 briefing/10-80-10); Class 01's and Class 02's closing teasers now point at Class 05.

## MUST RECORD (for FINAL)
1. claude.ai > Settings > Your Claude: memory toggle, Pause/Reset (demo account, existing memory untouched).
2. claude.ai/projects: create "Agentoon Tutorial Demo", add a fictional brand-guidelines file, save the five instruction lines.
3. New chat in that project with the MCP prompt, and the genuine response with the matching requirements highlighted.
