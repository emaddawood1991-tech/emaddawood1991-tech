# EP07 (repo ep35) QC REPORT — STATUS: PREVIEW (not FINAL)
File: out/EP35-GENERIC-AI-WEBSITES-PREVIEW.mp4 · 1080x1920 · 30 fps · 86.98 s · h264 yuv420p + AAC · 52 MB

## Automated (validate-render.sh): 0 fail, 0 warn
- Loudness -15.2 LUFS, true peak -1.9 dBTP, no silence gap >= 1 s.
- Pixel format converted to yuv420p after render (ffmpeg re-encode, crf 17, audio copied).
- no-placeholders.sh: N/A (expects HyperFrames index.html; this episode is Remotion). Manual check: no placeholder text; every screen is a real capture/recording/test report or is labelled CONCEPT GRAPHIC.
- mobile-check.sh: frames + sheet generated (out/*.mobile/sheet.png). Manual review of the phone-size sheet below.

## Real material (all traced to data/ and tests/)
- Demo site: fictional "Flowly", labelled LOCAL TEST SITE. Before/after stages are real Playwright captures/recordings.
- Playwright inspection: 12 checks; first run failed 2 (tap targets, contrast) -> fixed -> 12/12 (tests/report-before-fix.json, report-after-fix.json), shown verbatim.
- GitHub and 21st.dev pages: real captures dated 2026-12-06, labelled.
- Workflow roadmap: labelled CONCEPT GRAPHIC.

## Manual review findings (honest)
1. Motion: motion-profile.sh reports mean energy 1.8, only 30% "alive" time, 1 burst >= 8, longest gap between bursts 52 s, 10 static stretches of 3-6 s (mostly office holds: rain, small robot/Claude movement). Below the production target (burst about every 3 s). The real screen content and caption word-highlights keep it readable, but it is calmer than the standard.
2. Layout: in full-screen-insert scenes the bottom ~45% of the frame is empty dark office; content sits in the upper half. Weak use of vertical space.
3. Lower-third kinetic labels (e.g. IMPECCABLE / 24 COMMANDS · CRITIQUE · AUDIT, TASTE SKILL) overlap the Claude mascot/laptop edge; "AUDIT" and "DESIGN VOCABULARY" are tight/clipped at the right edge.
4. Cover: required texts present; robot disappointed; before/after split present; Claude wears the detective hat and sits beside the laptop but is NOT clearly pointing.
5. Safe areas: captions top, clear of code/UI. OK.

## Not done / not claimed (MUST RECORD list, see PLAN.md)
- impeccable.style and vercel.com unreachable in this sandbox; GitHub captures used instead. `npx impeccable detect` execution was denied; not run. Laptop shows typed README commands + verbatim local inspection output.
- No real Claude Code / Playwright-MCP-driven session recorded.
- No dedicated excited-eyes Claude sprite; final reveal uses CELEBRATE_none.
- Skills NOT applied: scrapbook-collage, neon-outline, ui-depth-reel, agentoon-3d-motion. Figma, Vercel preview, new Blender scene NOT used (Ep06 office plates reused).

## Verdict
final-gate not passed -> stays *-PREVIEW.mp4. Awaiting user approval; recommended fix pass: fill bottom half (move insert/lower-thirds down or add office wide), add motion bursts, fix label overlaps, re-render to a new filename.
