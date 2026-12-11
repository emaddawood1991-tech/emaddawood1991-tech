# Ep44 QC report: PREVIEW (not FINAL)  [Style 2, engine: Remotion only]
File: out/EP44-STYLE2-AI-TEAM-MEETING-PREVIEW.mp4 · 86.3 s · 1080x1920 · 30 fps · H.264 yuv420p · AAC 48 kHz

## PASS (validate-render.sh: 0 fail)
- Codec/pixel format/fps/duration; loudness -15.0 LUFS, true peak -2.6 dBTP; no silence gap >= 1 s.
- Pace 151 wpm over the full video (includes 3.4 s end card); speaking-only about 167 wpm.
- Facts traced to data/OFFICIAL-SOURCES.md; every illustrative part is labelled on screen (four-agent meeting, TEST DATA email, ILLUSTRATIVE calendar, PLAN ONLY edit, illustrative loop).
- Only the speaking tile reacts to its own audio (waveform, border); no overlapping dialogue.
- Claude Meetings kept separate from agent teams / Claude Code; no claim that the four-agent meeting is an official feature.

## FAIL / BLOCKERS
1. **Official Claude Meetings footage NOT used.** youtube.com, x.com, assets.claude.com blocked in this container and reuse permission is unverified. Used instead: genuine text captures of the official claude.com announcement page, labelled "PAGE CAPTURE".
2. **Voices are local Kokoro stand-ins, NOT ElevenLabs Adam.** ElevenLabs audio host blocked. Adam 11.44 s sample generated: https://elevenlabs.io/app/flows/3hii7c6PFWcAAxOFkeVU (needs your approval). Agents need 4 distinct approved voices.
3. **No genuine Claude Code / Platform multi-agent recording** (scene 8 uses verified facts from the Anthropic C-compiler article, not a terminal recording). No fabricated terminal output.
4. Motion profile low: 0 bursts, longest gap 83 s (UI scenes are calm; something changes every 3-5 s but energy is small).
5. Robot lip-sync is envelope-driven and only spot-checked; mobile-check.sh / no-placeholders.sh / final-gate.sh not run (HyperFrames-only).
6. Bottom ~200 px of the frame is empty (reserved for platform UI); legal footnote is small.

## MUST SUPPLY for FINAL
Official Meetings clip you are licensed to use (or allow hosts + confirm reuse), Adam + 4 agent voice MP3s, optional real Claude Code multi-agent recording.
