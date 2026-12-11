# Ep01 "One Penthouse or Ten Apartments?" — Dawoud & Agentoon — QC (PREVIEW, not FINAL)
File: out/EP41-DAWOUD-AGENTOON-PREVIEW.mp4 · cover: out/EP41-COVER.png · composition: remotion-fx/src/ep41/Ep41C.tsx (Remotion; three.js graphics; 2D SVG Dawoud rig; original Robot2). Blender/HyperFrames not used for this render.

## Measured
- 1080x1920, 30 fps, H.264 yuv420p, AAC, 90.0 s (top of the 75-90 s range).
- Loudness -15.2 LUFS, true peak -1.6 dBTP, 0 silences >= 1 s.
- Motion profile: FAIL on the "burst every ~3 s" target (0 bursts >= 8.0; longest gap reported 87 s). The profile measures pixel difference; scenes change every 3-5 s (typing counters, bars, bullet rows, camera moves, studio/graphics zoom) but the characters are small and the palette is dark, so the metric reads low. Treat as "needs more energy".

## PASS
- Naming: Dawoud / Agentoon; robot addresses "Dawoud"; no "Emad" on screen.
- Numbers only from data/SOURCES.md (Bulgari medians 2021 AED 4,328 n=33; 2025 AED 11,344 n=18, DXB Interact analysis of DLD data pulled 1 Sep 2026). Counters roll to those values. Aman AED 422 m is NOT shown (sources conflict); only "reported March 2026".
- Disclaimer on screen; "median != investor profit"; both options presented fairly; illustrative/conceptual labels.

## FAIL / BLOCKERS
1. Voices are local Kokoro stand-ins (am_michael = Dawoud, am_adam = robot), NOT ElevenLabs Adam. ElevenLabs audio host is blocked here: generate from data/ELEVENLABS-DIALOGUE-PACK.md and upload the MP3s.
2. Studio is a stylised 2D vector scene; Jumeirah Bay island and city are illustrative (no real map data: map hosts blocked). Labelled on screen.
3. Likeness is stylised; hair and beard still heavier than the photos.
4. Lip-sync = text-derived visemes gated by audio envelope; gestures anchored to key words. Only spot-checked on contact sheets.
5. Not run: final-gate.sh, mobile-check.sh, no-placeholders.sh. Minor overlap: "MEDIAN PRICE != INVESTOR PROFIT" caption crosses the 3D bar in scene 5.
6. Aman scene uses a generic conceptual tower (labelled), not the real building.
