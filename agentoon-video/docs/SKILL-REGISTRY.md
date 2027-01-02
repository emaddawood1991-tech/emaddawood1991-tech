# Agentoon.ai real skill registry (updated 2026-11-15)

## Installed from GitHub (project level, `.claude/skills/`, reviewed before install)
| Skill dir | Source | Licence | Notes |
|---|---|---|---|
| `video-effects` | github.com/JesseEisenbart/video-effects-skill @2b173e3 | MIT | 21-effect Remotion project for talking-head footage. Needs `npm install` inside its folder (git-ignored). Person matting is macOS-only (Apple Vision): supply masks/alpha elsewhere. NOT rendered here yet. |
| `motion-graphics`, `cinematic-camera`, `terminal-inserts`, `article-highlights` | github.com/Liamrjohnston/remotion-motion-graphics-skill @b860c79 | MIT | Copied the 4 skill folders only (its `install.sh` pipes curl/npx scaffolding and refuses to run inside a git repo; not executed). Their mandatory intake questions are pre-answered by Agentoon defaults; three forbid neon. NOT rendered here yet. |

## Reviewed and NOT installed
| Repo | Decision |
|---|---|
| JulianVolodia/claudestory_claude-remotion-skill (MIT) | SKIP: same purpose as Liam's `motion-graphics`; its description says to trigger "EVERY time" a video is requested, which would override `/agentoon-director`. |
| yours2grab/video-editor | SKIP: no LICENSE file (cannot copy); it is a project, not a skill; setup downloads whisper.cpp. Ideas only (transcribe, trim, behind-speaker graphics). |
| Safiullah-Rahu/claude-video-skills (MIT, 61 skills, 456 MB) | SKIP for now: HyperFrames-pinned (0.8.210) explainer formats that all need `explainer-engine` (npm + Kokoro + fonts); would flood skill triggers. Candidates later: `explainer-collage-brand`, `explainer-saas-ui`. |
| remotion-dev/skills | REUSE existing `remotion:*` plugin skills (same set); no LICENSE file in the repo root, so not copied. |

## Created (Agentoon, working Remotion code)
| Slash skill | SKILL.md | Component |
|---|---|---|
| `/scrapbook-collage` | `.claude/skills/scrapbook-collage/` | `agentoon-video/remotion-fx/src/fx/ScrapbookCollage.tsx` |
| `/explainer-panel-reel` | `.claude/skills/explainer-panel-reel/` | `.../ExplainerPanel.tsx` |
| `/neon-outline` | `.claude/skills/neon-outline/` | `.../NeonOutline.tsx` (+ `scripts/render-robot-layers.cjs`) |
| `/agentoon-director` (extended, section 7) | `.claude/skills/agentoon-director/` | `scripts/discover-skills.py`, `check-fx-usage.py`, `render-fx.sh`, `reference/fx-styles.md` |

## Dependencies
Node 22, npm packages in `agentoon-video/remotion-fx/package.json` (remotion 4.0.505, react 19.2.3; Remotion is free for individuals/small teams, check its licence for company use), headless Chromium at `/opt/pw-browsers/chromium_headless_shell-1194` (auto-detected in `remotion.config.ts`, override with `REMOTION_BROWSER`), ffmpeg, Python 3 with numpy/Pillow/scipy (verifier), Playwright (robot layer + screenshot captures).

## Working slash commands
`/scrapbook-collage`, `/explainer-panel-reel`, `/neon-outline`, `/agentoon-director <brief>`, plus the installed `/video-effects`, `/motion-graphics`, `/cinematic-camera`, `/terminal-inserts`, `/article-highlights`, and the existing `/agentoon-*` specialists (most are guidance-only: `discover-skills.py` shows which are `doc-only`).

