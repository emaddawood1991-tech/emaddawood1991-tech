# lib4: Agentoon V4 motion components (Remotion, frame-driven, deterministic)
All components read `useCurrentFrame()` (no timers, no randomness) and take a `start` frame. Import from `../lib4`.
| File | Components | Verified in Showcase4 |
|---|---|---|
| `tokens.ts` | `T` palette (Figma tokens), `prog`, easing | all |
| `typography.tsx` | `MaskReveal`, `StrikeThrough`, `TechniqueChip` (Figma 1:2), `TextScan` | yes |
| `ui.tsx` | `BrowserWindow`, `TerminalType`, `CursorClick`, `BeforeAfter`, `FileTree` | yes |
| `charts.tsx` | `Bars3D` (CSS 3D, labels land exactly), `GrowthLine` (d3-shape/d3-scale) | yes |
| `stage.tsx` | `OrbitStage`, `ExplodedView`, `RackFocus`, `LightDarkFlip`, `MatchCutRing` | created; NOT yet rendered in an episode |
| `geo.tsx` | `MapFly`, `BoundaryTrace`, `GeoPin` (real OSM data via `ep48/map3d.tsx`) | yes |
| `finance.tsx` | `InvestorCard` (Figma 1:6), `ConstructionTimeline`, `ArchAnnotation` | yes |
Existing components still used from `src/fx/`: `RollingDigits`/`AnimatedCounter` (data.tsx), kinetic.tsx, infographics.tsx, cinematic.tsx (transitions, camera), three.tsx, RobotRig2, DubaiSkyline, RainWindow.
Showcase: `src/showcase4/Showcase4.tsx` (composition id `Showcase4`). Check stills: `node scripts/stills.cjs Showcase4 <dir> <frames>`.
