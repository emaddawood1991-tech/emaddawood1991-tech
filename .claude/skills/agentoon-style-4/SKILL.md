---
name: agentoon-style-4
description: Agentoon.ai Style 4 HUMAN & AI - The Investment Series. Use for any Style 4 episode (Dawoud + the original Agentoon robot discussing real estate, markets, investing in a Dubai investment-intelligence studio). Holds the rules, asset registry and episode plan.
---

> **VOICE LOCK (permanent, 2026-12-26).** DAWOUD (the owner also writes "Dawood") = his own existing personal voice, Chatterbox clone + the approved Studio Voice. ROBOT = the Chatterbox robot voice made in this project (the owner calls it "Michelle"; registry key `robot`). ALAN is deprecated for the robot. Never substitute a voice automatically; a change needs the owner's explicit approval and a 10 s sample. Generate only with `agentoon-video/kit/py/agentoon_voice.py <robot|dawoud>` (writes `voice_manifest.json`) and run `python3 agentoon-video/kit/py/verify_voices.py <episode dir>` before EVERY render (or render through `remotion-fx/scripts/render_guarded.sh`). If a check fails, replace only the affected speaker's lines and re-time the animation.
# /agentoon-style-4 · HUMAN & AI — THE INVESTMENT SERIES
Registered 2026-12-10. Styles 1-3 are not modified. Read `CLAUDE.md` (Style 4 section) first.
## Presenters
- **Dawoud** (human host): digital likeness from the owner's own photos only. Required: facial identity, hairline, brows, brown eyes, beard, skin tone; navy blazer, light-blue open-collar shirt, dark trousers, shoes, no tie. Master asset path: `agentoon-video/assets/style4/emad2/` (v2, MakeHuman CC0 base mesh + strand hair; STATUS: AWAITING OWNER APPROVAL of the likeness; the stylised v1 in `emad/` is rejected and must not be used).
- **Robot:** the approved Agentoon.ai robot. Repo status: the approved robot is the 2D articulated rig (`remotion-fx/src/fx/RobotRig2.tsx` + `style3/arms.tsx`); there is NO Blender robot model. Do not create a replacement.
## Toolchain facts (verified 2026-12-10, this container)
Blender via bpy 5.3.0, CPU Cycles only; no GPU; no photo-to-3D / face-reconstruction / rigging add-ons installed; no offline ASR; map-data hosts (overpass-api.de, geofabrik, humdata, polyhaven) blocked by the proxy, so no real Dubai building footprints. See `agentoon-video/episodes/41-style4-human-ai-penthouse-or-ten-apartments/data/FEASIBILITY.md`.
## Asset registry (status)
| Asset | Path | Status |
|---|---|---|
| Dawoud digital human v2 (163-bone rig, expression shape keys, strand hair/beard/brows, clothing) | assets/style4/emad2/ (build: assets/style4/blender/mh_base.py, mh_look.py, mh_pose.py, run_approval_set.sh; licences: emad2/LICENSES.md) | BUILT, NOT APPROVED (likeness) |
| Robot | remotion-fx/src/fx/RobotRig2.tsx | EXISTS (2D) |
| Investment studio (Blender) | assets/style4/studio/ | NOT BUILT |
| Dubai 3D map | assets/style4/map/ | NOT BUILT (needs authorised map data) |
| Voices: robot Adam; Dawoud preview Grant | CLAUDE.md | sample generated |
| Verified financial figures Ep01 | episodes/41-.../data/SOURCES.md | DONE |
## Pipeline
`/agentoon-director` plan -> verify numbers (SOURCES.md) -> character + studio previews approved -> 10 s dialogue sample approved -> script/timeline -> Blender plates -> Remotion compositing (charts, counters, captions) -> audio -> `/agentoon-qc` -> `*-PREVIEW.mp4` until final gate passes. Never publish without approval.


## 2026-12-11 update: naming and direction (permanent)
- Human presenter = **Dawoud**; series **"Dawoud & Agentoon"**; the robot always calls him Dawoud. No "Emad" anywhere in dialogue, labels or assets.
- Character = premium 2D vector SVG rig (`remotion-fx/src/style4/dawoud/`), studio = `src/style4/studio/Studio.tsx`. The Blender 3D human is rejected. Approval status: round-2 character, studio and 10 s test APPROVED by the owner on 2026-12-11. Ep01 preview built with Ep41C (`remotion-fx/src/ep41/Ep41C.tsx`); voices are Kokoro stand-ins until the ElevenLabs MP3s are uploaded.
- Voice: robot = ElevenLabs Adam; Dawoud = approved natural male voice; Kokoro = labelled stand-in; deliver per-speaker dialogue pack when ElevenLabs audio cannot be downloaded.

## Reusable V2 improvements (Ep02 V2, 2026-12-11)
- `src/style4/studio/StudioV2.tsx`: luxury studio (walnut, gold, black marble, geographic display). `src/ep42/Ep42V2.tsx`: per-line camera shots (`SHOTS`/`SHOT_OF`), exact-landing `Count`, `PhotoMap` plate, `MonthTiles`, detailed `Tower`. Palette #101820 / #171A20 / #C6A66B / #EAE5DA / #36B879 / #D74343. Real OSM data still needs an allowed map host or uploaded export.

## Character outline (permanent, 2026-12-19)
Dawoud and the robot both carry the thin soft-gold outline (`Dawoud outline/px` props, `Robot2 outline`). On light studio scenes wrap in `<CharacterOutline mode="light">`. Verify with the `OutlineTest` still. Appearance, voices and animations are unchanged.

## Voice system (permanent, 2026-12-19)
Robot and Dawoud voices come ONLY from the registry in `agentoon-video/kit/voices/` via `kit/py/agentoon_voice.py <robot|dawoud> lines.json outdir` (local Chatterbox: robot = Michael-reference clone, Dawoud = the owner's own voice). No ElevenLabs generation, no Kokoro for these two characters. The Claude mascot's Kokoro voice is unchanged. See CLAUDE.md "Permanent voice system". Dawoud's approved Studio Voice (version B) is applied automatically by that script (registry `dawoud.post_processing`; raw takes in `outdir/raw/`); the robot is not processed.
