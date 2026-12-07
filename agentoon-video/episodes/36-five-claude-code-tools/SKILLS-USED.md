# EP36 · Skills and engines: what actually ran

Rule: a skill counts only if its effect exists as code, was rendered, and frames were viewed.

## Engines
- **Remotion 4**: all compositing, captions, scenes, counters, diagrams, end card (`remotion-fx/src/ep36/`).
- **Blender 5.3 (bpy, Cycles)**: the five rack modules (red/green renders) in `blender/build_modules.py`.
- **Playwright / Chromium**: real GitHub recordings, real dashboard captures, local test-site recordings.
- **Kokoro-ONNX** (voice am_adam) + `kit/py/build_audio.py` (music bed, SFX, ducking, loudnorm).
- HyperFrames was not used.

## Applied (rendered and inspected)
| Skill / technique | Where it is in the video |
|---|---|
| /agentoon-director | PLAN.md, FX-TIMELINE, variety ledger |
| /agentoon-robot | Robot2 rig: walk-in, gestures (point/both/explain/present/invite), lip-sync, full body with legs |
| Claude mascot (approved) | PNG clips: walk-in, point + celebrate at every module activation, wave on the end card |
| /agentoon-number-motion, /agentoon-data-motion | rolling counters (22,189 → 252, 26 patterns, 53 skills, 7/13 → 13/13), percent bars |
| /agentoon-kinetic-type | word-highlight captions at the top, pop-in titles |
| /agentoon-data-flow, /agentoon-infographics | OmniRoute gateway diagram with packets, 429 re-route to provider B |
| /agentoon-ui | real GitHub pages, real OmniRoute log crop with drawn highlight, real console error |
| /agentoon-transitions | rail-pulse carrier along the module rack + blurred push between scenes |
| /agentoon-3d(-motion) | Blender modules (red → green, flash, pop) |
| /agentoon-audio | −15.2 LUFS, true peak −3.4 dBTP, 41 SFX cues |

## Not used (no effect rendered): do not claim
/neon-outline, /scrapbook-collage, /explainer-panel-reel, /ui-depth-reel, /agentoon-cinematic-fx (no speed ramps or tracked camera), /agentoon-logo-motion (the end wordmark is a simple reveal, no particle/morph logo), /agentoon-camera (motion is parallax/drift and scene pushes, not a virtual camera).
