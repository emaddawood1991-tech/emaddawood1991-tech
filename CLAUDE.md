# Project instructions

## Agentoon.ai video production (permanent)

For any request to make, script, animate, render or review an Agentoon.ai video (reel, tutorial, test, intro, ending), use the project skill **`agentoon-video-producer`** (`/agentoon-video-producer <tool or topic>`) and follow it automatically. Do not ask production questions its standard already answers.

**SAME BRAND. DIFFERENT VISUAL EXPERIENCE. EVERY VIDEO.**

Always:
- Never modify, re-render or overwrite a completed video (for example the FreeLLMAPI episode). New video, new folder, new output filename.
- Retention first: real result or compelling problem in 0–2 s; something new every 5–8 s; visual change every 2–4 s; no filler motion.
- Story: PROBLEM → DISCOVERY → SOLUTION → REAL DEMO → RESULT → TAKEAWAY. Explain why the tool matters before install commands.
- The original robot acts in every scene (feeling, looking at, doing, reaction to the real result). Original logo and robot only (never Clawd). One concise signature ending with one follow CTA.
- Cinematic, not a screen recording or animated PowerPoint. A new visual concept per episode (backgrounds, typography, motion, camera, subtitles); never reuse the previous template.
- Narration about 155–170 wpm, natural, no silent gap over about 1 s.
- Mobile-first: large, zoomed commands and UI; subtitles never cover code; platform-safe areas; check contrast on light and dark.
- Sound: voice above music, subtle music changes, meaningful SFX, sparing whooshes/glitches; about −15 LUFS, true peak ≤ −1 dBTP, no clipping.
- Verify every technical claim and use real demos and real GitHub links/commands. Never fabricate results or analytics. Never show keys, codes, passwords or the user's email.
- Free, local tools only (HyperFrames primary). No paid services, APIs, credits or subscriptions without explicit approval; check licences first. OneTake is noncommercial: ideas only. Skip the paid Gemini collage workflow.
- Motion (from the reference analysis, `references/reference-analysis.md`): pick a fresh hero technique + carrier + transition family + environment arc per episode; diagrams and lists build progressively on their words; real UI is cropped, zoomed to the narrated detail with a drawn-on highlight; transitions are carried by something on screen with motion blur; every hold keeps moving; the robot works on the interface (perch, peek, press, climb, pull); a motion burst about every 3 s. Never imitate another creator's branding; keep the single follow ending ("Follow @agentoon.ai" + "Real AI Tools • Skills • Automation").
- After rendering, review the actual MP4 (`scripts/validate-render.sh`, `scripts/motion-profile.sh`, phone-size sheet, seams) and fix significant problems before delivery.
- **Real demos only (no placeholders in a deliverable):** follow `references/real-demo-standard.md`; get real material before designing scenes (run it locally, local stand-in app if a site is unreachable, Playwright screenshots, verbatim transcripts); label honestly ("VERBATIM", "LOCAL TEST APP", "RUN ON MY BUILD"); trace every number to `data/`; run `scripts/no-placeholders.sh`. Ending: Outro with "Follow @agentoon.ai" + "Real AI Tools • Skills • Automation". Hook shows the real result in the first 3 s; 60-90 s when verified material supports it.
- **No moving light sweeps** (the vertical scan-beam loop is retired); show real software inside laptop/computer illustrations with purposeful zoom toward the screen (`references/real-demo-standard.md` section 7, `kit/snippets/laptop-screen.js`).
- Analyse Instagram/TikTok metrics only when the user provides them.
- **Optional tools (additive):** Remotion (projects `remotion-video`, `remotion-studio`, `remotion-claude`) and Blender (only if an MCP is connected) may supply extra shots that are rendered to MP4 and composited into HyperFrames. They never replace HyperFrames, the kit, the robot or the existing effects. Install/render Remotion in a scratch copy, never in the repo; never run `remotion-claude`'s `npm run gen` (paid OpenAI/ElevenLabs) without approval. Details: `references/remotion-blender.md`.
- **Permanent quality gate (additive; all style rules above stay):** real software for real tools (Windows UI, github.com, genuine Claude Code activity, real AI-app UI, real command results); never present a placeholder or mock-up as a recording. Every video has `data/OFFICIAL-SOURCES.md` ("OFFICIAL WEBSITES & REAL VISUAL ASSETS": exact URLs, repos, docs, logos, screenshots, verified install steps) made before scenes. Mobile-first proof with `scripts/mobile-check.sh` (large commands, safe areas, captions off commands). A video is FINAL only if `scripts/final-gate.sh` passes and `data/QC-REPORT.md` is complete; otherwise name it `*-PREVIEW.mp4`, report exact blockers plus a MUST RECORD list, and keep preparing other assets. Never claim a tool (Remotion, Blender, Pexels, Shotcut, Lemo Opuscar, MCPs) that was not actually used. Details: `references/final-approval-gate.md`, `official-sources-and-real-assets.md`, `mobile-readability.md`, `real-demo-standard.md` section 8.

