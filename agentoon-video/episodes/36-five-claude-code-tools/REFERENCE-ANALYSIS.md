# Reference analysis — user-supplied VID_20261201_011719_809.mp4 (53.2 s, 1080x1920, 30 fps, English)
Transcribed locally (faster-whisper medium, `reference/transcript.json`). Frames: `reference/contact.png`.

## Narration (verbatim, 48 s of speech)
0.0 "Never, ever, ever use Claude Code until you install these five plugins." · 4.3 "Number one is Playwright. Claude can't see your screen, so it guesses. This plugin gives it eyes and hands so that it clicks, tests, and fixes its own work." · 11.8 "Number two is OmniRoute. Hit your usage limit and you're dead in the water. This switches you to another model mid-task so that your session never stops." · 18.5 "Number three is Headroom. Every time you start a new Claude Code session, it reads everything you feed it, junk included, and you pay for all of it. So what this does is it strips out the noise first, so you get the same output in a much smaller bill." · 29.4 "Number four is Humanizer Skill. It's built from Wikipedia's guide to spotting AI writing, so it strips out all the AI tells and makes your writing sound like you." · 36.7 "And number five is the Marketing Skills Library by Corey Haynes. It's a library of over 30 marketing skills, like copywriting, SEO, ads, and email, so Claude can act like your whole marketing team." · 45.9 "Comment Claude and I'll DM you the full install list."

## The five projects (verified against the repos, 2026-12-07)
Playwright (Microsoft, `microsoft/playwright-mcp`) · OmniRoute (Diego Souza / Cheaper Inference, `cheaper-inference/OmniRoute`) · Headroom (`headroomlabs-ai/headroom`) · Humanizer (Siqi Chen, `blader/humanizer`) · Marketing Skills (Corey Haines, `coreyhaines31/marketingskills`). The reference never shows version numbers; it shows star badges only (Marketing Skills 61.6k at recording time; now 64.8k).

## Visual grammar of the reference (ideas only, nothing copied)
Five hanging traffic-light modules, red to green per tool; presenter avatar bottom; terminal window top; word-highlight captions; per-tool diagram (cursor over browser, bezier provider network with sinking-ship metaphor, red token-receipt shrinking, Wikipedia page with highlights, 16 to 53 skills counter, marketing cards); creator watermark and Instagram end card (NOT reproduced).

## Where the reference is inaccurate / what we do differently
- Calls all five "plugins": they are different types (MCP server, gateway, context-compression layer, agent skill, skills pack).
- "Over 30 marketing skills": the repo has 53 SKILL.md files today.
- "Corey Haynes": the author is Corey **Haines**.
- OmniRoute "never stops": fallback needs another healthy provider; provider limits/costs still apply.
- Headroom "much smaller bill": savings depend on payload (we measure; one case saved 0%).
- Comment-to-DM install list: we show install commands in the video, no comment gate.
- Our video: own Style 2 visual concept (five Blender-rendered capsule modules), measured numbers only.
