# QC REPORT · Class 04 "Stop Using Claude Without Connectors" (repo episode 57) · VERDICT: PREVIEW (not FINAL)

File: `out/Agentoon_Style05_EP57_Claude_Masterclass_Class04-PREVIEW.mp4` · cover: `out/Agentoon_Style05_EP57_cover.png` · reviewed 2026-12-22.

## PASS
- Format: 1080x1920, H.264 yuv420p, 30 fps, AAC 48 kHz, 101.2 s (brief 95-105 s). `validate-render.sh`: 0 fail, 0 warn.
- Audio: -15.1 LUFS integrated, true peak -1.5 dBTP, no silence gap >= 1 s; voice above rain, music and SFX.
- Voice: Dawoud = his Chatterbox clone, approved Studio Voice (B) through `agentoon_voice.py`; brand lexicon applied; no ElevenLabs.
- Pace: 171 wpm over the whole video (about 183 while speaking).
- Retention map: 18 rows, 12 re-hooks, 0 BORING, 0 errors (`retention-lint.py`).
- Real material: crops of three official help articles (connect steps, use steps, custom connector steps, Drive permissions, approvals and citations, MCP security list) and of five real claude.ai/directory connector pages (logos, names, "by Google/Slack/Notion"), with drawn highlights; sources and dates on screen (`OFFICIAL-SOURCES.md`).
- Same office, Dawoud, rain and Downtown Dubai skyline in the glass; gold outline on; final standing shot shows full legs and feet; Dawoud only (no robot, no Claude mascot).
- Honesty: example prompts are labelled EXAMPLE PROMPT · NOT RUN; the Drive prompt is labelled PROMPT ONLY, "no response is shown here"; the summary slots are labelled ILLUSTRATION · NOT A RESULT; no connector result, Google sign-in or response is shown; no connector is called free; no personal data shown.
- Frame review: stills from every scene at the real camera; overlaps found and fixed before the final render (hook cards vs headline, Gmail tile under the path bar, MCP card text, shield panel over the real crop, cover headline).

## FAIL / LIMITS (why this stays PREVIEW)
1. **No real connecting or demo recording.** claude.ai needs the owner's login: the real connector flow, the Google authorization screen, the "Agentoon Demo Project Brief" demo, Claude's genuine response, the Gmail/Calendar/Slack runs and the custom connector form could not be captured. They appear only as labelled recreations, prompts and illustrations. The brief's "show Claude's genuine connector activity and verify the source" is therefore NOT delivered.
2. **Logos not taken from the vendors' own sites** (the network proxy blocked ssl.gstatic.com, a.slack-edge.com, www.notion.com; no setting was changed). The logos shown are crops of the real claude.ai directory pages plus the existing Claude mark; they are slightly soft at large size.
3. **Pace:** about 183 wpm while speaking (target 155-170); changing it would alter the approved voice.
4. **Motion profile:** mean energy 1.1, 1 burst, 10 static stretches by the metric (it does not count overlays building inside the inserts); the retention map still changes the picture every 3-8 s.
5. **Cameras:** only five office plates, so no orbit or true over-the-shoulder shot; the skyline layer is illustrative and still PROPOSED.
6. **Closing line:** speech recognition hears "AgentTune.ai" (known recognizer limit; you confirmed the pronunciation by ear on 2026-12-20). Please listen to `resources/Dawoud-closing-line-check.mp3`.
7. **Minor graphic defect:** the banner "NOT LISTED? ADD A CUSTOM CONNECTOR" is slightly wider than its pill (about 3 s). Not re-rendered.
8. Lip-sync was not frame-checked this time (same rig and audio-envelope method as Classes 01-03).
9. Not used: Figma, Motion Canvas, HyperFrames, OneTake, Lemo Opuscar, ClaudeAnimationBase, Vercel, new Blender renders (only the approved Blender plates). The brief listed them; they were not needed and are not claimed.

## Deviations from the brief (all from official pages)
After "Manage connectors" the directory opens through the "+" next to Connectors (added to the narration); Drive can only change files Claude created (added, with the "you change originals in Drive yourself" line); by default, outside Auto mode, Claude asks before sending or changing (stated as "by default"); custom connectors run from Anthropic's cloud and need a public address; free plans get one custom connector. Claude Chrome/Cowork not covered. Class 05 teaser follows the owner's wording ("conversations into complete workflows"); the curriculum registry is updated.

## MUST RECORD (for FINAL)
1. "+" > Connectors > Manage connectors > Google Drive > Connect, and the real Google authorization screen (demo account; hide addresses).
2. A Drive document "Agentoon Demo Project Brief" (fictional) and the exact prompt with the Drive connector on: real connector activity, real answer, opened source link.
3. Optional demo-account runs for Gmail, Calendar, Slack, and the custom connector form (no real address or key).
