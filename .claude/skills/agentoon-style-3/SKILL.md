---
name: agentoon-style-3
description: >-
  Agentoon.ai STYLE 3, CREATOR GROWTH ACADEMY. The original robot teaches social-media growth, content, retention, storytelling and authority with physical colour-coded cubes stacked into towers on the approved Style 1 office desk. Working components: Blender cube sprites + 3D overhead shot, Remotion cube-grip IK for the Robot2 rig, camera presets, captions/badges, SFX mix. Use for any Style 3 episode.
argument-hint: <episode number + framework (cube labels and tower layout)>
allowed-tools: Read Edit Write Grep Glob Bash
---

> **VOICE LOCK (permanent, 2026-12-26).** DAWOUD (the owner also writes "Dawood") = his own existing personal voice, Chatterbox clone + the approved Studio Voice. ROBOT = the Chatterbox robot voice made in this project (the owner calls it "Michelle"; registry key `robot`). ALAN is deprecated for the robot. Never substitute a voice automatically; a change needs the owner's explicit approval and a 10 s sample. Generate only with `agentoon-video/kit/py/agentoon_voice.py <robot|dawoud>` (writes `voice_manifest.json`) and run `python3 agentoon-video/kit/py/verify_voices.py <episode dir>` before EVERY render (or render through `remotion-fx/scripts/render_guarded.sh`). If a check fails, replace only the affected speaker's lines and re-time the animation.

# /agentoon-style-3  ·  CREATOR GROWTH ACADEMY

Style 1 (Blender office + robot + orange Claude) and Style 2 (tech-tutorial universe) are NOT modified. Style 3 reuses the **approved Style 1 office and the original robot only** (never Claude, never a second character or a human presenter). Series line: BUILD YOUR CONTENT. BUILD YOUR AUTHORITY. BUILD YOUR AUDIENCE. ONE BLOCK AT A TIME.

## What is real code (reuse, do not rebuild)
| Piece | Path |
|---|---|
| Office plates (approved office, desk cleared: laptop/cup/books removed, nothing else changed; camera B, wide A, 3/4 overhead T) + cube sprites + slot pixel table | `assets/style3/blender/build_style3_assets.py` (executes the approved `assets/office/blender/build_office_screens_lampfix.py`, lamp already corrected), `make_labels.py` (cube label textures), outputs in `assets/style3/plates/` |
| Cube library: sprites, deterministic carry paths (bin → arc → exact slot), contact shadows, glow | `remotion-fx/src/style3/cubes.tsx` (`cubeState`, `CubeLayer`, `CubeSprite`, `CubeShadow`) |
| Robot object interaction: two-hand grip IK (`applyTasks`, `ik`), pointing tasks, body slide, arm/hand overlay above the desk (`ArmOverlay`), eyes/head follow the cube | same file |
| Episode composition (camera keys, plates, rain, captions, badges, icons, labels) | `remotion-fx/src/ep38/Ep38.tsx` (Episode 01 v1, approved, frozen) · `src/ep38r/Ep38R.tsx` (rev 2: articulated hands + new voice) |
| **Articulated arms/hands (rev 2, mandatory)** | `remotion-fx/src/style3/arms.tsx` (shoulder, two-bone IK elbow, wrist rotation, 3-finger mechanical hand, pinch grip) |
| **Teacher planner (rev 2, mandatory)**: cube sequence, word-anchored gestures, re-timing `RM()` | `remotion-fx/src/style3/teacher.tsx`; data `scripts/make_ep38r_data.py`; audio `scripts/make_ep38r_audio.py` |
| Schedule shared by animation and SFX | `remotion-fx/scripts/make_ep38_data.py` (timeline, lip envelope, cube actions, sprite crop) → `public/data/ep38-timeline.json`; `make_ep38_audio.py` → `episode.json` |
| SFX + ambience (cube pickup, matte contact, stack click, confirmation, office room tone) | `kit/py/style3_audio.py` (wraps `kit/py/build_audio.py`) |

## Colour language (permanent)
YELLOW actions and habits · GREEN positive outcomes · RED mistakes and problems · BLUE analytics and measurement · PURPLE strategy and advanced concepts. Hex in `make_labels.py` (`COL`). Episode 01 uses yellow + green only.

