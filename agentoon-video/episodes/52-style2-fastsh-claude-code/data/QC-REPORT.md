# QC REPORT — Episode 52 · Fastsh (Style 2, Claude Code Edition) — PREVIEW
File: `out/Agentoon_Style02_EP52_Fastsh_Claude_Code-PREVIEW.mp4` (63.3 s, 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz) · cover `out/Agentoon_Style02_EP52_cover.png`. Verdict: **PREVIEW** (not FINAL; reasons below). Nothing published.

## Engines that actually ran
Remotion 4 (all scenes, cover) · Playwright (github.com screenshots) · local Chatterbox (robot voice, per the permanent voice system) · kit audio mixer + ffmpeg. NOT used: Blender (bpy not installed; CSS 3D laptop instead), Motion Canvas, Figma, HyperFrames.

## Automated
PASS resolution, codec, pixel format, 30 fps, AAC, duration, loudness -15.2 LUFS, true peak -1.3 dBTP, no silence >= 1 s. Retention map lint PASS (13 rows, 7 re-hooks, no BORING). Pace WARN: ~135-140 wpm (the local voice is slower than the 155-170 target; not time-stretched).

## Facts (all traced in data/OFFICIAL-SOURCES.md)
39.06 -> 21.32 s, 11 -> 2 calls, $0.4292 -> $0.2217 (-48.3%) from BENCHMARKS.md section 1 (developer-reported, one workload); install commands from the v1.6.0 release notes/README. Shown as DOCUMENTED, NOT RUN: no Windows machine here, so no install, doctor or /mcp result is claimed or shown.

## Characters
Robot: full body with legs and feet visible in every scene, thin outline in light/dark mode per the new rule. Claude pixel mascot built from the owner's reference sheet (states idle, bounce, wave, look, walk, run); no outline applied (not covered by the rule). Labelled "animated interpretation, not official Anthropic".

## Known issues (honest)
1. Motion profile is weak: mean energy 1.1, 10% alive time, long static stretches (14-24 s, 27-35 s, 36-54 s) despite a camera push and drifting grid; diagram scenes and screenshot scenes move slowly.
2. Official logos (Windows, Claude Code, Codex, Antigravity) not available offline: shown as text chips and labelled. The brief asked for real branding.
3. Word-level caption highlight timing is estimated (local TTS gives no word timings).
4. Robot lip-sync is driven by the audio envelope (not phonemes).
5. final-gate.sh / no-placeholders.sh expect a HyperFrames index.html: not applicable, FINAL not claimed.
6. Claude's wave/bounce animations are simple procedural poses; the brief's "waits for commands, celebrates speed" is approximated by state changes per scene.
