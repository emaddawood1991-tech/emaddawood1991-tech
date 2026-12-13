---
name: fmc-cinematic-effects
description: Restrained cinematic and medical visual effects for FMC (مركز الفيصل الطبي) Remotion videos - footage-to-anatomy reveal, tracked pain map, schematic nerve pathways (sciatic, median/carpal tunnel, brachial plexus), the FMC Power Touch movement-to-anatomy link, clinical zoom (body to region to close-up and back) and the branded outro. Use when a scene must show where a movement or symptom lives in the body, or close a video with the original logo. Silent, no flashes, no healing or "magic" imagery; includes Style A realistic (default) and Style B premium 3D (only on explicit request).
argument-hint: <effect + scene, e.g. sciatic nerve pathway over the posterior leg>
---

# FMC Cinematic Effects

Coordinated by `fmc-video-producer`; pairs with `fmc-motion-graphics` (text/arrows) and `fmc-sound-design` (audio). **No video rendering without the user's authorisation**; stills and tests are fine.

## When to use
Linking footage to anatomy, marking pain location, showing a nerve route or compression site, connecting a movement to the structure it loads, zooming from the whole body to a region, and the closing brand card.

## Production instructions
1. Style: `resolveVisualStyle()` in `src/lib/fmcVisualStyle.ts`. **Style A realistic is the default** and is kept whenever the reference has real people. **Style B premium 3D** only when the user explicitly asks; cartoon is never auto-selected. Both use the same components and audio.
2. `FMCAnatomyReveal`: footage → translucent anatomy; ≤ 1.22× push-in, footage dims to ≥ 45 %, soft diagonal wipe, no flash, silent.
3. `FMCPainMap`: hand-key `track=[tSec,x,y]` positions to follow the body part; intensity mild/moderate/marked; opacity capped 0.62; shows "not diagnostic imaging" caption.
4. `FMCNervePathway route=sciaticPosterior|medianAnterior|brachialPlexusAnterior`: fit `box` over the matching body region (posterior leg, anterior arm/wrist). Waypoints come from `src/lib/fmcNervePaths.ts` (schematic, `reviewed:false`). Compression sites are ringed; labels de-collide; `side` mirrors the limb.
5. `FMCPowerTouch`: thin turquoise line from the moving part to the anatomy, halo, soft radial reveal. No particles/sparkle/energy; never implies healing.
6. `FMCClinicalZoom`: keyframed stages `{at,cx,cy,scale,anatomy}` ending at scale 1 (return). Constant perceived zoom speed.
7. `FMCBrandedOutro`: original logo (`assets/logo/fmc-original-logo.png`, object-fit contain, never recoloured or glowing), name «مركز الفيصل الطبي», slogan «Ideal Care – الرعاية المثالية»; no phone/QR/web unless asked.

## Tools / libraries
Remotion, SVG/CSS masks, Blender (`v7/blender`) for anatomy models, FFmpeg only for post checks. No GSAP, no paid APIs.

## Components
`src/components/fmc-effects/`: FMCAnatomyReveal, FMCPainMap, FMCNervePathway, FMCPowerTouch, FMCClinicalZoom, FMCBrandedOutro. Pure math in `src/lib/fmcMotion.ts`, data in `src/lib/fmcNervePaths.ts`.

## Quality requirements
Anatomy is simplified teaching anatomy and labelled so; one educational purpose per effect; the demonstrated movement stays the focus; effects are sophisticated and calm; the logo is undistorted.

## Error prevention
- Nerve routes and Arabic anatomy labels are NOT clinician-approved; never present them as verified.
- Pain map = educational marker, not an X-ray/MRI; no diagnosis claims.
- No SFX for any effect in FMC CALM; effects never trigger sound.
- Do not scale the doctor's body for zoom; use camera presets or the zoom component.

## Validation
`npx tsc --noEmit`; `npx tsx --test tests/fmc-motion.test.ts tests/fmc-components.test.ts`; render stills of `FMCMotionKit` views `effects`/`outro` and inspect: label overlap, logo aspect, safe zones, anatomy alignment. A clinician must review anatomy and routes before a final export.

## Added with Hand Pain & Numbness
`FMCCervicalRoots` (C5–C8/T1 schematic; never label or single out one root), `FMCNervePathway` now accepts `anchors`, `color`, `smooth` (exported `smoothPath`) and a `null` caption; route `ulnarMedial` (epicondyle and Guyon flagged as compression sites; `reviewed:false`). Anchors must be registered to the footage per episode in a plan file. Parallax and a true match cut are not implemented.
