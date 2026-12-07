# Verified tools — checked 2026-12-07 against cloned repos (git clone), npm/PyPI registries and live github.com pages
| # | Tool | Type | Developer | Repo | Stars (live page) | Licence | Version checked | Needs |
|---|---|---|---|---|---|---|---|---|
| 1 | Playwright MCP | **MCP server** | Microsoft | github.com/microsoft/playwright-mcp | 40.6k | Apache-2.0 | npm `@playwright/mcp` 0.0.86 | Node 20+ |
| 2 | OmniRoute | **AI gateway / local proxy** (OpenAI-compatible, dashboard) | Diego Souza (Cheaper Inference) | github.com/cheaper-inference/OmniRoute | 92.7k | MIT | npm `omniroute` 3.8.55 (repo 3.8.56) | Node >=22.22.2 <23 or >=24 |
| 3 | Headroom | **Context-compression layer** (library, proxy, agent wrapper) | headroomlabs-ai | github.com/headroomlabs-ai/headroom | 81.7k | Apache-2.0 | PyPI `headroom-ai` 0.45.0 | Python >=3.11 |
| 4 | Humanizer | **Agent skill** (26 writing patterns, run as `/humanizer`) | Siqi Chen (blader) | github.com/blader/humanizer | 77.8k | MIT | SKILL.md version 4.0.0 | Claude Code >=2.1.142 for plugin route |
| 5 | Marketing Skills | **Skills pack** (53 skills) | Corey Haines | github.com/coreyhaines31/marketingskills | 64.8k | MIT | 53 SKILL.md files, repo head b985a4d | Claude Code / any agent via `npx skills` |

## Install / configure (copied from each README; only commands marked RAN were executed here, in isolated dirs, never touching ~/.claude)
1. Playwright MCP — `claude mcp add playwright npx @playwright/mcp@latest` (README form; `--` before npx is the usual CLI separator and also accepted). **Server RAN** (npm install in /tmp, real MCP session). `claude mcp add` itself: NOT run (would write the real Claude config).
2. OmniRoute — `npm install -g --ignore-scripts --include=optional omniroute` then `omniroute` (dashboard http://localhost:20128, API http://localhost:20128/v1). RAN as a local (non-global) npm install with `--ignore-scripts --include=optional`, isolated DATA_DIR and HOME. Point Claude Code at it: `omniroute configure claude` (writes ~/.claude/settings.json) or `omniroute run claude --model <provider/model>`: NOT run (would modify the real Claude config).
3. Headroom — `pip install headroom-ai` (library: `compress(messages, model=...)`, offline with HEADROOM_OFFLINE=1) or `uv tool install --python 3.13 "headroom-ai[all]"` then `headroom wrap claude`. Library RAN in an isolated venv. `headroom wrap claude`: NOT run.
4. Humanizer — Claude Code: `/plugin marketplace add blader/humanizer` then `/plugin install humanizer@humanizer`, run with `/humanizer`; older Claude Code: `npx skills add blader/humanizer --global --agent claude-code`. NOT run: the installer (`npx skills add`) was blocked by this sandbox's safety classifier; the real SKILL.md was read from the cloned repo.
5. Marketing Skills — `npx skills add coreyhaines31/marketingskills` (or `-a claude-code`, or `--skill cro copywriting`), or plugin: `/plugin marketplace add coreyhaines31/marketingskills` + `/plugin install marketing-skills`. NOT run (same reason); skill directory read from the clone.

## Claims we will NOT make
OmniRoute: no "unlimited free", no bypass of Claude subscription limits; free tiers are third-party tiers each provider sets, costs and limits still apply (README says so). Headroom: savings vary; we show our measured cases including 0%. Humanizer: README says it does not try to beat AI detectors and detectors still flag most output. Marketing Skills: no conversion numbers.

## Real measurements made for this episode
- Headroom 0.45.0 offline, tokens as counted by Headroom (tests/headroom_result.json): planted-FATAL server log 22,189 -> 252 (98.9%, FATAL + AUTH_SECRET kept); real `npm ls --all` 17,183 -> 17,183 (0%); real repo file-list JSON 34,348 -> 19,803 (42.4%).
- OmniRoute 3.8.55: combo `claude-pool` = [alpha/mock-a, beta/mock-b], strategy priority. CONTROLLED TEST with two local mock providers: A returns HTTP 429 "usage limit reached", B healthy. Request to model `claude-pool`: A tried once (429), response served by B; header `x-omniroute-fallback-attempts: 1`, `x-omniroute-decision: strategy=priority; provider=openai-compatible-chat-beta`; later requests skipped A. Dashboard Request Logs shows the 429 row and "healed" badge (captures/omni_logs.png).
- Playwright MCP 0.0.86 real stdio session: click Pricing -> console `TypeError: Cannot read properties of null (reading 'classList')`; fix (id `panel-pricing-plan` -> `panel-pricing`, tests/pw_fix.diff); retest: panel with `$4` visible, 0 console errors (tests/pw_mcp_session.json).
