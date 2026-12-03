# Sources & fact-check log — 55 Claude Content Skills → "50+" (checked 3 Dec 2026)

## Not inspected / not possible
- **Reference video `1000292820.mp4` and the eight reference images were NOT inspected.** No upload reached this session (nothing under /mnt/attach, no such file on disk). The video was built from your written brief only. If you attach them, I can compare pacing and information hierarchy.
- ootto.ai / www.ootto.ai are unreachable from here (DNS). Ootto's blog and the "30 Claude skills" article were not opened. GitHub's web pages and API are also blocked for this repo; all facts come from raw files at `raw.githubusercontent.com/Ootto-AI/claude-content-skills/HEAD/…` (README, `.claude-plugin/*.json`, `install.sh`, `LICENSE`, `skills/*/SKILL.md`).
- Nothing was installed (no plugin, no `install.sh`, no `npx`). Commands on slide 2 are quoted from the README, not run.
- Instagram upload behaviour was not tested (no posting).

## The skill count ("55") — NOT verified, so the post says "50+"
| Evidence | Count |
|---|---|
| README tables link to distinct `skills/<name>/SKILL.md` pages | 37 |
| README prose: "30 Instagram skills" + a 15-row team table | (overlapping lists) |
| `plugin.json` / `marketplace.json` description | "13 free Claude skills" (outdated vs repo) |
| SKILL.md files I could fetch by following skill names referenced inside the repo (crawl + a few guesses) | **53** (list in `verified-links.md`) |
GitHub's directory listing is blocked, so I cannot count the folders. 53 are confirmed to exist, 55 is plausible but unconfirmed. **Slide 2, the video hook and the caption therefore say "50+".** If you can confirm 55 from the repo's `skills/` folder, change the text in `video/scene.template.html` (`#t1`), `carousel.json` (slide 2) and `caption.md`, then rebuild.

## Six skill names — all six exist exactly as written
cross-platform-reformatter · caption-and-hashtags · hashtag-keyword-research · cover-thumbnail-brief · best-time-scheduler · cross-platform-distribution (SKILL.md fetched for each; the last is not in the README tables but exists).

## What each skill actually produces (from its SKILL.md)
| Skill | Verified behaviour | Where the slide goes beyond it |
|---|---|---|
| cross-platform-reformatter | Reshapes one Instagram reel into a TikTok and a YouTube Short: per-platform hook rewrite, length changes, on-screen caption changes, CTA swap (resource to description on YouTube), Shorts title/description/tags, watermark check | Slide 3 shows Instagram as the "original"; the skill itself outputs TikTok + Shorts versions |
| caption-and-hashtags | Caption (strong first line, 2–4 lines, one CTA), 12–15 tiered hashtags (broad 1M+, mid 100k–1M, niche <100k) placed in the first comment, first comment with a question, alt text | Slide 4 sample caption/tags are **illustrative** |
| hashtag-keyword-research | Caption keywords (captions are indexed), spoken keyword (transcripts indexed), tiered hashtags (2–3 broad, 5–7 mid, 5–8 niche), core vs rotating set, tags to avoid, the search phrase to win. Honesty note: relevance beats volume | "Audience intent" is not a named output, so it is not claimed. No reach/ranking promises |
| cover-thumbnail-brief | 3 ranked cover-text options (3–5 words), visual brief (subject, contrast), safe area (top ~12%, bottom ~20%), grid fit vs last 8 covers, 150px legibility test | The three cover mock-ups on slide 6 are **illustrative** designs, not skill output |
| best-time-scheduler | Uses the insights you paste; without data it must label a starting hypothesis as a hypothesis; weekly cadence, slot roles, test plan | Calendar on slide 7 is **example data**. No live Instagram access |
| cross-platform-distribution | For an **approved** campaign/asset: lock the source, assign each channel a role, adapt the mechanism not the claim, sequence and measure. Does not post, schedule a calendar, or invent strategy; use campaign-brief first | The skill's own examples are LinkedIn/X. Instagram saves/shares, TikTok discovery and YouTube search/retention on slide 8 are **illustrative example roles** |

## Installation (README)
- Plugin marketplace (recommended): `/plugin marketplace add Ootto-AI/claude-content-skills` then `/plugin install claude-content-skills@ootto-content-skills`.
- Manual (macOS/Linux): `git clone --depth 1 https://github.com/Ootto-AI/claude-content-skills.git` then `bash claude-content-skills/install.sh` — the script copies every `skills/*` folder into `~/.claude/skills/` (read, not run). README: restart Claude Code afterwards.
- **`npx skills add ootto-ai/claude-content-skills` is NOT documented in this repo**, so it is not shown. (The `skills` CLI exists, but I could not verify it for this repo.)
- Plugin metadata says "13 skills"; whether `/plugin install` exposes all of `skills/` was not verified. "One install" is therefore backed by `install.sh` (copies all folders).
- License: MIT. Repo URL (supplied) matches the README: github.com/Ootto-AI/claude-content-skills.

## Honesty notes
- Ootto sells a separate product (the "autopilot", demo CTA in the README). Not endorsed or shown; the README's "real results" figures are not used.
- Platform marks (Instagram, TikTok, YouTube) are simplified glyphs, not official artwork.
- All slide examples (captions, hashtags, calendar, covers, search phrase, roles) are illustrative and labelled.
- The video's panels show placeholder bars, not real generated content. No performance claims.
