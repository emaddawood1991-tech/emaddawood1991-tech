# QC REPORT · Episode 60 · Style 1 · "Claude Got an Upgrade. My Budget Didn't!" · VERDICT: PREVIEW (not FINAL)
File: out/EP60-STYLE1-OPUS-56-BUDGET-PREVIEW.mp4 · 55.83 s · 1080x1920 · 30 fps · H.264 yuv420p · AAC 48 kHz. Cover: out/EP60-COVER.png.

## Automated (run on the final MP4)
- `validate-render.sh`: 0 fail, 2 warn. PASS resolution, codec, pixel format, 30 fps, AAC, duration 55.8 s (brief 55-60 s), loudness -15.3 LUFS, true peak -1.3 dBTP, no silence gap >= 1 s. WARN: whole-video pace 119 wpm (voice-only speaking pace about 136 wpm; both approved voices are slower than 155-170, and the exact dialogue was kept) and duration under 60 s (brief allows 55-60 s).
- `retention-lint.py` on `data/retention-map.json`: PASS (0 errors, 0 BORING, 5 re-hooks).
- `verify_voices.py` (voice lock): OK, 6 robot lines = registry robot voice. Claude mascot lines = Kokoro am_michael (approved mascot voice, flagged `kokoro_ok: claude-mascot`, `audio/claude/kokoro_manifest.json`). No Alan/Adam/Grant/ElevenLabs. Render went through `render_guarded.sh`.
- `motion-profile.sh`: mean energy 1.7; static stretches by the frame-difference metric 7.0-11.0 s (changelog insert) and 33-44.5 s (model picker, price cards, typing). Those holds are UI scenes; they keep a slow push-in, highlight boxes, rolling counters and a dollying reaction window with both characters, but the metric still scores them low. Treat as a pacing note for the owner.
- `mobile-check.sh`: contact sheet reviewed at 360 px. Captions sit at the top (y 205-395) and never cover the inserts; honesty badges were enlarged after the first check (34 px in monitor space); the bottom footer disclosure is 19 px (small by design).
- `no-placeholders.sh` / `final-gate.sh` are HyperFrames-only (need `index.html`); not applicable to this Remotion episode. The FINAL gate is not claimed.

## Manual checklist
| Item | Result |
|---|---|
| Real vs labelled | PASS: real changelog capture, verbatim `/model` text, verbatim Opus 5.6 output, docs prices; every illustration carries a label (task cards, workflow, "50 videos" joke, calculator prop, skyline) |
| Facts | PASS: all claims in `data/OFFICIAL-SOURCES.md`, checked 2026-12-26; prices shown as API prices, not subscription; no guaranteed savings; the 2x per-token line is computed from the two published prices and says tokens per task vary |
| Brief's claim "50 videos automatically" | PASS: never claimed; the video says it needs the configured workflow and labels the 50 as a joke |
| Characters | PASS: robot LEFT, Claude mascot RIGHT (original short-legged sprites, four short legs), standing floor shots in every scene so legs and feet show (hook, medium shots, reaction window, finale); outline on |
| Robot lip-sync | PASS after fix: mouth driven by the audio envelope on all 6 robot lines (checked frames: wide open, small "o", closed smile when silent); first render had fixed mouths on lines 1, 3, 8 and was re-rendered |
| Claude lip-sync | Sprite TALK clips gated by the Claude audio envelope (checked in contact sheets) |
| Hands | Articulated robot arms/hands with gestures anchored to lines, listening sway; no clipping seen |
| Subtitles | Word-highlighted, top band, never over interface or legs |
| Audio | Voice dominant, SFX synced to the same timeline, rain ambience, short boing on "50" and error buzz on the calculator, no clipping |
| Privacy | No keys, emails or account details on screen (the TUI capture shows only the model list) |
| Brand | "Agentoon.ai" on screen; spoken as "Agent toon dot A I" (ASR hears "agenttune.ai", the known recognizer limit; owner confirmed the spelling by ear on 2026-12-20: listen to `resources/Robot-closing-line-check.mp3`) |

## Engines (what actually ran)
Blender 5.3 plates (approved office, unchanged) · Remotion (all composition, screens, characters, motion graphics, captions) · FFmpeg (finish, loudness, QC) · Chatterbox (robot voice) · Kokoro (Claude mascot voice) · Claude Code CLI (real `/model` capture and real Opus/Sonnet 5.6 runs) · Firecrawl (official pages). NOT used: HyperFrames, Figma, Motion Canvas, OneTake (ideas only), Lemo Opuscar, ClaudeAnimationBase, GSAP, Vercel: no scene needed them.

## Why PREVIEW, blockers
1. No screen recording of the real `/model` picker or of the real prompt being typed (text captures re-set on screen) - see MUST-RECORD.md.
2. Rainy Dubai skyline remains a PROPOSED stylised illustration awaiting owner approval.
3. Pace: speaking about 136 wpm.

## Deviations from the brief
Announcement shown via Anthropic's changelog capture (announcement page opens with an intro video); Claude mascot voice stays Kokoro (voice lock); scene 6 output is a real Opus 5.6 run of the exact prompt (generic AI tutorial ideas, not Agentoon episodes); duration 55.8 s.
