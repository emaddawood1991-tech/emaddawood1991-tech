# EP36 QC report: PREVIEW (not FINAL)
File: out/EP36-FIVE-CLAUDE-CODE-TOOLS-PREVIEW.mp4 · 1080x1920 · 30 fps · 87.06 s · h264 + aac
validate-render.sh: 0 fail, 1 warn (yuvj420p: re-encode to yuv420p before posting). -15.2 LUFS, true peak -3.4 dBTP, no silence gap >= 1 s. 216 words / 87 s = 149 wpm (speech-only about 166).
motion-profile.sh: no hard cuts, but low motion energy (9 % alive time, 0 bursts >= 8.0). Long holds in the stage panels (11-22 s, 24-29 s, 36-40 s, 44-49 s, 55-61 s, 63-76 s). Needs a motion pass before FINAL.
Known issues: faint ghost of the "RETEST PASSED" block during the diff beat (~20 s); no virtual camera moves; end-card logo is a simple reveal.
MUST RECORD (blocks FINAL): real Claude Code chat session; install commands run against a real Claude config; OmniRoute fallback is a controlled mock test; Humanizer and Marketing outputs are Claude following SKILL.md (skills not installed); no official logos for Humanizer / Marketing Skills (author avatars used); Headroom log input is generated with a planted FATAL line.
