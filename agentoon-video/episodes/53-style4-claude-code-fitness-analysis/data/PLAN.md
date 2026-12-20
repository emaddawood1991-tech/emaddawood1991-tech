# Episode 53 plan: Style 4 (Dawoud & Agentoon) - Claude Code AI movement analysis - PREVIEW

**Who needs this:** coaches, lifters and builders curious whether Claude Code can turn one workout clip into measured feedback. **Their problem:** "AI fitness analysis" posts show glossy dashboards but never say how, or how reliable it is. **Why they stop:** a skeleton, rep counter and live numbers in 3 s. **What they learn:** the real pipeline (video -> MediaPipe pose -> OpenCV/Python measurements -> report), the honest limits, the install steps. **Why follow:** we build it for real and label what is simulated, what is estimated and what is not a clinical assessment.

## Three candidate hooks (picked: 1)
1. Dawoud: "What if fifteen seconds of your workout could become a complete AI movement analysis?" over a live skeleton + counters. **Chosen**: question + immediate visual proof, paid off in scenes 3-5.
2. "Online coaches 'make $6,000 a month' selling this." Rejected: income claim as a hook is misleading; kept only as a labelled illustration in scene 6.
3. "Claude can grade every rep." Rejected: overclaims; our analysis compares reps, it does not grade medically.

## Footage status (the blocker)
No rights-cleared side-view barbell clip exists yet (owner will share clips). Until then the workout movement is a **labelled kinematic simulation** ("DEMO DATA · SIMULATED MOVEMENT · NOT A REAL WORKOUT") passed through the SAME `analyze()` that will process real clips. Swap = regenerate `public/data/ep53-analysis.json` from the real clip (same schema, `source:"clip"`), then re-time nothing: charts, skeleton and numbers follow the data. `@0xJeyx` and `@godofprompt` footage/graphics are NOT used (no licence stated / finished branded post).

## Scenes (engine: Remotion for everything)
| Scene | Narration | Visual | Real or labelled |
|---|---|---|---|
| hook | l1-l2 | live skeleton stage + 5 readouts + headline | stage = DEMO (badge) |
| discover | l3 | creator quote card ("reported, not verified"), frame-by-frame filmstrip, Claude Code card (mascot labelled) | quote = creator's public post text; filmstrip = DEMO |
| how | l4-l5 | real github.com screenshots (MediaPipe, OpenCV) + 4-node workflow built on the words | screenshots REAL (Playwright) |
| analysis | l6-l9 | stage + live angle arcs + charts + per-rep bars; body-height units, no metres | numbers computed from DEMO data |
| build | l10-l11 | typed commands, VERBATIM sandbox check (mediapipe 1.5.0, cv2 5.1.0), Claude Code instruction, real code excerpt | our own run + our own file |
| biz | l12-l13 | 30 x $200 = $6,000/month gross, red "illustrative, not guaranteed income" + 3 "still required" cards | labelled illustration |
| end | l14-l15 | disclaimer + signature ending | - |

## Skills actually used (code exists and rendered): agentoon-motion, agentoon-data-motion / number-motion (rolling readouts, counters), agentoon-infographics (workflow, filmstrip), agentoon-camera (stage zoom on joint angles), agentoon-character-motion (Dawoud + robot, word-anchored gestures, legs visible, outline), agentoon-audio (Chatterbox voices, Dawoud Studio Voice, quiet SFX), agentoon-qc.
## Requested but NOT used in this preview (said plainly): Figma (dashboard designed in code, no Figma file), Motion Canvas (workflow built in Remotion), Blender / agentoon-3d-motion (no anatomical illustration made), Instagram/X footage (rights).

## MUST RECORD / PROVIDE (to turn PREVIEW into FINAL)
1. Owner's side-on barbell clip(s): 15-30 s, fixed camera, full body incl. feet, 3+ reps, rights confirmed (and optional height in cm for estimated metres).
2. Real Claude Code session recording of the analysis run (the instruction typed and the real output), optional.
3. developers.google.com Pose Landmarker page screenshot (host not allowed here).