## Process safety
- Never use pkill -f / grep-kill in a Bash call that also mentions the process name.
- To stop renders, run ONLY: bash scripts/stop_renders.sh  (as its own Bash call).
- Exit code 144 = the shell killed itself; nothing after it ran.
- Edit files with the Edit tool or a python patch that asserts the old text exists.

## Agentoon.ai slash-skill library (video production)
Start any new video with **`/agentoon-director <topic or brief>`**: it audits the environment, selects only the specialist skills the story needs, and writes `data/PLAN.md`. Specialists (invoke individually when needed): `/agentoon-motion`, `/agentoon-camera`, `/agentoon-typography`, `/agentoon-robot`, `/agentoon-ui`, `/agentoon-3d`, `/agentoon-morph`, `/agentoon-diagrams`, `/agentoon-audio`, `/agentoon-transitions`, and `/agentoon-qc` (final gate, blocks FINAL when real demos are missing). They extend, never replace, `agentoon-video-producer` and its rules above. Never use every effect: each effect must serve a narrated beat, and every video needs a different hero technique, carrier and transition family. Validate the set with `python3 .claude/skills/agentoon-director/scripts/validate-skills.py`.

## Real motion graphics (mandatory for every video; added 2026-11-15)
Registry with sources, locations, licences, dependencies and test results: `agentoon-video/docs/SKILL-REGISTRY.md`.
- **Working effect slash skills (Remotion, proven by rendered clips):** `/scrapbook-collage`, `/explainer-panel-reel`, `/neon-outline`. Code: `agentoon-video/remotion-fx/` (`npm install` there once; render with `bash .claude/skills/agentoon-director/scripts/render-fx.sh <CompId> <out.mp4>`). Proof clips: `agentoon-video/remotion-fx/proof/`.
- **Installed GitHub skills (project-level, MIT):** `video-effects` (JesseEisenbart), `motion-graphics`, `cinematic-camera`, `terminal-inserts`, `article-highlights` (Liamrjohnston). Official Remotion skills are reused from the existing `remotion:*` plugin skills (not duplicated).
- `/agentoon-director` section 7 is the pipeline: analyse → inspect real skills (`scripts/discover-skills.py`) → choose styles that fit (never all) → write `data/FX-TIMELINE.json` → implement in code → render + inspect frames → `scripts/check-fx-usage.py <episode>` → fix.
- Every future video: purposeful motion graphics throughout; real logos + screenshots for software tutorials; kinetic typography for key points; animated comparisons for alternatives; camera movement that directs attention; the original robot with lip-sync; no static slides or generic crossfades; nothing excessive.
- A skill name in a prompt is not proof. An effect counts only if it exists as code, was rendered, and the extracted frames were viewed. Report which engine rendered each scene (Remotion / HyperFrames / Blender; Blender has no robot asset in the repo).
- Third-party skills' intake questions are pre-answered by Agentoon defaults (9:16, 1080x1920, 30 fps, no questions). `cinematic-camera`, `terminal-inserts`, `article-highlights` forbid neon: never combine them with `/neon-outline` in one scene.

