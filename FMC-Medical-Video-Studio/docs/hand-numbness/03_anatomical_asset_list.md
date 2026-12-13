# 03 — Anatomical assets

| Asset | Where | Status |
|---|---|---|
| `WristHandModel` (carpal bones, flexor tendons, transverse carpal ligament, median nerve, sensory zones, compression, splint) | `src/components/Medical3D/WristHand.tsx` (procedural three.js; existing FMC model, used by the carpal-tunnel episode) | Simplified teaching model; palmar cutaneous branch deliberately not shaded; **clinician review pending** |
| `AxialSection` (carpal-tunnel cross-section: 4 carpal bones, 9 flexor tendons, ligament roof, median nerve, pressure arrows) | same file | Simplified; labelled "رسم توضيحي مبسّط" on screen |
| Median territory (digits only) | `src/lib/fmcSensory.ts` + `FMCSensoryTerritory` | Follows AAOS: thumb, index, middle, thumb-side half of ring |
| Ulnar territory (digits only) | same | Follows AAOS: little finger + other half of ring |
| Ulnar route `ulnarMedial` (medial cord → axilla → medial arm → behind medial epicondyle [cubital tunnel] → ulnar forearm → Guyon's canal → hypothenar → ring/little) | `src/lib/fmcNervePaths.ts` | Schematic, `reviewed:false`; ordered waypoints; tests |
| Cervical roots schematic (C1–T1; C5–C8/T1 plexus roots) | `src/lib/fmcCervical.ts` + `FMCCervicalRoots` | Original SVG geometry, `reviewed:false`; no root singled out |
| Blender | **not used** — all anatomy is procedural/SVG; no external mesh or licence involved | — |
| Footage | `assets/footage/hand-numbness/raw/*.mp4`, credits in `credits.json` | Pexels licence; hand-keyed registration in `src/lib/handNumbnessPlan.ts` |
