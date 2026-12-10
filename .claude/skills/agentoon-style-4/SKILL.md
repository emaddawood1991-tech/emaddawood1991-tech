---
name: agentoon-style-4
description: Agentoon.ai Style 4 HUMAN & AI - The Investment Series. Use for any Style 4 episode (Emad Dawoud + the original Agentoon robot discussing real estate, markets, investing in a Dubai investment-intelligence studio). Holds the rules, asset registry and episode plan.
---
# /agentoon-style-4 · HUMAN & AI — THE INVESTMENT SERIES
Registered 2026-12-10. Styles 1-3 are not modified. Read `CLAUDE.md` (Style 4 section) first.
## Presenters
- **Emad Dawoud** (human host): digital likeness from the owner's own photos only. Required: facial identity, hairline, brows, brown eyes, beard, skin tone; navy blazer, light-blue open-collar shirt, dark trousers, shoes, no tie. Master asset path: `agentoon-video/assets/style4/emad2/` (v2, MakeHuman CC0 base mesh + strand hair; STATUS: AWAITING OWNER APPROVAL of the likeness; the stylised v1 in `emad/` is rejected and must not be used).
- **Robot:** the approved Agentoon.ai robot. Repo status: the approved robot is the 2D articulated rig (`remotion-fx/src/fx/RobotRig2.tsx` + `style3/arms.tsx`); there is NO Blender robot model. Do not create a replacement.
## Toolchain facts (verified 2026-12-10, this container)
Blender via bpy 5.3.0, CPU Cycles only; no GPU; no photo-to-3D / face-reconstruction / rigging add-ons installed; no offline ASR; map-data hosts (overpass-api.de, geofabrik, humdata, polyhaven) blocked by the proxy, so no real Dubai building footprints. See `agentoon-video/episodes/41-style4-human-ai-penthouse-or-ten-apartments/data/FEASIBILITY.md`.
## Asset registry (status)
| Asset | Path | Status |
|---|---|---|
| Emad digital human v2 (163-bone rig, expression shape keys, strand hair/beard/brows, clothing) | assets/style4/emad2/ (build: assets/style4/blender/mh_base.py, mh_look.py, mh_pose.py, run_approval_set.sh; licences: emad2/LICENSES.md) | BUILT, NOT APPROVED (likeness) |
| Robot | remotion-fx/src/fx/RobotRig2.tsx | EXISTS (2D) |
| Investment studio (Blender) | assets/style4/studio/ | NOT BUILT |
| Dubai 3D map | assets/style4/map/ | NOT BUILT (needs authorised map data) |
| Voices: robot Adam; Emad preview Grant | CLAUDE.md | sample generated |
| Verified financial figures Ep01 | episodes/41-.../data/SOURCES.md | DONE |
## Pipeline
`/agentoon-director` plan -> verify numbers (SOURCES.md) -> character + studio previews approved -> 10 s dialogue sample approved -> script/timeline -> Blender plates -> Remotion compositing (charts, counters, captions) -> audio -> `/agentoon-qc` -> `*-PREVIEW.mp4` until final gate passes. Never publish without approval.
