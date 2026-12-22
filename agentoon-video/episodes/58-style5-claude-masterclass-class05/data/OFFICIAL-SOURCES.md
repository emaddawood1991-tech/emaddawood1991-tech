# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Class 05 "Stop Chatting With Claude. Start Giving It Real Work." (repo episode 58)
Read 2026-12-22 with Firecrawl (`maxAge: 0`, server-side fetch). The reference video (https://www.youtube.com/watch?v=LqCPwQ1IcA4) is credited on screen in the series; scripts, examples and visuals are original.

| Source | URL | What it is used for |
|---|---|---|
| Get started with Claude Cowork (help article, updated over a week before 2026-12-22) | https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork | Availability (paid plans: Pro, Max, Ultra, Team, Enterprise); requirements (paid subscription, Claude Desktop for local files); how Cowork runs a task (plan, subtasks, isolated environment, parallel workstreams, finished outputs); "you maintain visibility ... steer"; the new-experience note. Real crops: `art-avail`, `art-runs`, `art-req`, `art-note` |
| Claude Cowork and chat are one Claude (help article, modified 2026-12-18) | https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude | Unified experience (no mode to choose; Pro, Max, Ultra; Team and Enterprise where "Chat and Cowork unified" is on; rolling out in stages); finished files (documents, spreadsheets, presentations); permission setting and "stop or redirect"; asks before permanently deleting files in connected folders; usage counts toward plan limits; "how to brief" (outcome, format, inputs). Real crops: `art-usage`, `art-brief`, `art-steer`, `art-del` |
| Claude Cowork product page | https://claude.com/product/cowork | Plans that include Cowork (Pro, Max, Ultra, Team, Enterprise); "usage limits apply"; desktop app |
| Download Claude | https://claude.com/download (claude.ai/download redirects here) | Desktop app for macOS and Windows (+ Microsoft Store, Linux beta); FAQ: Cowork on Pro, Max, Ultra, Team, Enterprise. Real crop: `art-download` |
| claude.ai | https://claude.ai | Not captured: login required (see MUST RECORD) |

## Claims and their status
| Claim in the video | Status | Source |
|---|---|---|
| Cowork is for multi-step tasks, files in, finished deliverables out | verified | get-started article, "What is Claude Cowork?" and "Key capabilities" |
| Needs a paid plan | verified | get-started article, Requirements; product page |
| Desktop app needed for local folders | verified | get-started article, Requirements ("For local file access ... the Claude Desktop app") |
| In the new experience there is no separate Cowork mode | verified, with caveat: rolling out in stages, so some accounts still show "Chat" and "Cowork" | unified article "Why you might not have it yet" |
| Claude plans, breaks work into steps, runs code in an isolated environment, delivers finished outputs; you can steer | verified | get-started article "How Claude Cowork runs your tasks" |
| Brief it with outcome, format, inputs | verified | unified article "Get started" |
| Longer tasks use more of your plan | verified | unified article "How usage works" |
| Claude asks before permanently deleting files in folders you connected (computer use and files a task keeps for itself are not covered) | verified | unified article |
| You can stop or redirect Claude while it works | verified | unified article |
| Claude "will" produce this exact Excel and Word result | NOT CLAIMED. The two files shown are EXAMPLES built locally by `resources/demo/build_demo_deliverables.py` from the three fictional demo files; they are not Claude output | |
| Class Six = reusable skills | owner's brief (curriculum registry updated) | |

## Deviations from the brief (all because of what could be verified or shown)
1. **No real Cowork recording.** claude.ai needs the owner's login: the real interface, the task, its plan and progress, and the generated files could not be captured. Scene 4 (prompt) is a RECREATED screen with the exact prompt typed in and a label "THIS PROMPT WAS NOT RUN IN THIS VIDEO"; Scene 5 uses the real official list of steps plus an ILLUSTRATION labelled as such; Scene 6 shows EXAMPLE files built locally. Nothing implies Claude produced them.
2. The brief's "Cowork requires an eligible paid plan" is stated as verified. The brief's "select Cowork if that option appears; in the newer interface simply describe your task" matches the official note.
3. Official Anthropic footage of Cowork (product page videos) was not used: no reuse permission was verified and the page videos could not be downloaded here.
4. Weather: the owner's brief asks for a rain-to-sunshine change starting at exactly 20.0 s. Done as a composite of Blender daylight plates (Cycles, sun lamp) and the Remotion window layer (rain, clouds, sun, haze). The skyline remains the stylised, illustrative Downtown Dubai layer (the direction is still PROPOSED until the owner approves a render).
5. Official logos for Excel and Word are NOT used (no verified source to take them from); the files are shown as generic XLSX and DOCX cards with the real content.
6. Teaser: "Class Six, reusable skills" follows the brief; the registry (CURRICULUM.md) is updated accordingly.

## MUST RECORD (for a FINAL cut)
1. In a logged-in Claude (paid plan), start a task with the three demo files (`resources/demo/`) and the exact prompt; capture the plan, the progress, and the finished files; open the real XLSX and DOCX; check them against the sources.
2. Show where Cowork appears (message box or none, depending on rollout) on web and in the desktop app, with the account email hidden.
3. Optional: the folder-access (Trusted folders) setting in the desktop app.
