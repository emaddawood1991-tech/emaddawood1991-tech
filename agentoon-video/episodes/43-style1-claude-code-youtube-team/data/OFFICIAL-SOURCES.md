# OFFICIAL WEBSITES & REAL VISUAL ASSETS (Episode 43)
| Item | Source | Verified |
|---|---|---|
| Repository | https://github.com/Jakeschincariol/youtube-agent-skill (developer Jake Schincariol, MIT, 1 commit a2feb21, 2026-09-16) | cloned + page captured 2026-12-11 (9.6k stars / 2.6k forks at capture) |
| Eleven skills | README + `skills/` folder: yt-script, yt-package, yt-edit, yt-comment, yt-plan, yt-viral, yt-retention, yt-shorts, yt-seo, yt-chapters, yt-audit | `ls skills` = 11 |
| 21 hook formulas | `skills/yt-script/hooks.json` | python count = 21 |
| Install | README: ask Claude to install; or `git clone` then `cp -r youtube-agent-skill/skills/yt-* ~/.claude/skills/` (project: `.claude/skills/`); or `/plugin marketplace add Jakeschincariol/youtube-agent-skill` then `/plugin install youtube-agent` | copy + ls run in a scratch dir (data/real/install-ls.txt) |
| Free, no API key | README "Free, MIT, no signup, no API key, nothing to connect" | quoted |
| yt-edit | SKILL.md: edit decision list from transcript; does not touch media | deadair.py run (data/real/deadair.out.txt) |
| yt-plan | SKILL.md: a WEEK (one anchor, one cheap, three Shorts) | read |
| yt-viral | SKILL.md: works from collected.json (>=4 videos per channel), public listings, ranked vs channel median | read |
| hookscore | heuristic calibrated on 74 hooks, not a predictor (script docstring) | run on 4 hooks (data/real/hookscore.out.txt) |
| Screens | GitHub capture `data/real/gh_top.png`, verbatim tool output | real; everything else labelled |
| Cost claim ($151 / $3,411) | NOT in the repo; reference video claim | omitted, unverified |
| Claude mascot | Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production | approved assets reused |
Not recorded: genuine Claude Code sessions (no Claude Code UI capture was possible in this container); laptop typing is labelled CONCEPT.