## Test results (5 s, 1080x1920, 30 fps, 150 frames each; `agentoon-video/remotion-fx/proof/`)
`python3 scripts/verify-fx.py` → ALL PASS (13 checks): A lime highlight, paper grain, white paper/sticker borders, staggered entrances, camera depth motion; B amber callouts/connector, lime caption/step, camera glide, step advance, cursor/click motion; C neon pixels hug the robot silhouette (ring share 0.068 vs 0.00001 far away), outline animates, subject on top. Frames were also viewed (proof/*-frames.png).

## Limitations
- The "existing 3D robot" is the 2D SVG rig (`kit/robot.js`); no Blender/3D robot asset exists in the repo or the machine (Blender not installed). `/neon-outline` uses the robot's rendered alpha layer; a 3D alpha pass can replace it unchanged.
- The reference video `1000290009.mp4` was not found in the uploads; the three style names were implemented from their descriptions in your brief (original source unverified).
- Test A/B screenshots are third-party site captures used only for the proofs.
- video-effects and Liam's skills are installed but not yet exercised on a real episode.


# EXPANSION 2026-11-15: full motion-graphics system
## Upstream libraries reviewed (licences read from each repo's LICENSE; none is a ready-made Claude skill, so they are wrapped by our components)
| Library | Licence | Used? |
|---|---|---|
| remotion-dev/remotion @cc7879e | Remotion License (free for individuals and small companies; company licence otherwise; Remotion 5 changes it) | YES: engine, `@remotion/transitions`, `motion-blur`, `paths`, `three`, `lottie` installed |
| remotion-dev/skills | no LICENSE file in the repo | reused via the existing `remotion:*` plugin skills (not copied) |
| pmndrs/react-three-fiber @d74622e, pmndrs/drei @bf6f4ad, pmndrs/three-stdlib @e0e835a | MIT | R3F + three used by `three.tsx`; drei and three-stdlib installed (drei pinned 10.0.7), not needed by current components (no HDR/env maps: software GL) |
| mrdoob/three.js @6281ce3 | MIT | YES: SVGLoader, ExtrudeGeometry, FontLoader/TextGeometry, bundled helvetiker typeface |
| greensock/GSAP @5e6c35f | GreenSock standard "no charge" licence (all plugins free incl. commercial) | installed; used by the HyperFrames episodes (kit). Not used in the Remotion components (Remotion's `spring`/`interpolate` are frame-deterministic) |
| motiondivision/motion @f95ab94 | MIT | REVIEWED, NOT integrated: real-time animation engine; Remotion springs cover the need |
| airbnb/lottie-web @bede03d | MIT | `@remotion/lottie` + lottie-web installed for Lottie assets; no Lottie file is used yet (no demo claimed) |
| Blender (bpy 5.3.0 from PyPI) | GPL | YES: `blender/render_logo_turntable.py` rendered a real Cycles turntable (public/blender/cal, 36 frames) used in showcase S04 |

## New slash skills (all with working components + rendered demos)
`/agentoon-data-motion`, `/agentoon-3d-motion`, `/agentoon-kinetic-type`, `/agentoon-infographics`, `/agentoon-logo-motion`, `/agentoon-cinematic-fx` (+ the earlier `/scrapbook-collage`, `/explainer-panel-reel`, `/neon-outline`). Components and props: `agentoon-video/remotion-fx/README.md`. Selection data: `.claude/skills/agentoon-director/reference/fx-registry.json` (read by `select-skills.py`).

## Verification (see agentoon-video/remotion-fx/proof/)
- `npm test`: 6/6 pure-math tests (counter 0 to 1,000 frame by frame, 0 to 95 percent, number formatting, odometer positions, speed ramp, seeded RNG).
- `python3 scripts/verify-showcase.py`: pixel/motion checks per scene and per transition on the rendered showcase (result in `proof/verify-showcase.json`).
- Frames viewed by hand during development; bugs found and fixed: 3D panels blank (delayRender inside the R3F tree does not block capture), 3D logo back-face frames, stroke-only SVG parts, missing asset 404, screenshot text warped by the paper filter.

## Limitations
Blender's SVG import ignores stroke-only shapes and complex SVGs (AppFlowy) import badly: use filled-shape logos; `drei`/`motion`/`lottie` are installed or reviewed but not yet exercised; the showcase uses demo data and illustrative values (labelled); no Lottie demo; software GL makes 3D scenes slow (about 3-6 s per frame).

## Final test results (2026-11-16)
`python3 scripts/verify-showcase.py` on the rendered `proof/showcase/agentoon-motion-showcase.mp4` (1080x1920, 30 fps, 39.3 s, 13 scenes, 12 transitions): ALL PASS (14 scene checks + 12 transition checks). The first run FAILED 4 checks and exposed a real bug (scenes after the diagonal wipe rendered black because the clip-path polygon degenerated at progress 1); fixed in `cinematic.tsx`, re-rendered, re-verified. `npm test`: 6/6. Per-category clips: `proof/clips/`. Frames: `proof/showcase/contact-13-scenes.png`, `transitions-mid.png`.

## Audience growth, storytelling & retention system (permanent, added 2026-12-07; Style 1 and Style 2)
Extends every production rule and skill above; replaces nothing. Full text: `.claude/skills/agentoon-video-producer/references/audience-growth-system.md` and the matching section in the root `CLAUDE.md`.
ATTRACT → EDUCATE → CONNECT → BUILD TRUST → GROW. Applied automatically by `/agentoon-director` (PLAN.md must hold: audience, problem, why they stop scrolling, what they learn, why they follow, three candidate hooks with the pick), `/agentoon-video-producer` (story = real problem → experiment → discovery → solution → verified result, wins AND limits) and `/agentoon-qc` (hook paid off, a meaningful change every 3-5 s, limitations stated, no invented experiences or analytics, closing claims such as "we test these tools" only when every tool was actually tested).

## Style 3 · Creator Growth Academy (added 2026-12-07)
`/agentoon-style-3` (`.claude/skills/agentoon-style-3/`). Real code: `assets/style3/blender/{make_labels,build_style3_assets}.py` (Blender 5.3 Cycles: approved office with desk cleared, 9 label-textured cubes, camera-B slots, 3/4 overhead shot), `remotion-fx/src/style3/cubes.tsx` (cube paths, shadows, two-hand grip IK for Robot2), `remotion-fx/src/ep38/Ep38.tsx` (Episode 01), `kit/py/style3_audio.py` (cube SFX + room/rain bed). Registered limits: 2D rig (no fingers/wrists), seated upper body only, only one of the five named reference videos was supplied.

## Style 3 rev 2 (2026-12-07): articulated hands + Adam voice (in progress, preview)
- `remotion-fx/src/style3/arms.tsx` (articulated arm/hand rig), `src/style3/teacher.tsx` (cube sequence, word-anchored gestures, `RM()` re-timing), `src/ep38r/Ep38R.tsx` (composition `Ep38R`), `scripts/make_ep38r_data.py`, `scripts/make_ep38r_audio.py`. Approved v1 (`Ep38`, `episodes/38-style3-views-to-buyers`) untouched. Voice: ElevenLabs Adam `pNInz6obpgDQGcFmaJgB` (sample pending approval).

## Style 4 · HUMAN & AI — Investment Series (registered 2026-12-10)
Skill `.claude/skills/agentoon-style-4/`; CLAUDE.md section "STYLE 4"; assets `agentoon-video/assets/style4/`; Episode 01 = `episodes/41-style4-human-ai-penthouse-or-ten-apartments/`. Status: research done, voice sample generated, character/studio/map pending owner decision (see FEASIBILITY.md).

## Style 4 · Dawoud & Agentoon (registered 2026-12-10, renamed 2026-12-11)
- Naming rule: human = **Dawoud**, co-host = Agentoon Robot, the robot calls him Dawoud (never "Emad"). Series "Dawoud & Agentoon".
- Code (Remotion/SVG, all rendered and inspected): `remotion-fx/src/style4/dawoud/{DawoudRig.tsx,dawoudPose.ts,visemes.ts,DawoudSheets.tsx,DawoudStudioTest.tsx}`, studio `remotion-fx/src/style4/studio/Studio.tsx`, episode `remotion-fx/src/ep41/`.
- Compositions: `DawoudSheet1..3`, `DawoudHeads`, `StudioPreview`, `DawoudStudioTest` (10 s), `Ep41B` (full episode, needs re-point to the Dawoud rig/voices after approval).
- Slash skills available (doc/skill files exist): /agentoon-director, -motion, -data-motion, -3d-motion, -camera, -kinetic-type, -infographics, -cinematic-fx, -audio, -qc, -style-4. Effects actually used in Ep01 code: three.js 3D scenes, SpringNumber counters, camera orbits/flyovers, kinetic captions. -cinematic-fx / -infographics components are not yet used in the Ep01 scenes.
- Voices: robot = ElevenLabs Adam `pNInz6obpgDQGcFmaJgB`; Dawoud = approved natural male voice (preview Grant `uul2KsESjcZ9vnXYlxbZ`); Kokoro = stand-in only.


# V4 UPGRADE 2026-12-17 (production-system upgrade; no episode was regenerated)
## 1. Already installed before V4
Agentoon skills (12): director, motion, camera, typography, robot, ui, 3d, morph, diagrams, audio, transitions, qc; plus data-motion, 3d-motion, 3d-showcase, number-motion, kinetic-type, infographics, logo-motion, cinematic-fx, data-flow, cinematic-cuts, carousel, style-3, style-4, video-producer; effect skills scrapbook-collage, explainer-panel-reel, neon-outline, ui-depth-reel, news-broadcast, video-effects, motion-graphics, cinematic-camera, terminal-inserts, article-highlights, human-writing. Plugins: `remotion:*` (official Remotion skills), `figma:*` (Figma plugin skills), Vercel, HyperFrames kit.
## 2. New in V4
| Item | Source | Licence | Notes |
|---|---|---|---|
| `/map-animation`, `/animation-principles` | github.com/iart-ai/map-animation-skills @b612231, iart-ai/motion-skills @eaa7341 | MIT (LICENSE-iart-ai kept in each folder) | scripts reviewed: only ffmpeg/ffprobe helpers, no network. Google Earth Studio path of map-animation is NOT used |
| `/agentoon-figma`, `/agentoon-map-motion`, `/agentoon-architecture`, `/agentoon-ui-motion`, `/agentoon-character-motion` | created here | project | each points at working code; validated by `validate-skills.py` (17/17) |
| `src/lib4/` motion library | created here | project | see its README |
| d3-shape 3.2, d3-scale 4.0 | npm | ISC | used by `GrowthLine` |
| Motion Canvas 3.17.2 | npm `@motion-canvas/*` | MIT | `agentoon-video/motion-canvas/` (one scene); headless render verified |
## 3. Reviewed and NOT installed (reasons)
| Repo | Decision |
|---|---|
| iart-ai/kinetic-typography-skills, data-animation-skills | MIT; overlap `/agentoon-kinetic-type`, `/agentoon-data-motion`, `/agentoon-infographics`; not copied |
| iart-ai/motion-skills (other 8 skills) | MIT; overlap existing explainer/chart/infographic/lower-third work; not copied |
| mos-ski/motion-video-skill | MIT; its own engine + venv setup; Figma→Remotion idea reproduced by `/agentoon-figma`; description would trigger on any video; not copied |
| figma/mcp-server-guide | the `figma:*` plugin skills are already installed; no LICENSE seen at repo root; not copied |
| remotion-dev/skills | duplicates the installed `remotion:*` plugin skills; no LICENSE seen at repo root (same decision as 2026-11-15) |
| BlenderGIS, MapLibre GL JS, deck.gl | not installed or tested: need map-tile/Overpass hosts that are blocked here; licences not re-verified in this session. The flat projected OSM map (`ep48/map3d.tsx`) covers the need |
| react-three-fiber, d3 (full) | already in use (R3F via `fx/three.tsx`); only d3-shape/d3-scale added |
## 4. Integrations verified in this session
- Figma MCP: `whoami` OK (Starter team, View seat), `create_new_file` OK (file key v4HThCv1RZhjr64D45hrUu), `use_figma` built components 1:2 TechniqueChip and 1:6 InvestorCard, `get_screenshot` PNG downloaded and viewed.
- Motion Canvas: dev server + Playwright "Render" produced 151 PNG frames (1080x1920); encoded to `public/v4/mc-flow.mp4`; used in Showcase4.
- Remotion render + Studio (HTTP 200) for composition `Showcase4`; npm and github.com clone worked.
- NOT verified/used: Vercel (no preview needed), Pexels, Gemini/Veo (need approval, cost), Lemo Opuscar, OneTake, Shotcut, HyperFrames, Blender (bpy venv lost with the old container; the Blender-made plates/frames reused were rendered earlier).
## 5. Components and where each was exercised (Showcase4)
Style 1: office plates + RainWindow + DubaiSkyline (existing), `ScreenSurface` + `lerpQ` screen insert, `TerminalType`, `FileTree`, `MaskReveal`, robot `pose2` gestures. Style 2: `StrikeThrough`, `BrowserWindow`, `CursorClick`, `FileTree`, Motion Canvas clip, `TextScan`, `BeforeAfter`. Style 3: excerpt of approved Ep38 (cube manipulation, not re-rendered), `Bars3D`, `GrowthLine`. Style 4: `MapFly`/`BoundaryTrace`/`GeoPin` (real OSM), `InvestorCard` (Figma 1:6), `RollingDigits`, `ConstructionTimeline`, `ArchAnnotation`, Dawoud + robot rigs. Created but not yet rendered in a video: `OrbitStage`, `ExplodedView`, `RackFocus`, `LightDarkFlip`, `MatchCutRing`.
## 6. Output
`agentoon-video/episodes/V4-showcase/out/AGENTOON-V4-MOTION-SHOWCASE-INTERNAL.mp4`: 58.0 s, 1080x1920, 30 fps, H.264 yuv420p, silent AAC track. Internal capability test, not an episode.
## 7. Limitations (honest)
- Showcase has NO sound design or voice: loudness validator fails by design (silent).
- `motion-profile.sh`: mean energy 1.4, 1 burst/min, 8 static stretches, longest gap 47.5 s. Fine for a component demo, NOT acceptable for an episode (episodes must keep a burst about every 3 s).
- Style 2 browser frame is recreated (not a recording); Style 1 skyline is a stylised vector layer; Style 3 segment is an excerpt of an old render; charts in Style 3 are illustrative.
- Style 1 terminal text is real output of `validate-skills.py` from this session. Style 4 card uses the Forbes ME headline of 7 Dec 2026 (announced value, not spent) from Ep49 sources; the timeline dates come from the Guggenheim brief supplied for Ep46.
- No photoreal architecture and no Dubai OSM data in this container (hosts blocked). Figma seat is View: writes worked, but permissions can differ per account.
- `public/ep24/claude/clips.json` is gitignored; a stub was created locally so the Remotion bundle compiles.

## Audience retention & visual storytelling standard (added 2026-12-19; all styles)
New project skill `/agentoon-retention-storytelling` (`.claude/skills/agentoon-retention-storytelling/`, created for Agentoon, no third-party code): `SKILL.md`, `references/` (framework, hook-library, visual-storytelling, motion-selection, audio-rules, qa-checklist, analytics-feedback), `templates/retention-map.template.json`, `scripts/retention-lint.py`, `examples/ep50-retention-map-{as-built,fixed}.json`. Ledger: `agentoon-video/docs/ANALYTICS-LEDGER.md` (empty until the owner supplies metrics).
Integration (extends, replaces nothing): `agentoon-video-producer` (step 3 retention map, step 6 QA checklist, references note), `/agentoon-director` (always-on skill, plan step, plan template fields), `/agentoon-qc` (lint command + retention checks), `select-skills.py` (ALWAYS list), `validate-skills.py` (18 skills), root `CLAUDE.md` section, `retention-editing.md` and `audience-growth-system.md` pointers.
Verified 2026-12-19: `validate-skills.py` all valid; `retention-lint.py` FAILS the bare template (9 errors), FAILS the as-built Ep50 map (the legs rule plus an 11 s gap with no new reason to continue in the AEO scene) and PASSES the fixed map; the skill appears in the harness skill list. Not verified: effect on real audience retention (no analytics provided; a formula never guarantees reach).
Limits: Blender/bpy and Shotcut are not installed in a fresh container; HyperFrames was not reported by `check-env.sh` this session (Remotion deps present, Kokoro model present).

## Character outline upgrade (2026-12-19)
- Shared module `remotion-fx/src/fx/outline.tsx`; applied in `fx/RobotRig2.tsx`, `style4/dawoud/DawoudRig.tsx`, `style3/cubes.tsx` + `cubesV.tsx` (ArmOverlay) and `kit/robot.js` (HyperFrames).
- Verified by composition `OutlineTest` and `docs/outline/outline-comparison.png` (dark/light, standing/walking, off/on). Previous renders not regenerated.

## Permanent voice system (2026-12-19)
- `kit/voices/voices.json` (registry) + `kit/py/agentoon_voice.py` (retrieval/generation). Robot = local Chatterbox clone of the ElevenLabs Michael reference take; Dawoud = owner's own cloned voice. ElevenLabs no longer used. Previous episodes untouched. **Dawoud Studio Voice (B) approved 2026-12-19:** `voices.json` `dawoud.post_processing` holds the ffmpeg chain, `agentoon_voice.py` applies it automatically (raw kept in `outdir/raw/`), `dawoud_studio.py` is the A/B/C comparison tool, approved sample `assets/style4/voices/dawoud-studio-approved-sample-B.mp3`. Robot unchanged.


## Style 5 · The Dawoud Masterclass (registered 2026-12-21)
Skill `/agentoon-style5-masterclass` (`.claude/skills/agentoon-style5-masterclass/`: SKILL.md, 11 references, `presets/style5.json`). Format: Dawoud teaches in the approved Style 1 office (plates `remotion-fx/public/ep34/plates_fix`, rain + Downtown Dubai window layers, `ScreenSurface` inserts); first series CLAUDE MASTERCLASS (8 classes, curriculum in `episodes/54-style5-claude-masterclass-class01/data/CURRICULUM.md`, source analysis in `SOURCE-ANALYSIS.md`). Components: `remotion-fx/src/ep54/` (`Ep54.tsx`, `graphics54.tsx`). Voice: Dawoud Studio Voice via `kit/py/agentoon_voice.py`. Status: Class 01 = PREVIEW awaiting owner approval; Classes 2-8 not rendered. Limits: five office plates only (no new angles without Blender), no plate shows Dawoud's hands on the keyboard, real Claude screen recordings are MUST RECORD items, skyline is illustrative.

## Style 5 Class 06 (repo episode 63, 2027-01-01)
"Stop Repeating Prompts. Build Your Own Claude Skills." PREVIEW. Code `remotion-fx/src/ep63/Ep63.tsx`, scripts `make_ep63_{dialog,data,audio}.py`. New shared capability: optional `dusk`, `sunY`, `night` fields on `fx/weather.ts` `Wx` and a golden-hour/sunset sky layer in `fx/DubaiSkyline.tsx` (absent fields leave earlier episodes unchanged). Real material: official help pages read 2027-01-01 and real Claude Code CLI runs (brief SKILL.md, generated skill + ZIP, two verbatim captions) in `episodes/63-*/resources/`. The claude.ai window is RECREATED (labelled); real claude.ai recordings are MUST RECORD items (`data/MUST-RECORD.md`). Engines that ran: Remotion, Chatterbox, FFmpeg, the Class 05 Blender daylight plates (reused, graded warm). Not used: HyperFrames, Motion Canvas, Figma, a new Blender render.

## Style 5 Class 07 (repo episode 64, 2027-01-02)
"Stop Wasting Your Claude Usage." PREVIEW. Code `remotion-fx/src/ep64/Ep64.tsx` (copy of the Ep63 pattern: `ZoomCtx` keeps the screen header fixed while the body zooms), scripts `make_ep64_{dialog,data,audio}.py`. Real material: official help pages (usage best practices, usage and length limits, usage credits) and Claude Code sessions docs read 2027-01-02; real Claude Code CLI 2.1.358 runs in a demo project (`/context` table, real `/compact` event fields; `/clear` printed nothing headless) in `episodes/64-*/resources/`. Usage and chat screens are RECREATED layouts with no data (labelled); real claude.ai and interactive-terminal recordings are MUST RECORD items. Engines that ran: Remotion, Chatterbox, FFmpeg, Claude Code CLI. Not used: HyperFrames, Motion Canvas, Figma, Vercel, a new Blender render.

## Style 5 Class 08 (repo episode 65, 2027-01-02) · SERIES FINALE
"Master Claude: From One Prompt to a Working Project." PREVIEW, 88.9 s, 164 wpm while speaking. Code `remotion-fx/src/ep65/Ep65.tsx` (copy of the Ep64 pattern), scripts `make_ep65_{dialog,data,audio}.py`, `public/data/ep65-plan.json`, screenshots `public/ep65/shots` and recap frames `public/ep65/recap`. Environment: golden Dubai sunset (Class 05 daylight plates graded warm, `wx.dusk`/`sunY`/`night`) into the lit night skyline. Real material (Claude Code CLI 2.1.358, headless): plan-mode run with the exact brief prompt, approved build (`index.html`/`styles.css`/`app.js`), a Playwright + Chromium test of the built app (first round exposed a missing filtered total, Claude fixed it, final 15/15 pass), all saved in `episodes/65-*/resources/`. Model cards use the wording of code.claude.com/docs/en/model-config (read 2 Jan 2027), not the brief's wording (Sonnet "lighter, well-scoped tasks", Opus "most coding and complex, multi-step work"). Engines that ran: Remotion, Chatterbox (Dawoud Studio Voice), FFmpeg, Claude Code CLI, Playwright, existing Blender plates. Not run: HyperFrames, Motion Canvas, Figma, Vercel, a new Blender render, Lemo Opuscar, OneTake, ClaudeAnimationBase. All eight classes exist as PREVIEW files; none is FINAL until the MUST-RECORD items (real Claude screen recordings) exist.
