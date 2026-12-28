# QC REPORT · Episode 61 · Style 1 · Ep09 · "5 Apps You Need If the Internet Goes Down" · VERDICT: PREVIEW (not FINAL)
File: out/EP61-STYLE1-OFFLINE-APPS-PREVIEW.mp4 · 60.76 s · 1080x1920 · 30 fps · H.264 yuv420p · AAC 48 kHz · cover: out/EP61-COVER.png

## Automated (run on the final MP4)
- `validate-render.sh`: 0 fail, 1 warn. PASS resolution, codec, pixel format, 30 fps, AAC, duration 60.76 s (brief 60-65 s), loudness -15.3 LUFS, true peak -1.4 dBTP, no silence gap >= 1 s. WARN: whole-video pace 119 wpm (speaking pace about 148 wpm; both approved voices are slower than the 155-170 target).
- `retention-lint.py` on `data/retention-map.json`: 0 errors, 0 BORING, 5 re-hooks (run before the render).
- `verify_voices.py` (voice lock): OK, 5 robot lines = registry robot voice. Claude mascot lines = Kokoro am_michael (approved mascot voice, flagged `kokoro_ok: claude-mascot`, `audio/claude/kokoro_manifest.json`). No Alan, Adam, Grant, ElevenLabs. Rendered through `render_guarded.sh`.
- `motion-profile.sh`: mean energy 1.7, 4 bursts, longest gap between bursts 30 s (reference 2.5 s); static stretches by the frame-difference metric in the insert holds (7.5-15.5 s, 25-30 s, 46-51 s). Those holds keep a slow push-in, a bobbing phone, count-ups, chips and a reaction window, but the metric still scores them low. Pacing weakness, reported honestly.
- `mobile-check.sh`: 24 frames at 360 px generated and reviewed (`out/EP61-STYLE1-OFFLINE-APPS-PREVIEW.mobile/sheet.png`): app names, sizes, steps and badges readable; captions sit in the top band and never cover the inserts; safe area respected; footer disclosure small by design (19 px).
- `no-placeholders.sh` / `final-gate.sh` are HyperFrames-only (need `index.html`); not applicable to this Remotion episode. FINAL is not claimed.

## Manual checklist
| Item | Result |
|---|---|
| All five apps, in the reference order (Kiwix, PocketPal, Google Maps, Google Translate, Bitchat) | PASS |
| Real vs illustration | PASS: official page captures, real Kiwix library sizes, help-page steps and limits are real; the phone prop, Wi-Fi animation, download bar, 3D chip, 3D city, kinetic words and mesh are each badged ILLUSTRATION |
| Facts | PASS: every claim traced in `data/OFFICIAL-SOURCES.md` (read 2026-12-28); limits stated on screen (Maps: some regions unavailable, no live traffic offline; PocketPal: speed depends on device, not a medical adviser; Translate: some languages cannot be downloaded; Bitchat: nearby devices, not guaranteed emergency channel); no fabricated results or download counts |
| Reference figures | The reference's 119/49/6.5 GB and its 50,000-downloads claim are NOT used; current library sizes shown instead |
| Characters | PASS: robot left, Claude right (original short-legged sprites), standing floor shots in the hook, finale and the lower reaction window of every insert, so legs and feet show; thin gold outline on |
| Weather | PASS: rain at the start, rain eases from the robot's "What about AI?" (about 18.8 s), sunshine and moving clouds by the Maps scene, sunny finale; same Dubai skyline layer and office geometry (Ep58 daylight plates) |
| Lip-sync | PASS: robot mouth follows the audio (speaking frames open, listening frames closed smile); Claude uses the approved TALK sprite clips gated by its audio envelope |
| Ghosting | The first render showed a double-exposed robot while the lower window faded in; fixed (window now fades in about four times faster) and re-checked in the final render |
| Audio | Voice dominant, SFX on the same timeline as the animation, rain fades with the weather and a very soft morning pad fades in, no clipping |
| Privacy | No keys, emails, locations or messages on screen |
| Brand | "Agentoon.ai" on screen; the closing line has no spoken brand name (no pronunciation risk) |

## Engines (what actually ran)
Blender plates (approved office night + Ep58 daylight plates, reused unchanged) · Remotion (composition, CSS-3D phone, chip and mesh, SVG isometric city, captions) · Chatterbox (robot voice) · Kokoro (Claude mascot voice) · FFmpeg · Firecrawl (official page captures). NOT used: HyperFrames, Figma, Motion Canvas, OneTake (ideas only), Lemo Opuscar, ClaudeAnimationBase, GSAP, Vercel: no scene needed them. The "realistic 3D smartphone" and "3D city" are Remotion CSS/SVG 3D, not Blender renders.

## Why PREVIEW, blockers
1. No recordings of the five apps running on a phone (airplane mode proof, real Kiwix download progress, real PocketPal answer, real Maps and Translate downloads, a real Bitchat test message). Full list in `data/MUST-RECORD.md`.
2. Google Translate tile is a text tile (Google serves only a 16 px icon for the help-page URL).
3. Rainy-to-sunny Downtown Dubai window direction is still PROPOSED until the owner approves a render.
4. Pace about 148 wpm while speaking, and long low-energy holds in the inserts.

## Deviations from the brief
- Dialogue shortened to fit 60-65 s with the slower approved voices: Kiwix and PocketPal lines keep the brief's wording; the Maps, Translate and Bitchat lines are condensed (same steps, fewer words).
- The brief's "genuine interface" demos are replaced by official page captures labelled as such, because no phone recording exists.
- Weather change starts at 18.8 s (not specified in the brief) so the sun arrives with the Maps scene.
