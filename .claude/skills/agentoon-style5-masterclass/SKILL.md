---
name: agentoon-style5-masterclass
description: Agentoon.ai Style 5, The Dawoud Masterclass. Use for any Style 5 episode (Dawoud teaching in the approved Style 1 office with rain and the Downtown Dubai window; first series CLAUDE MASTERCLASS, eight classes). Loads the office, character, voice, camera, lighting, rain, graphics, sound and verification rules automatically.
argument-hint: "<class number or topic>"
---

> **VOICE LOCK (permanent, 2026-12-26).** DAWOUD (the owner also writes "Dawood") = his own existing personal voice, Chatterbox clone + the approved Studio Voice. ROBOT = the Chatterbox robot voice made in this project (the owner calls it "Michelle"; registry key `robot`). ALAN is deprecated for the robot. Never substitute a voice automatically; a change needs the owner's explicit approval and a 10 s sample. Generate only with `agentoon-video/kit/py/agentoon_voice.py <robot|dawoud>` (writes `voice_manifest.json`) and run `python3 agentoon-video/kit/py/verify_voices.py <episode dir>` before EVERY render (or render through `remotion-fx/scripts/render_guarded.sh`). If a check fails, replace only the affected speaker's lines and re-time the animation.
# /agentoon-style5-masterclass · THE DAWOUD MASTERCLASS
Registered 2026-12-21. Styles 1-4 are untouched; Style 5 is an additional option. Read repo `CLAUDE.md` (Style 5 section) first, then `/agentoon-retention-storytelling` and `/agentoon-director`. Works with `agentoon-video-producer`.

**Format:** Dawoud is the instructor and speaks to the audience. 1080x1920, 30 fps, 90-110 s per class (propose an extended cut before rendering if a class cannot be taught properly in that time). The Agentoon robot is OPTIONAL (short cameo, e.g. a beginner's mistake); Dawoud stays the main teacher.

## Load order for every Style 5 episode
1. `references/office-assets.md` - the approved Style 1 office plates, window layers (rain + Dubai skyline), screen surfaces. Never rebuild the office.
2. `references/character-voice.md` - Dawoud rig, outline, Studio Voice, pronunciation, robot rules.
3. `presets/style5.json` + `references/camera-presets.md`, `lighting-rain.md` - the seven cameras, light and rain settings.
4. `references/storytelling.md` - HOOK > PROBLEM > EMOTIONAL CONNECTION > DISCOVERY > PRACTICAL PROOF > CONFIDENCE > PAYOFF > NEXT CLASS, plus the retention map.
5. `references/source-verification.md` - transcript/source table, official-docs check, what to omit.
6. `references/motion-graphics.md`, `sound-design.md` - Style 5 components and audio plan.
7. `references/class-template.md` (storyboard) and `references/qa-checklist.md` (gate).

## Hard rules (extend, never replace, the repo rules)
- **Reuse the real office.** Plates `remotion-fx/public/ep34/plates_fix/` (A wide, B medium, C door, M monitor, L laptop; lamp-fixed), quads `public/data/ep31-quads.json`. Window = `DubaiSkyline` + `RainWindow unmasked` clipped to the glass masks; rain never enters the interior.
- **Dawoud:** permanent 2D rig (`src/style4/dawoud/`), thin gold outline on, legs visible in the standing wide shot (plate C) every class, never "Emad" in any label, subtitle or script.
- **Voice:** Dawoud = owner's Chatterbox clone + approved Studio Voice via `kit/py/agentoon_voice.py dawoud`; brand pronunciation lexicon applies automatically ("Agent toon dot A I"); ASR-check the closing line; never Michelle, Michael, Grant, Adam or ElevenLabs for Dawoud. Robot (if used): the registry robot voice (local Chatterbox). NOTE: the original brief named "Alan from ElevenLabs" for the robot; the permanent voice system (2026-12-19) supersedes it. Ask the owner if he wants Alan back.
- **Honest teaching:** every number and product claim traces to an official page read that week (date it on screen). Reference-video claims without a source are omitted or marked. Illustrative visuals carry a visible label (RECREATED, ILLUSTRATION). Never present a recreation as a recording. No guaranteed savings.
- **A class is FINAL only** when real software demonstrations exist for every demo beat (owner recordings, keys and account details hidden). Otherwise `*-PREVIEW.mp4` with a MUST RECORD list.
- Credit the source video on screen; write original scripts, examples and visuals.
- Never render Classes 2-8 before the owner approves Class 1.

## Pipeline (what Class 01 used)
`data/SOURCE-ANALYSIS.md` > `data/CURRICULUM.md` > `dialogue.json` > `kit/py/agentoon_voice.py dawoud` > `scripts/make_ep54_dialog.py` (sequence) > `make_ep54_data.py` (ASR word times, lip envelope, SFX plan) > `make_ep54_audio.py` (voice + music + rain + room tone, -15 LUFS) > `src/ep54/Ep54.tsx` (+ `graphics54.tsx`) > render > `/agentoon-qc` > `data/QC-REPORT.md`. Copy and rename for the next class.
