# QC REPORT: Dubai New Year's Eve 2027, Style 4 (repo episode 62). VERDICT: PREVIEW (not final)
File: out/DUBAI-NYE-2027-STYLE4-PREVIEW.mp4 · 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 55.7 s · cover: out/DUBAI-NYE-2027-COVER.png · engines that ran: Remotion (all graphics, characters, captions, fireworks), Chatterbox (voices), FFmpeg. Not used: Blender, three.js, Figma, Vercel, Motion Canvas.

## PASS
- Format/audio (validate-render.sh): 1080x1920, 30 fps, h264/yuv420p, AAC, 55.7 s, -15.3 LUFS, true peak -1.5 dBTP, no silence gap over 1 s.
- Voices (verify_voices.py): Dawoud = own voice + Studio Voice (12 lines), robot = registry robot voice (3 lines); no ElevenLabs, Alan or Kokoro.
- Retention map lints clean (12 rows, 6 re-hooks, 0 boring).
- Facts: every on-screen time, street, station and venue traces to data/SOURCES.md (re-read 31 Dec 2026). The 800,000 figure is shown as "REPORTED, NOT OFFICIAL".
- Lip-sync spot check on the MP4: robot mouth open while speaking (14.9 s), closed while Dawoud speaks (20 s); Dawoud mouth from text visemes.
- Legs and feet of both characters visible in every shot; gold character outline present; Dawoud named as Dawoud everywhere; the robot's lines address no one by name.
- Every picture is badged ILLUSTRATION / SCHEMATIC / STYLISED; no real logo, photo or footage is claimed.

## FAIL / WEAK (why this is not final)
1. NO REAL MAP: OSM hosts (overpass-api.de, download.geofabrik.de) reset the connection; the closure phases are cards on a schematic. The brief's accurate 3D Dubai map, route highlights and metro route animation are NOT delivered. (data/BLOCKERS.md)
2. NO REAL ARCHITECTURE: the Burj-style tower, Metro station, Burj Al Arab sail and Global Village gate are code silhouettes, not the real buildings (Style 4 standard needs photo plates or a labelled model). The "miniature city that transforms into a full-scale city", PBR glass, moving metro trains on real lines and Blender fireworks were not built.
3. MOTION: motion-profile.sh reports mean energy 0.8, 10% alive time and long low-energy stretches (3.5-14.5 s, 21-28 s, 32.5-46.5 s); the longest gap between bursts is far above the 2.5 s reference. The scenes are card-based with a slow push, traffic and fireworks only.
4. PACE: 173 wpm over the video, about 195 wpm while speaking (target 155-170); not changed because the approved voices must not be altered. Duration 55.7 s (within 55-60 s).
5. Mobile safe area (x60-1020, y220-1500): source tags (y 96), the ILLUSTRATION badge (y 142) and first titles (y 186) sit above y 220, and subtitles (y 1700) sit below y 1500 (same placement as earlier Style 4 episodes).
6. ATTENDANCE: no official source; attributed, not verified. Kite Beach and Global Village details rest on Time Out Dubai, Khaleej Times and the venue's own pages.
7. TIME-SENSITIVE: facts valid on 31 Dec 2026; recheck RTA / Dubai Police before posting.

## MUST RECORD / SUPPLY (to make it final)
- An OpenStreetMap extract (Downtown Dubai, Business Bay, Sheikh Zayed Road; ODbL attribution) or working access to an OSM host, for a real road map and route highlights.
- Official photographs or licensed renders of the Burj Khalifa area, a Dubai Metro station, Kite Beach with Burj Al Arab, and the Global Village entrance (with permission), for photo plates.
