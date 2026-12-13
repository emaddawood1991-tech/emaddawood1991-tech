---
name: fmc-medical-vfx
description: Restrained, medically honest visual effects for FMC (مركز الفيصل الطبي) Remotion videos - footage-to-anatomy reveal, tracked pain-region highlight, schematic nerve-pathway animation, cervical nerve roots, joint/muscle highlighting, clinical zoom between full body, region and anatomy close-up, the FMC Power Touch highlight, and the original-logo branded outro. Use when the user types /fmc-medical-vfx or asks for anatomy overlays, nerve routes, pain markers or medical close-up transitions.
argument-hint: <condition/region + effect, e.g. "ulnar nerve route over the forearm, elbow close-up">
---

# /fmc-medical-vfx — FMC medical visual effects

Front door for medical VFX. Realistic (Style A) is the default; premium 3D character style only when the user explicitly asks (`src/lib/fmcVisualStyle.ts`); cartoon is never auto-selected. Deeper rules: `fmc-cinematic-effects`. Project root `FMC-Medical-Video-Studio/`. No video render without the user's go-ahead.

## Request: $ARGUMENTS

## Effects that exist (`src/components/fmc-effects`)
| Effect | Component | Notes |
|---|---|---|
| Footage → anatomy | `FMCAnatomyReveal` (+ `FMCPowerTouch` turquoise highlight) | gradual, no flash; anatomy component supplied per episode |
| Pain region | `FMCPainMap` | controlled orange/red, soft; track coordinates through `clinicalZoomAt` so it follows the camera |
| Nerve route | `FMCNervePathway` + routes in `src/lib/fmcNervePaths.ts` (`sciaticPosterior`, `medianAnterior`, `ulnarMedial`, `brachialPlexusAnterior`) | schematic, `reviewed:false` until a clinician signs off; `anchors`/`smooth` register it to footage |
| Cervical roots | `FMCCervicalRoots` (C5–C8/T1, none singled out) | never name an affected root without a medically supported example |
| Zoom whole body → region → anatomy → back | `FMCClinicalZoom` (`clinicalZoomAt` for math) | eased, no shake |
| Sensory map | `FMCSensoryTerritory` (`/fmc-motion`) | digits only; never imply it confirms a diagnosis |
| Branded close | `FMCBrandedOutro` | original logo `assets/logo/fmc-original-logo.png` only |
Muscle/joint highlight: use `FMCPowerTouch`/`FMCPainMap` on a registered region of the 3D model (`src/components/Medical3D`, `WristStudy`, `SpineStudy`, `LimbStudy` compositions).

## Anatomy assets
3D comes from the procedural R3F models in `src/components/Medical3D` and Blender scripts in `v7/blender/` (`anatomy.py`, `anatomy2.py`, `cervical.py`, `spine_lib.py`). **Blender is not installed in this environment**, so no new Blender export can be produced here; existing exported assets are in `assets/medical`, `assets/neck`. Licensed/verified anatomical meshes are a future dependency; label simplified models as such. A clinician must review anatomy and wording.
Optional: `object-separation` (installed, SAM 2 via Python, heavy download, local only) can mask a hand or person in footage for tracked overlays; it is not set up here (no torch) and is not required.

## Workflow
1. Identify the structure and the claim the narration makes; cite the source in `content/<slug>.json`.
2. Choose the effect(s) above; register coordinates in the episode plan file (see `src/lib/handNumbnessPlan.ts`).
3. One purpose per effect; highlight only the structure under discussion; no distortion, no decorative glow; effects add no audio (`/fmc-soft-sfx` decides sound).
4. Check: `npx tsc --noEmit`, `npx tsx --test tests/fmc-motion.test.ts tests/hand-numbness.test.ts`, stills of `FMCMotionKit view=effects` or the episode composition, and look at real frames.

## Never
Present an overlay as imaging/diagnosis; invent findings; promise outcomes or "instant healing"; before/after treatment results; generate or recreate the logo; use AI-baked Arabic text.