## Scene grammar
1. Hook (0-4 s): the robot is already placing a cube; 0.8-1 s flash of the finished towers (overhead shot); eye contact; no logo intro.
2. One tower per idea. Left to right, each tower taller. Every cube is placed by the robot, with a sound on contact, a level badge ("01 - GET DISCOVERED") and one small icon that explains (never decoration).
3. Framework recap: overhead shot with labels, then front camera with the robot pointing at each tower.
4. CTA: robot looks into the lens; "CREATOR GROWTH ACADEMY / EPISODE NN / FOLLOW @AGENTOON.AI"; wide clean shot of the finished towers.
Captions are white pills at the top (y 232), yellow active word; badges y 392; icons only in the free strips left of the left tower and right of the right tower, never over the robot face, hands or cube labels.

## Camera presets (2D camera on the Blender plates, centre maps to screen (540,1100))
front medium (s 1.2-1.45) · hands close-up (s 1.9, on the active tower) · macro label (s 3.0 on the presented cube) · three-quarter overhead (plate T with slow dolly) · wide (plate A with the finished towers and the seated robot). Keep spatial continuity: tower x positions are fixed by `slots.json`. Bounds rule: centre x must stay inside [540/s, 1080-540/s].

## Physical rules (QC blocks FINAL on any miss)
Cubes are solid: gripped between two hands (never floating), placed exactly on the slot, stacked on the cube below, contact shadow, no cube below the desk edge except in the bin (clipped at y 1445), hands never pass through cubes (hands overlay is drawn on top), tower positions never change between shots.
## Honest limits (rev 2 rig)
Robot2's body is a 2D character (only the upper body is visible when seated). Arms/hands are the articulated overlay rig (arms.tsx): real shoulder/elbow/wrist/finger joints, reach clamped to bone length. It is a 2D equivalent of a Blender IK rig (no Blender robot asset exists); fingers curl in-plane, so a grip is shown as palm plate + finger pads on the cube edge. Single-hand placement is used for the outer towers (the far arm cannot reach); both hands pinch the centre tower.
## Voice (SUPERSEDED: see VOICE LOCK above; the robot narrator is the Chatterbox robot voice, Adam/Alan are deprecated)
(History) ElevenLabs premade Adam (`pNInz6obpgDQGcFmaJgB`): 10 s sample first, approval, then the full narration as ONE generation (word timestamps come with the result), `make_ep38r_data.py --words words.json --audio narration.wav`, `make_ep38r_audio.py`. Requires `elevenlabsusercontent.com` reachable or an uploaded mp3.

## Episode procedure
1. `/agentoon-director` plan (audience, hooks, cube labels, towers). 2. Edit `CUBES` in `make_labels.py` and `SLOTS` in `build_style3_assets.py`, run both with `/tmp/bpyenv/bin/python` (full run ≈ 15 min CPU; `--quick` for a check; `--extra` renders the wide towers plate + overhead/wide label anchors). 3. Narration via `kit/py/agentoon_voice.py robot` (155-170 wpm, 10 s sample first; not Kokoro am_adam). 4. `make_ep*_data.py`, then compose. 5. `make_ep*_audio.py` + `style3_audio.py`. 6. Render, validate (`validate-render.sh`, `motion-profile.sh`), watch, `/agentoon-qc`.
Details: `references/reference-analysis.md`, `references/episode-plan.md`.

## Character outline (permanent, 2026-12-19)
The robot and the style-3 arm/hand overlay (`ArmOverlay`) carry the thin soft-gold outline automatically (`fx/outline.tsx`). Keep it on; light-background scenes use `mode="light"`.

## Voice system (permanent, 2026-12-19)
Robot and Dawoud voices come ONLY from the registry in `agentoon-video/kit/voices/` via `kit/py/agentoon_voice.py <robot|dawoud> lines.json outdir` (local Chatterbox: robot = Michael-reference clone, Dawoud = the owner's own voice). No ElevenLabs generation, no Kokoro for these two characters. The Claude mascot's Kokoro voice is unchanged. See CLAUDE.md "Permanent voice system". Dawoud's approved Studio Voice (version B) is applied automatically by that script (registry `dawoud.post_processing`; raw takes in `outdir/raw/`); the robot is not processed.
