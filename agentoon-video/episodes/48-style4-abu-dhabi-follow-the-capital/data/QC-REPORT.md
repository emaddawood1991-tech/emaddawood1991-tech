# Ep48 — ABU DHABI: FOLLOW THE CAPITAL — QC report (PREVIEW, not FINAL)

Verdict: **PREVIEW**. Final gate not run (HyperFrames-based checks do not apply to this Remotion episode); blockers below.

## PASS (automated, `validate-render.sh` on the delivered MP4)
1080×1920, H.264, yuv420p, 30 fps, AAC 48 kHz; duration 90.3 s; integrated −15.2 LUFS, true peak −1.5 dBTP; no silence gap ≥ 1 s. Speaking pace ≈ 154 wpm (the script's whole-video figure of 137 wpm includes the intro/outro tail).

## What is real
- Island outlines (Al Maryah, Al Reem, Saadiyat) and the six tower/hotel positions + heights are real OpenStreetMap data (ODbL, attribution on screen and in `data/osm_*.json`).
- Every on-screen figure traces to `data/SOURCES.md` (Mubadala/Aldar release 7 Dec 2026, Abu Dhabi Media Office, Fortune 9 Dec 2026). Distinctions kept on screen: assets managed by attendee institutions ≠ invested in Abu Dhabi; AED 60B+ = announced value, not capital deployed; +54% is a growth rate (index 100→154 is derived, labelled), absolute AUM not disclosed.
- No Google Maps/Earth imagery or 3D tiles were used.

## Limitations (honest)
1. **Map is not a full city model.** Only island outlines + 6 towers are real data. Wider coastline, roads, bridges and the Abu Dhabi main island were NOT obtainable (OSM/Overpass host blocked; Alexandria returns centre points only). The sea is a plain analysis grid. Tower footprints are estimated squares; heights are the OSM tags drawn ×2.5.
2. **Expansion massing is illustrative** (announced project; location inside Al Maryah not surveyed) and labelled so on screen.
3. **No Blender buildings.** Buildings are CSS-3D extrusions in Remotion, not photoreal PBR; no real facades, materials or reconstructed landmarks. "Satellite to reality" is a flat-outline → extruded-towers transition, not a satellite photo transform.
4. **No official logos, speaker portraits, event footage or news cards** (assets unavailable; unverified cards from the reference were not reproduced).
5. **Voices:** Kokoro stand-ins (Dawoud `am_michael`, Agentoon `am_adam`); ElevenLabs Adam audio host is blocked here. Use `data/ELEVENLABS-DIALOGUE-PACK.md` lines to generate/upload the real MP3s.
6. **Motion profile:** smooth camera orbits and counters; `motion-profile.sh` reads low (few hard cuts, long gaps between bursts). Visual changes every 3–5 s come from counters, chips, camera moves and the rising extrusions.
7. **Not done:** Vercel interactive preview, Figma dashboard, Blender project; `mobile-check.sh`/`no-placeholders.sh`/`final-gate.sh` not run; lip-sync spot-checked on contact sheets only.
8. Roles of Al Reem (mostly residential) and Saadiyat (cultural) are general descriptions, shown with "not investment advice".

## MUST SUPPLY for a FINAL
Adam + Dawoud MP3s; official logos/speaker photos/footage with permission; a fuller OSM/GeoJSON export (coast, roads, bridges, building footprints) or allowing `overpass-api.de`; official masterplan if the expansion location should be shown.
