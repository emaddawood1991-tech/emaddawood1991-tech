# QC REPORT · Class 08 "Master Claude: From One Prompt to a Working Project" · VERDICT: PREVIEW (not FINAL)
File: `out/Agentoon_Style05_Class08_Master_Claude_From_Prompt_To_Product-PREVIEW.mp4` · 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 88.9 s (brief 80-90 s). Cover: `out/Agentoon_Style05_Class08_cover.png`.

## PASS
- validate-render.sh: 0 fail, 0 warn. -15.1 LUFS, true peak -1.4 dBTP, no silence >= 1 s.
- Voice lock: `verify_voices.py` OK (15 lines = Dawoud's own Chatterbox voice + Studio Voice). No robot speech, ElevenLabs or Kokoro.
- Retention map linted clean (17 rows, 10 re-hooks, 0 boring).
- The demo app is real: built by Claude Code from the exact prompt (plan mode, then approved build) and tested in Chromium with Playwright: 15 of 15 checks pass (add, total, filter, delete, refresh persistence, 390 px mobile with 0 px overflow, no console errors). The first test round found a real gap (no total for a filtered list); Claude Code fixed it; both rounds are saved (`resources/test/results_round1.json`, `results_final.json`). One of my own test steps was wrong in round 1 (it asserted the newest row was kept after a reload) and was corrected before the final run.
- Model cards use the Claude Code docs wording (model-config, read 2 Jan 2027); no speed, quality, price or token-saving claims. Plan Mode wording checked against the common-workflows page.
- Legs: standing wide shot in the closing scene shows Dawoud and the robot full body with feet, shadows and the outline. Other scenes are desk shots.
- Frames checked: 20 final-video frames, finale frames, cover, Dawoud face crops while speaking (mouth shapes vary).

## LIMITS / FAIL (why this is not FINAL)
1. The Claude Code terminal and plan screens are RECREATED cards around verbatim text from headless runs, not screen recordings. The dashboard screenshots are real captures of the built app. A real terminal recording is a MUST RECORD item.
2. The brief's model wording (Sonnet "everyday development", Opus "complex reasoning", Haiku "lightweight") was replaced on screen by the docs wording. The narration still says "start with an efficient model for everyday work; reserve more powerful reasoning for tasks that need it" (the brief's line). The docs call Opus "the recommended starting point for most coding", so the line is a general principle, not a docs quote.
3. The "/context" and "/compact" figures are real Class 07 runs on a tiny demo project (labelled). No token savings are claimed.
4. Speaking pace 164 wpm (target 155-170); whole-video average 147 wpm because of the pauses and ending.
5. motion-profile.sh still scores the screen inserts as static (pixel energy is low), although text types, rows highlight, screenshots change and the rail advances every 3-5 s.
6. Closing line: speech recognition hears "AgentTune.A iCloud Masterclass" (recognizer limit; TTS spelling is the owner-confirmed "Agent toon dot A I"). Listen to the last 5 s.
7. Sunset and night sky use the existing daylight/night plates and the skyline layer; no new Blender render. Clouds drift in the skyline layer.
8. The eight-class recap uses one frame from each earlier class preview; all eight are PREVIEWs, so "8/8 COMPLETED" refers to the series being produced, not all FINAL.
9. Tools in the brief that did NOT run: HyperFrames, Motion Canvas, Figma, Vercel, a new Blender scene, Lemo Opuscar, OneTake, ClaudeAnimationBase.
10. The small attribution note under the model cards is about 21 px over a bright window (readable but small).
