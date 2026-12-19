# Motion graphics selection guide (what to use for which kind of spoken concept)

Only components that exist in the repo count; verify with `python3 .claude/skills/agentoon-director/scripts/discover-skills.py` and by opening the file. Engines: Remotion (primary), HyperFrames (older episodes), Blender plates (Style 1/3/4 backgrounds), Motion Canvas (headless diagram clips), FFmpeg (finishing). Blender, bpy and Shotcut are NOT installed in a fresh container: say so in the plan.

| Spoken concept | Visual idea | Where the code is |
|---|---|---|
| A number, price, percent, count | animated counter / rolling digits that settle on the exact value | `remotion-fx/src/fx/data.tsx` (`AnimatedCounter`, `RollingDigits`, `SpringNumber`, `CircularProgress`, `Countdown`), `/agentoon-number-motion` |
| Growth, trend, comparison of values | animated bar/line chart, 3D bars | `fx/data.tsx` (`BarChart`, `LineChart`), `lib4/charts` (`Bars3D`, `GrowthLine`) |
| A key phrase or claim | kinetic typography, mask reveal, strike-through of the wrong idea | `fx/kinetic.tsx`, `lib4/typography` (`MaskReveal`, `StrikeThrough`, `TextScan`) |
| A process or steps | progress indicator + step cards that build | `fx/` `ProcessSteps`, `Timeline`, `ProgressBar` |
| Two systems connecting / data flowing | connected workflow diagram, flow lines, node network | `fx/` `DataFlow`, `NodeNetwork`, `McpDiagram`, `FlowLine`; Motion Canvas clip for AI/info flows (`agentoon-video/motion-canvas/`) |
| A real tool or website | animated browser/terminal with cursor, real recording or screenshot | `lib4/ui` (`BrowserWindow`, `TerminalType`, `CursorClick`, `FileTree`), `kit/term.js`, `kit/snippets/laptop-screen.js` |
| Before vs after / wrong vs right | split or wipe comparison, text morph | `lib4/ui` `BeforeAfter`, `fx/` `ComparisonMorph`, `TextMorph`, `ShapeMorph` |
| A place or map | real-geometry map fly, boundary trace, pins | `lib4/geo` (`MapFly`, `BoundaryTrace`, `GeoPin`), `/agentoon-map-motion` |
| An object or building | 3D model / exploded view / orbit | `fx/three.tsx` (`Logo3D`, `FlyThrough`), `lib4/stage` (`OrbitStage`, `ExplodedView`), `/agentoon-architecture` |
| A timeline or schedule | animated timeline | `fx/` `Timeline`, `lib4` `ConstructionTimeline` |
| A person or company | profile card with real photo/logo only | `lib4` `InvestorCard` (real, sourced assets only) |
| Emotion / reaction | robot pose and gesture tied to the word | `fx/RobotRig2.tsx` (`pose2`, `Gest2`, `walkPose`), `/agentoon-robot` |
| Emphasis on a beat | camera push/pulse, rack focus, light/dark flip (sparingly) | `fx/cinematic.tsx`, `lib4/stage`, `/agentoon-camera`, `/agentoon-cinematic-fx` |
| Scene change | one transition family carried by an on-screen object | `fx/cinematic.tsx` (`circleReveal`, `depthPush`, `diagonalWipe`, `whip`), `/agentoon-transitions` |

Selection rule: per scene choose the concept row, not the effect you like. A video uses at most one hero technique and two supporting ones; log them in `variety-ledger.md`.
