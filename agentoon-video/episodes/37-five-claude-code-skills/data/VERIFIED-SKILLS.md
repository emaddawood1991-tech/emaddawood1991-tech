# EP37 · VERIFIED SKILLS (OFFICIAL WEBSITES & REAL VISUAL ASSETS)
Verified 2026-12-07 by shallow-cloning each repo (read-only) and reading README, LICENSE and SKILL files. Clones at `/home/user/<owner>/<repo>`.

## Reference analysis (ref/reference.mp4, 61 s, 9:16, creator @contentlab.cc)
Narration (faster-whisper, `data/reference-transcript.txt`): hook "Everyone tells you to install Claude skills, but if you are a complete beginner, you won't know which ones" → five skills, one line each, comment-for-links CTA.
Structure: 0-8 s network-graph "which skill?" hook with a "starter skills 0/5" counter → each skill activates a node (1/5…5/5) → per skill one concept visual (boardroom seats; notebook; 335 vs 10 lines of code; yesterday/today/tomorrow calendar; 84 DESIGN.md grid) → comment CTA. Presenter avatar bottom half; large word-highlight captions top.
Claims in the reference to re-verify, not reuse: "84 websites" (repo now lists **134**), "335 vs 10 lines" (reference figure only), Founder Skill "trained on Hormozi, Thiel, Jobs" (repo: three sub-agents applying their published frameworks, not trained models).
We do NOT copy: its presenter, branding, network-graph look, exact graphics.

## Resources
| # | Name | Official repo | Developer | License | Type | Verified install |
|---|---|---|---|---|---|---|
| 1 | Founder Skill | https://github.com/Jakeschincariol/founder-skill | Jake Schincariol | MIT | 11 Claude skills (`skills/founder-*`) + Python tools (3.8+, nothing to pip install) | README: `/plugin marketplace add Jakeschincariol/founder-skill` then `/plugin install founder-skill@founder-skill` (skills appear as `/founder-skill:founder-board`); or `git clone` and `cp -r founder-skill/skills/founder-* ~/.claude/skills/` for plain `/founder-board` |
| 2 | Napkin | https://github.com/blader/napkin | blader | MIT | single skill (`SKILL.md`, 3.2 KB) | README: `git clone https://github.com/blader/napkin.git ~/.claude/skills/napkin`; it keeps `.claude/napkin.md` in each repo |
| 3 | Ponytail | https://github.com/DietrichGebert/ponytail | Dietrich Gebert | MIT | plugin + skill (`skills/ponytail/SKILL.md`, 3.5 KB), hooks need Node on PATH | INSTALL.md: `/plugin marketplace add DietrichGebert/ponytail` then (separate prompt) `/plugin install ponytail@ponytail` |
| 4 | Claude-Mem | https://github.com/thedotmack/claude-mem | Alex Newman (thedotmack) | Apache-2.0 | plugin + local worker (Bun, SQLite, Chroma/uv) | README: `npx claude-mem install` or `/plugin` marketplace (`/plugin install claude-mem`). `npm install -g claude-mem` is SDK only, does not set up hooks |
| 5 | Awesome Design MD | https://github.com/VoltAgent/awesome-design-md | VoltAgent | MIT | collection of reference files (`design-md/<site>/DESIGN.md`), NOT a plugin | copy a `DESIGN.md` into your project root and tell the agent to build to it |

Napkin and Ponytail identification: the reference gives no repo URLs; matched by name + the reference's own descriptions ("notebook of its own mistakes"; "senior developer who only writes the code that's needed"). Ponytail README: "Makes your AI agent think like the laziest senior dev". Search also returned a duplicate `OllieKnight31/napkin` (0 stars, copy of blader's description), not used.

## Verified facts to use
- Founder Skill: `/founder-board` = three board members as sub-agents applying Offers (*$100M Offers*), Monopoly (*Zero to One*), Product (Isaacson's *Steve Jobs*); each scores, names what would kill the idea, and votes. Not real people, not endorsements.
- Napkin: logs agent mistakes, user corrections, preferences, what worked in `.claude/napkin.md`; read at session start. README says "by session 3-5 the behavior shift is significant" (author's claim, not guaranteed).
- Ponytail 5 README headline (author's benchmark: 39 tasks, Opus 5.5, 5 runs each): -53% code, -41% time, -26% cost, -45% tokens, 98% of risky logic with a test vs 68%. Author-reported; we run our own comparison.
- Claude-Mem: v17.2.5 per README badge; hooks hand tool activity to a local worker; SQLite at `~/.claude-mem/claude-mem.db`; `<private>` tags keep content out; installer offers optional sign-in, a 30-day-trial "observer" with a payment method, and Cloud Sync to cmem.ai. **Privacy/cost warning: choose local options; do not store secrets.** Requires Bun and uv (auto-installed).
- Awesome Design MD: badge and directory show **134** DESIGN.md folders (e.g. notion, linear.app, vercel, stripe, supabase). Each folder has `DESIGN.md` + `README.md`.

## Limits and honesty notes
- A real Claude Code chat session cannot be recorded in this cloud container; demos use real files from the repos, real sub-agent runs labelled as such, and local test apps. Anything else is on the MUST RECORD list.
- Claude-Mem is NOT installed here (installer involves account sign-in / optional paid trial / cloud sync, and needs a real Claude config). Its demo is the genuine repo/README plus a labelled concept timeline.
- Stars: record from the GitHub page at capture time; none are quoted yet.
