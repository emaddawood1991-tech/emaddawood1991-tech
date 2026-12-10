# QC REPORT — Ep40 "Stop asking Claude to humanize your writing" — VERDICT: PREVIEW (not FINAL)
Engines run: Remotion (all scenes), Kokoro TTS (local), ffmpeg. NOT used: Blender, HyperFrames, OneTake, Lemo Opuscar. Claude mascot = approved sprite clips (Agentoon.ai animated interpretation, not an official Anthropic production).
## PASS
- 1080x1920, H.264, yuv420p, 30 fps, 70.7 s (brief 65-80 s). -15.1 LUFS, true peak -1.6 dBTP, no silence >= 1 s.
- Real work done and verified: Wikipedia page fetched live (Signs of AI writing); Claude Code skills docs fetched live; `.claude/skills/human-writing/SKILL.md` created and `/human-writing` ran on the sample sentence (data/REAL-TEST.md). Before/after text on screen is that verbatim output; meaning kept, nothing invented.
- Honest content: "signals, not an AI detector" stated in narration and on screen; no detector-bypass or reach claims; note that a Claude Code skill is not automatically in every Claude product.
- Robot full body with legs, articulated hands, pointing/magnifier/walk; mascot with four short legs, no redesign. Captions in top band; contact sheet checked, three overlaps fixed and re-rendered.
## FAIL / BLOCKERS
1. Voice is local Kokoro am_michael (151 wpm whole video, 159 speaking), NOT ElevenLabs Adam. Adam 9.76 s sample generated (flow dWlM7P7OMtb6zVearJJd) but its audio host is blocked here and the sample is not yet approved.
2. No genuine screen recordings: the Wikipedia browser, Claude chat, Claude Code terminal and LinkedIn card are recreated frames (labelled), with verbatim text from real sources. The prompt shown in Claude/Claude Code was not actually run in those UIs; only /human-writing was run (via the Skill tool, not a terminal recording). Real Wikipedia analysis by Claude in the UI was not recorded.
3. motion-profile: 0 motion bursts, longest gap 68 s by the pixel metric (dark UI, slow drifts); meaningful on-screen changes happen about every 3-5 s (typing, rows, highlights) but need more burst-level motion.
4. No Blender source (no robot asset in repo); "Remotion and Blender source projects": Remotion only. Lip-sync only spot-checked on the contact sheet. mobile-check / no-placeholders / final-gate not run.
## MUST RECORD / SUPPLY
Screen recordings of en.wikipedia.org page, Claude (web) running the prompt, Claude Code creating and running /human-writing; the Adam mp3 (or approval + host access).
