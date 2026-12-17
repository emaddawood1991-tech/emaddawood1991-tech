---
name: agentoon-architecture
description: >-
  Agentoon.ai architecture visuals with honesty rules: official-photo 2.5D plates with annotations and dimension lines, exploded layer views, construction
  timelines, and (when assets exist) Blender material tests. Use for building, landmark and development videos. It refuses to present primitive blocks as real
  buildings and states what is photographic, reconstructed or illustrative. Type /agentoon-architecture.
argument-hint: <building or development and the references available>
---

# /agentoon-architecture

## What actually works here (verified)
| Need | Component / asset | Status |
|---|---|---|
| Dimension line / measurement | `ArchAnnotation` (`lib4/finance.tsx`) | rendered in Showcase4 (timeline bracket) |
| Construction phases on a year axis | `ConstructionTimeline` (`lib4/finance.tsx`) | rendered in Showcase4 |
| Exploded layers (floors, systems) | `ExplodedView` (`lib4/stage.tsx`) | created; not yet used in an episode |
| Orbit around a stage | `OrbitStage` (`lib4/stage.tsx`) | created; not yet used in an episode |
| Photo plates with slow camera | `Img` + `CameraRig`/`depthPush` (`fx/cinematic.tsx`) | used in Ep49 |
| Blender material/facade test | `agentoon-video/assets/abu-dhabi/blender/glass_tower_test.py` | renders a Cycles glass-facade test; NOT photoreal architecture |

## Rules (from CLAUDE.md, Style 4 quality standard)
- Never represent a recognisable real building with generic blocks. Use official photographs as plates, licensed models, or a Blender reconstruction compared beside reference photos; otherwise say it is unavailable.
- Label every visual: PHOTO (source), RECONSTRUCTION, ILLUSTRATIVE, PROPOSED. Announced value ≠ spent; assets under management ≠ invested.
- Blender (`pip install bpy`, CPU Cycles, AgX) must be re-created per container; `/tmp` is not persistent. No GPU: keep samples low and frames few.
- Report blockers (no licensed models, blocked data hosts) before rendering a hero shot.

## Verify before you claim it
- Put reference photographs beside any reconstruction and compare outline, proportions and materials.
- Check each label (PHOTO, RECONSTRUCTION, ILLUSTRATIVE, PROPOSED) matches what is on screen.
- Check every number against `data/SOURCES.md` with its date and source.
- If Blender or licensed models are unavailable, say so before rendering and stop.
