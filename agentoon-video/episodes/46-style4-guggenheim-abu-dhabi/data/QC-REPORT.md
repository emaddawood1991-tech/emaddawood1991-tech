# QC report: Style 4 · Guggenheim Abu Dhabi: 20 Years in the Making · PREVIEW (not FINAL)
Engines that actually ran: Blender 5.3 Cycles CPU + AgX (model, 276 portrait hero frames), Remotion 4 (maps, typography, counters, characters, compositing), Kokoro TTS (stand-in voices), FFmpeg. HyperFrames, Figma, Vercel, GSAP, OneTake: not used.
Output: out/EP46-GUGGENHEIM-DAWOUD-AGENTOON-PREVIEW.mp4 · 110.7 s · 1080x1920 · 30 fps · H.264 yuv420p · AAC 48 kHz.

## PASS
- Format, codec, pixel format, fps, audio stream. Loudness -15.3 LUFS, true peak -1.9 dBFS, no silence >= 1 s.
- Facts as on screen carry source labels (DCT / BESIX / HSSG). Conflicts shown on screen (82,500-84,000 m2; 88 vs 91 m). 20-year journey vs about 5 years of main construction explained; no claim of 20 years of continuous construction.
- Visible effects (code + rendered + viewed): reversed construction reveal with year counter, rolling counters (1,511; 88 m; 80,000 / 11,600 / 23,000 m2), underground pile cutaway with scale, timeline, measurement line, illustrative airflow, stage-by-stage Blender construction (cranes slewing, cones grown along their own axes), material close-ups, holographic model panel, camera drift.
- Both presenters (Dawoud 2D rig, original robot) use word-anchored gestures and text-derived visemes; robot calls him Dawoud.

## FAIL / LIMITS (why this is PREVIEW)
- Duration 110.7 s is inside the brief (110-120 s) but above the repo's 110 s soft cap.
- Voices are Kokoro stand-ins (about 146 wpm speaking), NOT ElevenLabs Adam: the audio host is blocked here. A 10 s Adam sample was not generated for this episode. See ELEVENLABS-DIALOGUE-PACK.md.
- Building is a procedural visual reconstruction estimated from public photos, not official CAD/BIM; plan dimensions, cone angles and the surrounding city are estimates; no interior modelled; materials procedural (Poly Haven / ambientCG blocked). Airflow and construction sequence are illustrative.
- Abu Dhabi map is a stylised schematic (real map data unavailable), labelled on screen. No official logos/photos/footage obtained: contractor names are text cards.
- Unverified: exact inauguration date (the video does not state 8 December; only the 11 December public opening), and the 2006 announcement (labelled REPORTED).
- Motion profile: 0 bursts, mean energy 0.8 (smooth camera drift and crossfades, few hard cuts); a few transitions (map to model crossfade) are soft.
- Not run: mobile-check.sh, no-placeholders.sh, final-gate.sh (HyperFrames-only). Lip-sync spot-checked on contact sheets only. Blender .blend not re-saved after the film-mode sky/clip fixes.

## MUST SUPPLY for FINAL
Adam + Dawoud MP3s; CAD/BIM or site plan; official logos and photos; real Abu Dhabi map data (allow overpass-api.de or upload GeoJSON); confirmation of the inauguration date and the 2006 announcement.