### Motion-graphics expansion (2026-11-15)
- Six more REAL effect skills (Remotion components, rendered proof in `agentoon-video/remotion-fx/proof/`): `/agentoon-data-motion` (counters, odometer, percent, progress, countdown, charts), `/agentoon-3d-motion` (three.js/R3F logo + text + fly-through, Blender turntable), `/agentoon-kinetic-type` (words, letters, morph, 3D title, subtitles), `/agentoon-infographics` (MCP/API diagrams, flow lines, networks, timeline, morphing comparison), `/agentoon-logo-motion` (reveal, particles, shape morph, presentation), `/agentoon-cinematic-fx` (transitions, motion blur, tracking, speed ramp, light sweep).
- `/agentoon-director` auto-selects them: `python3 .claude/skills/agentoon-director/scripts/select-skills.py "<brief>"` now prints "Real effect skills" from `reference/fx-registry.json` (max 1 hero + 2 supporting; component files must exist). Never apply all effects to every video.
- The "no moving light sweeps" rule above is relaxed by the user's 2026-11-15 instruction: `LightSweep` is allowed as ONE subtle sweep per reveal; looping scan beams stay retired.
- Registry, sources, licences, limitations: `agentoon-video/docs/SKILL-REGISTRY.md`; components: `agentoon-video/remotion-fx/README.md`.

