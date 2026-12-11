# QC REPORT · Episode 43 (Style 1 · Ep 07): Claude Code, your AI YouTube production team
Verdict: **PREVIEW** (not FINAL). File: `out/EP43-STYLE1-CLAUDE-CODE-YOUTUBE-TEAM-PREVIEW.mp4`. Cover: `out/EP43-COVER.png`. Nothing published.

## PASS (measured on the actual MP4)
- 1080x1920, 30 fps, H.264, yuv420p, AAC 48 kHz, 90.3 s (`validate-render.sh`: 0 fail, 0 warn).
- Loudness -15.0 LUFS, true peak -2.7 dBTP, no silence gap >= 1 s.
- Pace: 234 words; 155 wpm over the whole video, about 170 wpm while speaking (top of the 155-170 target).
- Lip-sync spot check (frames at 13.0 s silent vs 14.7 s / 15.1 s speaking): mouth closed when silent, open shapes while speaking. Not a frame-by-frame audit.
- Mobile sheet (`out/*.mobile/sheet.png`): captions sit above the content band, never over commands; inserts are large (monitor expands full-width); safe areas respected.
- Approved office reused unchanged (Blender plates A/B/C, lamp-fixed). Lamp check: no 3D bounding-box intersection between lamp and monitor parts in `assets/office/office_screens_lampfix.blend` (script run here). In plate A the lamp shade overlaps the monitor corner only in perspective.
- Rain stays outside: skyline + rain share the window-glass mask; interior untouched. Legs visible in plate C (closing). Claude mascot unchanged (four short legs, no human limbs), beside the robot at the end.
- Claims: every command, count (11 skills, 21 formulas), install route and limit statement traces to `data/OFFICIAL-SOURCES.md`; tool output on screen is verbatim (`data/real/`).

## Honest limits / FAIL list (why this is a PREVIEW)
1. **Voices are local stand-ins** (Kokoro am_adam for the robot, am_michael for Claude), not the approved ElevenLabs Adam. The ElevenLabs audio host is blocked here; no 10 s Adam sample was generated for this episode.
2. **No genuine Claude Code recording.** The laptop shows the slash command typed (labelled CONCEPT); nothing was run inside a real Claude Code session. The install and tool outputs are real shell/Python runs, GitHub page is a real capture.
3. **Dubai skyline is a stylised 2D vector illustration**, not a 3D model: no Dubai 3D asset exists in the repo and no new Blender render was made (Blender used only for the reused office plates). It has a Burj Khalifa-style stepped tower, varied towers, lit windows, drifting clouds, haze, traffic streaks. It is labelled "stylised illustration" in the footer.
4. **Motion profile is low** (`motion-profile.sh`: mean energy 0.9, 0 bursts, longest gap 87.5 s): dark UI inserts read as low energy although text, rows, counters or camera change about every 3-5 s. Not stronger burst motion.
5. Not stated as facts because unverified: the $151 / $3,411 monthly-cost claim, a 30-day plan (the skill plans a week), pasting one video link, automatic rendering (yt-edit prints cuts only).
6. `no-placeholders.sh` and `final-gate.sh` are HyperFrames-specific (need index.html) and could not be run on this Remotion episode; `mobile-check.sh` produced the sheet reviewed manually.
7. Source (Remotion): `remotion-fx/src/ep43/`, `src/fx/DubaiSkyline*.tsx`; no editable Blender project was produced for the skyline.

## Fixes made during QC
- Terminal text cropped in the edit/pkg scenes -> font sizes reduced and re-rendered.
- Claude placed beside the robot on the floor in the closing shot (plate C).
- Long laptop command overflowing its screen -> length-based font size, frames 112-719 re-rendered and spliced.
- First render attempt was ~25x too slow (skyline as live SVG with filters): art now pre-rendered once to PNG layers.

## Engines actually used
Blender 5.3 (office plates, reused) · Remotion (compositor, skyline, screens, characters, text, cover) · Kokoro TTS (local) · ffmpeg · Playwright (GitHub capture).
## MUST RECORD / SUPPLY for FINAL
Approved ElevenLabs Adam audio (or mp3 upload) · a real Claude Code screen recording of install + /yt-script + /yt-edit · approval of the Dubai skyline direction.
