# QC REPORT · Style 5 · Claude Masterclass · Class 01 · VERDICT: PREVIEW (not FINAL)
File: `out/Agentoon_Style05_EP54_Claude_Masterclass_Class01-PREVIEW.mp4` (103.9 s, 1080x1920, 30 fps, H.264/yuv420p, AAC 48 kHz). Reviewed on the actual MP4 (phone sheet, 10 late frames, lip crops, a segment re-render after a defect).

## PASS
- Format and audio (`validate-render.sh`: 0 fail, 0 warn): 103.9 s (max 110), -15.1 LUFS, true peak -1.3 dBTP, no silence over 1 s.
- Retention map lints with 0 errors and 0 BORING (11 re-hooks, hook by 3 s, payoff delivers the promise). 2 warnings: duration above 90 s (class target 90-110 s) and "guarantee" appears only in a negation ("will this guarantee... No").
- Approved Style 1 office plates reused unchanged (A, B, C, M, L); Downtown Dubai skyline layer and rain clipped to the glass; rain never indoors; screens use perspective-correct homography with the monitor expanding to an insert.
- Dawoud: permanent 2D rig, gold outline on, never labelled "Emad"; seated and standing; legs and shoes clearly visible in the standing wide shots (36-48 s and 92-104 s); no object covers his face (a defect where the laptop screen layer covered his chin was found and fixed).
- Voice: owner's Chatterbox clone, approved Studio Voice (B), brand lexicon applied.
- Facts: every product claim traces to a page read 2026-12-21 (`OFFICIAL-SOURCES.md`); unverified claims from the reference are omitted; the real support.claude.com screenshot is labelled REAL; recreated prompts/notes and illustrations are labelled RECREATED / ILLUSTRATION; the source is credited on screen.
- Readability: captions 58 px, graphics 54-60 px, official crops about 26-29 px effective on a phone, nothing over Dawoud's face; fine print 22 px.
- Defect fixed in QC: official-page crops cut off text ("lanning...", "...when re"); segment 1800-2299 re-rendered and spliced.

## FAIL / LIMITS (reasons it is a PREVIEW)
1. **No real Claude screen recordings.** Only the support-page screenshot is real; the chat UI, prompt panels and notes are recreated. MUST RECORD: (a) the owner's Settings > Usage screen (blur account details), (b) one real chat with the vague prompt and the ten-percent prompt, (c) the owner's approval of the rainy Dubai window direction.
2. **Speaking pace is about 182 wpm** while speaking (170 wpm over the whole video). Target 155-170. The cause is the approved Dawoud voice settings; changing the speed would alter the approved voice (no time-stretch is allowed), so it needs owner approval of a different `cfg_weight`.
3. **Motion profile is weak** (`motion-profile.sh`: mean energy 0.8, 7% alive time, no bursts of 8+ per 0.5 s, long low-energy stretches during inserts and standing shots). Content changes (highlights, bubbles, segments) are local and small; camera moves are gentle. A stronger version needs bolder camera moves and transitions.
4. **Pronunciation by ear:** speech recognition hears the closing line as "agent tune" (it cannot tell toon from tune, same as the confirmed Ep53 sample). Listen to `resources/Dawoud-closing-line-check.mp3`.
5. **Cameras:** only five office plates exist. D (three-quarter) is plate C, E is plate M, F is plate L; no plate shows Dawoud's hands on the keyboard, so he appears as a picture-in-picture during inserts. There is no orbit; a new angle needs a Blender render.
6. **Continuity:** Dawoud sits for most shots and stands in plate C shots (cut, then walk-in).
7. Lip-sync verified on still crops only (visemes vary: teeth, closed, small, round); not frame-by-frame.
8. The Dubai skyline is a stylised illustration (no 3D Dubai model exists); direction still PROPOSED.
9. Robot not used (optional in Style 5). The brief named "Alan from ElevenLabs"; the permanent voice system supersedes it; ask before changing.
10. Source timestamps are estimated from transcript position (YouTube timed text unavailable).
11. Engines: Blender (plates, reused, not re-rendered), Remotion, Chatterbox, FFmpeg. Not used: HyperFrames, Figma, Motion Canvas, any new Blender render.
