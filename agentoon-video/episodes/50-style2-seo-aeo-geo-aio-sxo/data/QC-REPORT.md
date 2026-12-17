# QC REPORT · EP50 "SEO Is Only the Beginning" · VERDICT: PREVIEW (not FINAL)

File: `out/Agentoon_Style02_EP50_SEO_AEO_GEO_AIO_SXO-PREVIEW.mp4` · 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 68.84 s.
Engines that actually ran: Remotion 4 (composition, text, counters, transitions, final render), three.js via @remotion/three (miniature coffee shop), Motion Canvas 3.17 headless (GEO information-flow clip), Figma (acronym pill components, node 2:2), Kokoro on-device TTS (stand-in voice), kit audio synth (music + SFX), FFmpeg. NOT used: Blender (not set up in this container; the shop is built in three.js instead, as chosen by the owner), Vercel, HyperFrames.

## PASS
- Format: 1080x1920, h264, yuv420p, 30 fps, AAC 48 kHz, 68.8 s (brief: 65-70 s).
- Audio: -15.2 LUFS integrated, true peak -2.9 dBTP, no silence gap >= 1 s; voice above music; 63 synced SFX (typing, ticks, pops, connection sounds, quiet transitions).
- Voice-only pace 158 wpm (165 words; the validator's 144 wpm figure divides by total video length).
- All five acronyms, expansions and definitions match `data/FACT-CHECK.md`; no rankings, AI citations, performance results or "guaranteed" claims.
- Every interface is labelled (RECREATED INTERFACE / ILLUSTRATIVE / EXPLANATORY ILLUSTRATION / NOT PERMANENT AI MEMORY / CONCEPTUAL FRAMEWORK); illustrative load times are labelled; Core Web Vitals thresholds are Google's published values.
- Style 2 rules: no office, no Claude character; original robot only, lip-sync verified by crops (closed smile when silent, open mouth when speaking); hand gestures from the articulated robot rig, no circular static hands.
- Mobile check: 28 frames reviewed at 360x640; headlines, callouts and subtitles readable; captions sit below the graphics zone (y 1510+), clear of all graphics; HUD y 138-256; right-side UI column avoided for key text.
- Motion: mean energy 1.4 (static-frame metric), camera pulse on each narrated cue, slow push-in, drifting particles, phone sway, 3D shop orbit; one transition family (circle reveal from the active acronym tab).
- No API keys, personal data or third-party logos on screen.

## FAIL / BLOCKERS (why this is a PREVIEW)
1. **No genuine interface footage**: google.com, chatgpt.com, gemini.google.com, perplexity.ai, pagespeed.web.dev, search.google.com all returned 403 from this environment. The brief's "genuine Google Search / AI answer / PageSpeed footage" is therefore missing. See `MUST-RECORD.md`.
2. **Voice is a stand-in** (Kokoro am_adam, local). The ElevenLabs Adam audio host is blocked here. `ADAM-SCRIPT.md` has the 7 lines; after the MP3s are uploaded the whole video re-times via `scripts/make_ep50_data.py` + `make_ep50_audio.py`. No 10 s Adam approval sample has been delivered.
3. **Motion profile**: still 5 stretches of 2.5-3.5 s with low frame change (0-2.5 s hook opening, 7-9.5 s, 28.5-31 s, 38.5-42 s, 49-53.5 s) and few big bursts (the reference has a burst about every 2.5 s). Next pass: punchier opening and mid-scene transformations.
4. Blender was not used (see above); the 3D shop is stylised low-poly, not photoreal.
5. SXO load-time counters (4.7 s vs 1.9 s) are illustrative, not measured.
6. Minor: the robot overlaps the lower-left of the left phone in the SXO scene and its antenna touches the GEO answer card; the hook's five pills briefly cross the headline while flying in.

## Honest notes on the reference
The reference (iaz.labs 1000295748) was followed for structure, pacing and the acronym-tab HUD idea; its illustrations, characters and branding were not copied.
