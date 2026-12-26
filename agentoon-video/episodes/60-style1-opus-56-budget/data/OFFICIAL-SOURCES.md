# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Episode 60 (Style 1 · Episode 08)
All pages read on 2026-12-26 (Firecrawl scrape of the live pages, `maxAge: 0`). Nothing below is from memory.

| Claim in the video | Source (exact URL) | What the page says |
|---|---|---|
| Released December 21, 2026 | https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6 · https://platform.claude.com/docs/en/models/opus-5-6/overview | Changelog "Generally available · Dec 21, 2026"; docs "Released December 21, 2026" |
| Opus 5.6 can work for hours with little steering; better at understanding charts, diagrams and 3D designs | changelog (above) | "Opus 5.6 can work for hours with little steering on complex jobs ... It's also better at understanding charts, diagrams, and 3D designs." |
| Sonnet 5.6 is built for everyday coding and professional work | changelog (above) | "Sonnet 5.6 is built for everyday coding and professional work, for high-volume tasks like fixing bugs, drafting reports, and filling in forms." |
| Better coding; vision and spatial awareness | https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6 | "two much more intelligent models for coding, analysis, and design"; "particular improvements in vision and spatial awareness" |
| Opus 5.6 API price $4 input / $20 output per million tokens | https://platform.claude.com/docs/en/models/opus-5-6/overview and the announcement ("Availability and features") | Input $4 / MTok, Output $20 / MTok; "priced the same as their predecessors" |
| Sonnet 5.6 API price $2 input / $10 output per million tokens | announcement + the docs "Compare models" table | "$2 / $10" |
| These are API token prices, not subscription prices | docs pricing section is labelled "Claude Platform" / API | shown on screen as "API TOKEN PRICES · NOT A MONTHLY SUBSCRIPTION" |
| `/model` lists Opus 5.6 and Sonnet 5.6 | LIVE capture of the real Claude Code v2.1.358 terminal UI, 2026-12-26 (`data/real/claude-code-model-picker.txt`) | Rows: Default (recommended) Sonnet 5.6, Opus 5.6, Sonnet 5.6, Fable 5.2, Haiku 5.5, Opus 4.5. Docs: https://code.claude.com/docs/en/model-config (aliases `opus` = Opus 5.6, `sonnet` = Sonnet 5.6 on the Anthropic API) |
| Real Opus 5.6 output for the scene-6 prompt | `claude -p` with `--model claude-opus-5-6` (Claude Code CLI v2.1.358) on 2026-12-26, `modelUsage` confirms `claude-opus-5-6` (`data/real/opus-5-6-output.md`, `run-summary-opus.json`) | Verbatim; three ideas shown by title and hook |

## Real visual assets used
- `data/real/changelog.png`: real screenshot (1600x900) of the official changelog entry, Claude logo and Anthropic hero image included (Firecrawl capture, 2026-12-26). The announcement page itself opens with an intro-video overlay, so its capture was not usable.
- Our own episode covers (EP40, EP43, EP47, EP53, EP54, WINDOWS-RUN-PART8) as the "thumbnails" moving through the pipeline.
- Claude mascot sprites and robot rig: approved Agentoon assets (not an official Anthropic production).

## Not used / limits (stated honestly)
- https://claude.ai: needs a logged-in account; not captured. The real Claude Code CLI/TUI was used instead.
- The announcement's own intro video was not reused.
- Fable 5.2 ($8/$40) and Haiku 5.5 appear only inside the verbatim `/model` text; the video does not discuss them.
- The CLI-reported dollar cost of the two test runs is NOT shown (it includes this environment's large system context, not the prompt alone).
- Reference video (`1000298137.mp4`, 45 s): used only to understand structure (new model drops, 50-videos gag, token-cost punchline, comment CTA). No footage, characters, voices, office or dialogue copied.
