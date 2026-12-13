# 04 — Motion graphics & VFX report

All animation is frame-driven (`useCurrentFrame`); no wall clock, CSS transitions or GSAP; Arabic is animated per word only.

| Technique requested | Implemented as | Notes / limits |
|---|---|---|
| Kinetic Arabic titles, keyword emphasis | FMCAnimatedTitle (rise + keyword underline) | one title per scene, ≤ 3 words emphasised |
| Anatomical labels, thin lines | ClinLabel + projected 3D anchors (`projectToScreen`) | labels follow the moving camera |
| Info cards | FMCMedicalInfoCard (3-stage assessment), FMCSensoryTerritory | |
| Chapter timeline | FMCChapterTimeline from the real timeline (`chaptersFromTimeline`) | neck scene grouped with the ulnar chapter; no red bar |
| Animated nerve mapping | FMCNervePathway with route `ulnarMedial`, screen anchors, smoothing | schematic; hand-keyed to the footage |
| Sensory distribution comparison | FMCSensoryTerritory (median / ulnar / compare) | digits only; tests assert no little finger in median |
| Anatomy reveal | FMCAnatomyReveal (wipe + dim + soft blur, skin → translucent) | no flash |
| Medical close-up | camera keys on the 3D model (62 → 44 → 72 units) | |
| Tracked pain highlight | FMCPainMap fed by a track passed through the zoom transform | hand-keyed, verified on stills |
| Nerve pathway | see above | |
| Medical match cut | **a cross-dissolve** from the upright 3D hand to the upright forearm clip | not a true graphic-match cut |
| Controlled parallax | **not implemented as a separate layer**; footage + overlays share one slow push-in so overlays stay registered | honest gap |
| FMC Power Touch | FMCPowerTouch: thin turquoise line + halo from the wrist to the anatomy | no sparkle, no healing implication |
| Branded closing | FMCBrandedOutro with the original logo file (object-fit contain) | |

New reusable pieces this episode: `FMCSensoryTerritory`, `FMCCervicalRoots`, route `ulnarMedial`, hand movement kinds `fingerFlexion`, `fingerExtension`, `wristNeutralHold`, `FMCNervePathway` options `anchors/color/smooth/caption:null`, cue-spacing override in the audio validator. All unit-tested (see QC report).
