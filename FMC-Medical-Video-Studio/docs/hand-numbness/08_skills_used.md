# 08 — Skills and tools actually used

| Item | Used? | How |
|---|---|---|
| `fmc-video-producer` | ✅ invoked (Skill tool) | coordinator; rules loaded from `CLAUDE.md` |
| `fmc-motion-graphics` components | ✅ (as code) | FMCAnimatedTitle, FMCChapterTimeline, FMCMedicalInfoCard, FMCMovementArrows, + new FMCSensoryTerritory. The three SKILL.md files were **not re-invoked** as slash skills; their components were used directly |
| `fmc-cinematic-effects` components | ✅ (as code) | FMCClinicalZoom, FMCPainMap, FMCPowerTouch, FMCAnatomyReveal, FMCNervePathway, FMCBrandedOutro, + new FMCCervicalRoots |
| `fmc-sound-design` (code) | ✅ | `audio:mix`, `audio:validate`, `audio:qc`, presets A/B; new spacing override |
| HyperFrames | ❌ not invoked | its guidance had already been absorbed into the V8 components; no CLI was run |
| Lemo Opuscar | ❌ not invoked | `docs/v7/FMC_DIRECTING_SYSTEM.md` used as the directing reference |
| Agentoon source | ❌ inaccessible | nothing inspected or copied |
| Remotion 4 (+ @remotion/three) | ✅ | single render engine |
| FFmpeg | ✅ | mixing, loudness, QC |
| Pexels | ✅ | 19 clips downloaded (free licence), credits stored |
| Gemini TTS (approved provider "google") | ✅ | narration (free tier) |
| Blender | ❌ | not needed |
| Veo / any paid generation | ❌ | not used, no spend |
| Firecrawl web connector | ✅ | to read the three medical sources (the container proxy blocks the AAOS/NHS hosts) |