## Permanent Claude character (approved 2026-11-26)
For any Claude / Claude Code video use ONLY the Claude Code mascot in `agentoon-video/assets/claude-mascot/` (README there): small blocky terracotta (#D97757) body, two black square eyes, two short side arms, four short legs; 3D Blender rig with 11 actions (IDLE, BOUNCE, WAVE, LOOK, WALK, RUN, TALK, THINK, POINT, CELEBRATE, LISTEN) and removable accessories. It replaces the older star-shaped Claude (Episode 24; do not reuse). Always label it "Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production". Never add humanoid limbs, big eyes, gloves or a separate head.
Character registry: Agentoon robot (original, approved, 2D rig `remotion-fx/src/fx/RobotRig2.tsx`) and Claude mascot (above).

## Style 1 · Office series (permanent standard, added 2026-11-28; Episode 05 = current)
Style 1 = the cinematic Blender office with the robot + approved orange Claude mascot. Style 2 stays the original non-office tech-tutorial format; never mix them unless asked. Details: `.claude/skills/agentoon-video-producer/references/style1-office-series.md`.
- Reuse the approved office (`agentoon-video/assets/office`), robot (2D RigRig2), Claude mascot proportions (four short legs, no humanoid limbs), voices (am_adam robot, am_michael Claude), camera presets; keep episode numbering (Ep05 = repo episode 31).
- **Screens must be ON.** Use the screens-upgrade plates (`assets/office/plates_screens`, built by `assets/office/blender/build_office_screens.py`; monitor + laptop turned toward the camera with real screen planes, exact quads in `screen_quads.json`). Put animated content on them with the reusable `ScreenSurface` homography + content components in `remotion-fx/src/ep31/screens.tsx`; sync content to the dialogue; the monitor expands into a full-screen insert and returns to the office.
- Natural hand gestures, legs visible in at least one wide shot (plate C), Claude accessories matched to the beat, professionally synced quiet SFX (kit SFX: click, paper, power, chime, type, tick, step, pop), financial/educational content labelled historical / current / hypothetical, with source dates for every figure.

## Audience growth, storytelling & retention system (permanent; added 2026-12-07; applies to Style 1 and Style 2)
ATTRACT → EDUCATE → CONNECT → BUILD TRUST → GROW. Extends, never replaces, the rules above.
- **Before production** write in `data/PLAN.md`: who needs this, their problem, why they stop scrolling, what they learn, why they follow Agentoon.ai.
- **Hook:** real problem, surprising discovery or genuine result in 0-3 s; no generic intro or logo animation first. Write 3 candidate hooks in the plan, pick the strongest, say why. No misleading clickbait: the hook must be paid off.
- **Story, not a feature list:** real problem → experiment/challenge → discovery → practical solution → verified result. Share real wins AND losses/limits. Never invent personal experiences, failures, achievements or analytics.
- **Visual teaching:** every animation explains something (building blocks, before/after, metaphors, diagrams, progressive transformation, animated numbers, character reactions, real software). Only effects that exist as code, were rendered and inspected count.
- **Retention:** a meaningful visual or information change every 3-5 s; natural narration, no dead air; shortest duration that fully teaches the subject.
- **Authority:** what the tool does, how it works, what result to expect, genuine sources/commands/measurements, limitations. Conversational, not generic AI narration; a specific reason to follow ("we test it so you don't have to").
- **Analytics:** only when the user provides them: opening retention, average watch time, completion, drop-off, replays, saves, shares, comments, new followers; feed findings into the next hook, pacing, story and visuals.
- Preserve both styles' brand identity, characters, voices, authentic demos and synchronized SFX.

## STYLE 3 · CREATOR GROWTH ACADEMY (permanent; added 2026-12-07)
Third official production style. Style 1 (Blender office + robot + orange Claude) and Style 2 (tech-tutorial universe) stay unchanged; never mix them unless asked. Skill: **`/agentoon-style-3`** (`.claude/skills/agentoon-style-3/`, real components listed there). Subject: social media growth, content, retention, personal branding, storytelling, authority, turning followers into potential customers, business/marketing education.
- Set: the approved Style 1 office (not rebuilt; desk cleared of laptop/cup/books only) with its rain and the original lamp. Teacher: the original Agentoon.ai robot ONLY (no Claude, no second character, no human). Physical cubes (Blender sprites + 3D overhead shot), gripped with both hands, stacked in towers, contact sound on every placement.
- Colour language: YELLOW actions/habits, GREEN positive outcomes, RED mistakes/problems, BLUE analytics, PURPLE strategy.
- Honest rules: strategy frameworks only; no fabricated statistics, no guaranteed growth/sales claims, wins AND losses; Robot2 is a 2D body rig (hands/arms now come from the articulated rig below) and seated shots show the upper body only.
- Series: "BUILD YOUR CONTENT. BUILD YOUR AUTHORITY. BUILD YOUR AUDIENCE. ONE BLOCK AT A TIME." Episode 01 = repo episode 38. Plan for episodes 02-05: `.claude/skills/agentoon-style-3/references/episode-plan.md`.

### Style 3 mandatory upgrades (rev 2; added 2026-12-07; every future Style 3 episode)
Audience-growth strategy is unchanged and stays the backbone: POST CONSISTENTLY. TEACH PEOPLE. SHARE YOUR STORY. SHARE WINS AND LOSSES. TRACK EVERYTHING. BUILD TRUST.
- **Voice:** the genuine ElevenLabs premade **Adam** (`voice_id pNInz6obpgDQGcFmaJgB`, American) is the Style 3 narrator **once the owner approves the 10 s sample** (Episode 01 rev 2 sample awaiting approval); never substitute another voice without approval; always a 10 s sample first; no voice processing beyond level/loudness (-15 LUFS); Kokoro `am_adam` was only the Episode 01 v1 voice. ElevenLabs output needs the host `elevenlabsusercontent.com` reachable (or the owner uploads the mp3); generations cost credits (generations_count 1).
- **Hands/arms:** articulated rig in `remotion-fx/src/style3/arms.tsx` (shoulder with shrug, analytic two-bone IK elbow that hangs down and never stretches, independent wrist rotation, mechanical hand: palm block + thumb + 3 two-segment fingers with joint pins, pinch-grip variant). Robot2 body unchanged (`hideArms` prop hides its old pill arms). No circular mitten hands.
- **Cube manipulation (mandatory 11-step sequence, `src/style3/teacher.tsx`):** look -> reach (hand opens, approaches from outside) -> fingers close -> lift -> rotate toward the audience -> carry above the tower -> lower slowly (ease-out, >= 0.55 s) -> contact -> release -> hand withdraws -> rest on the desk. The cube follows the hand while held (attachment), rises into waiting hands (never pops in), towers never change.
- **Gestures:** purposeful only, anchored to narration words (`WS/WE` anchors in `teacher.tsx`: point at a cube, count the three levels with fingers, open palm, both hands to compare towers, nod, lean forward); rest hands on the desk between demonstrations; no random idle gestures. A new voice re-times everything through `scripts/make_ep38r_data.py` (`RM()` line-anchor map) and `make_ep38r_audio.py`.
- **Sound:** cube pickup / contact / stack clicks generated from the same schedule as the animation, always below the voice; no loud transition effects. Lip-sync envelope is recomputed from the actual narration audio.
- **QC:** frame-check every cube interaction (grip, carry, contact, release), hands never in front of cube labels longer than the grip itself, no arm stretch (IK `clamped` flag), then `/agentoon-qc`.
- Approved v1 video and its code (`src/ep38/`, `episodes/38-*`) are never modified; revisions are new compositions (`Ep38R`) and new folders (`episodes/38b-*`).
