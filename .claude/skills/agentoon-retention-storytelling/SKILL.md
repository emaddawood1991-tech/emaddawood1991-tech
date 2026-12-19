---
name: agentoon-retention-storytelling
description: >-
  Permanent audience-retention and visual-storytelling standard for EVERY Agentoon.ai video (all four styles). Applies the HOOK > BOOST > VALUE > RE-HOOK > PROOF > RE-HOOK > PAYOFF > CTA structure, a retention map written and linted before production (boring sections found before rendering), a hook and re-hook library, concept-to-visual rules, audio rules, a QA checklist and an analytics feedback loop. Use at the start of any new reel, tutorial, explainer or documentary script, and again before delivery.
when_to_use: >-
  Any new Agentoon.ai video, script, hook, storyboard, pacing or "make it more engaging / fix retention" request; before writing the final narration; when reviewing a render for slow, repetitive or empty sections; when the user shares Instagram/TikTok analytics. Runs automatically inside /agentoon-director and /agentoon-video-producer.
argument-hint: <topic or script> | lint <retention-map.json> | review <mp4> | analytics <metrics>
allowed-tools: Read Grep Glob Write Edit Bash(python3 ${CLAUDE_SKILL_DIR}/scripts/*) Bash(bash .claude/skills/agentoon-video-producer/scripts/*) Bash(ffmpeg *) Bash(ffprobe *)
---

# /agentoon-retention-storytelling

**SAME BRAND. DIFFERENT VISUAL EXPERIENCE. EVERY VIDEO.** This skill sets how a video keeps attention; it never dictates the look. It extends `/agentoon-video-producer`, `/agentoon-director`, `/agentoon-qc` and the existing audience-growth rules, and replaces none of them.

**Input:** `$ARGUMENTS` (topic, script, a `lint <file>` request, a `review <mp4>` request or pasted analytics). Empty: ask for the topic in one short question.

## The structure (replaces "save the best for last")
`HOOK -> BOOST -> VALUE -> RE-HOOK -> PROOF -> RE-HOOK -> PAYOFF -> CTA`

| Phase | Time (75 s video) | Job | Rule |
|---|---|---|---|
| **HOOK** | 0-3 s | stop the scroll | result, surprise, problem or unexpected comparison on screen AND in the first spoken second; no greeting, no logo intro |
| **BOOST** | 3-10 s | second reason to stay | one of: surprising fact, before/after, unexpected demo, common mistake, question with a coming answer, verified statistic, preview of the result |
| **VALUE** | 10-30 s | teach the first useful thing | real information, not setup; why it matters before any command or detail |
| **RE-HOOK** | about every 5-8 s from here on | new reason to continue | must ADVANCE the story (new info, feature, demo, transformation, question, result, comparison, reaction, command); a random transition is not a re-hook |
| **PROOF** | middle | real evidence | real software, command, measurement, source; labels for anything simulated |
| **PAYOFF** | last third | deliver exactly what the hook promised | never withhold essentials to force comments or follows |
| **CTA** | last 3-6 s | one natural call to action + signature ending | short; "Follow @agentoon.ai" + "Real AI Tools • Skills • Automation" |

It overlays the existing story arc PROBLEM -> DISCOVERY -> SOLUTION -> REAL DEMO -> RESULT -> TAKEAWAY: the arc is the content order, this structure is the attention order (details: `${CLAUDE_SKILL_DIR}/references/framework.md`). Existing numbers stay valid: a new reason or information every 5-8 s, a visual change every 2-4 s, hook starts in 0-2 s and is complete by 3 s.

## Workflow (do these in order, automatically)
1. **Discover** what is installed: `bash .claude/skills/agentoon-director/scripts/check-env.sh` and `python3 .claude/skills/agentoon-director/scripts/discover-skills.py`; read `data/` of the previous episode for the variety ledger. Never claim a tool that did not run.
2. **Audience + promise** (in `data/PLAN.md`): who needs it, their problem, why they stop scrolling, what they learn, why they follow, and the ONE promise the hook makes (`meta.promise`). Three candidate hooks from `${CLAUDE_SKILL_DIR}/references/hook-library.md`, pick one and say why.
3. **Retention map** BEFORE the final script: copy `${CLAUDE_SKILL_DIR}/templates/retention-map.template.json` to `episodes/NN-slug/data/retention-map.json`, fill every row (timestamp, narration, information, viewer curiosity, hook/re-hook, visual, motion graphics, robot acting, SFX, transition, attention risk). It is a creative hypothesis, not measured analytics: say so in the file.
4. **Lint it**: `python3 ${CLAUDE_SKILL_DIR}/scripts/retention-lint.py episodes/NN-slug/data/retention-map.json`. Errors block production; every "BORING" row must be fixed (shorten, cut, add a real re-hook or demo) before any render.
5. **Write the script from the map** (155-170 wpm, no gap over about 1 s; word budgets in `/agentoon-video-producer` retention-editing.md). Every important concept gets a meaningful visual (`references/visual-storytelling.md`, picker in `references/motion-selection.md`).
6. **Build** with the chosen style's engine (Remotion / HyperFrames / Blender plates); the robot acts (react, point, demonstrate, celebrate), never stands still, never covers text or code, and its legs stay visible (permanent rule in CLAUDE.md).
7. **Review the actual MP4** with `references/qa-checklist.md` plus `/agentoon-qc` (validate-render, motion-profile, phone sheet). A slow, repetitive or empty section is fixed before delivery, not reported.
8. **Analytics loop** (only when the user supplies metrics): record them with `references/analytics-feedback.md` in `agentoon-video/docs/ANALYTICS-LEDGER.md`; compare only videos of similar length and subject; write evidence-based recommendations; never claim a formula guarantees reach.

## Hard rules
- No fabricated statistics, results, terminal output or personal stories; each claim row needs a source or an honest label (verified / illustrative / hypothetical / simulated). Finance and real estate: facts vs projections, dates, no guaranteed outcomes.
- Motion must communicate information: no decorative particles or effects without a narrated purpose.
- One CTA, natural to the subject; the payoff comes first.
- Different visual direction per subject (editorial white, premium dark, blueprint, technology lab, financial intelligence, architectural 3D, documentary, software demo, minimal educational). Do not reuse the previous episode's look.
- This skill adds a plan artifact and checks; it does not change engines, voices, characters or approved assets.

## Files
`references/framework.md` · `hook-library.md` · `visual-storytelling.md` · `motion-selection.md` · `audio-rules.md` · `qa-checklist.md` · `analytics-feedback.md` · `templates/retention-map.template.json` · `scripts/retention-lint.py` · `examples/ep50-retention-map.json` (retro-fitted, tests the linter).
