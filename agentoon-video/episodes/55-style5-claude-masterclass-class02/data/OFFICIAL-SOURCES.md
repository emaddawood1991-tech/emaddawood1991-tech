# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Class 02 "Pick the Right Model" (repo episode 55)

All pages read on **2026-12-21** (Firecrawl server-side fetch, `maxAge: 0`). Real screenshots are used only as cropped, labelled inserts with drawn-on highlights.

| # | Source | URL | What we use | Page date |
|---|---|---|---|---|
| 1 | Claude Academy, "Choosing a Claude model for work" | https://academy.claude.com/tutorials/choosing-a-claude-model-for-work | Four models: Fable, Opus, Sonnet, Haiku. "For most knowledge work, we recommend starting with Opus." "A more capable model is better at handling ambiguity, and at long tasks where one wrong step affects everything after it ... often in fewer turns." Model-menu one-liners (Fable "For your toughest challenges", Opus "For complex work and everyday tasks", Sonnet "Most efficient for simpler tasks"). Haiku: lightest usage, built mainly for developers, not recommended as a default (page text read, not shown as a screenshot). Fable on some plans runs on usage credits. **REAL SCREENSHOT used (guide scene + Opus scene).** | read 2026-12-21 |
| 2 | Claude Code Docs, "Model configuration" | https://code.claude.com/docs/en/model-config | `/model <alias\|name>` switches immediately; `/model` with no argument opens the picker; `claude --model`; aliases `default`, `best`, `fable`, `sonnet` ("suits lighter, well-scoped tasks"), `opus` ("the recommended starting point for most coding and other complex, multi-step work"), `haiku`, `opusplan`. **REAL SCREENSHOT used (Sonnet scene, alias table).** | read 2026-12-21 |
| 3 | Claude Help Center, "Change the model, effort, and thinking settings" | https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings | Model menu is next to the send button; changes apply from Claude's next response, at any point in a chat; effort levels Low / Medium / High / Extra high / Max; Low and Medium "stretch your usage further"; higher effort "uses more tokens, so you'll reach your usage limits faster". | modified 2026-12-21 |
| 4 | Claude Help Center, "Claude Fable models on your plan" | https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan | Max / Ultra / premium seats: Fable is part of the plan, up to 50% of weekly limits; Pro / standard seats: Fable runs on usage credits; API and usage-based Enterprise billed at API rates (separate from plan limits). | modified 2026-11-09 |

## Claims made in the narration and their status
| Line | Claim | Source | Status |
|---|---|---|---|
| l3 | Anthropic's guide lists four models: Fable, Opus, Sonnet, Haiku | 1 | VERIFIED |
| l4 | Haiku lightest/fastest; built mainly for developers; not recommended as a default | 1 (text) and 2 alias table ("fast and efficient Haiku for simple tasks") | VERIFIED |
| l5 | Sonnet is the efficient pick for simpler, well-scoped work, can stretch usage | 1, 2 | VERIFIED (wording: "can") |
| l6 | Start with Opus for most knowledge work; better with ambiguity; often fewer turns | 1, 2 | VERIFIED |
| l7 | Fable is the heaviest tier; on some plans it runs on usage credits | 1, 4 | VERIFIED |
| l8 | Fix a miss by sharpening the prompt, adjusting effort, or moving to a more capable model | 1 ("When the result misses the mark"), 3 | VERIFIED (advice, not a measured result) |
| l8b | Low/medium stretch usage; higher effort goes deeper and uses more | 3 | VERIFIED |
| l9 | Model picker next to the send button; `/model` in Claude Code; change applies from the next reply | 2, 3 | VERIFIED |
| l11 | Plan usage limits are not API pricing | 4 (API billed at API rates) | VERIFIED |

## Deliberately NOT claimed
- No token counts, costs, savings, usage percentages or benchmark numbers for any model (none are shown; the "usage left" bar and the email/code/graph examples are labelled ILLUSTRATION).
- No claim that any model is always best or guarantees correct answers ("VERIFY THE RESULT" is on screen).
- No Claude Code command output is shown; `/model sonnet` is typed on screen and labelled COMMAND SHOWN · NOT RUN HERE.
- The model-menu graphic is labelled RECREATED MENU; only its text comes from the official screenshot.

## Not in this video (MUST RECORD for a FINAL)
- A real screen recording of the Claude model menu (Opus selected, then Sonnet) and of `/model` in Claude Code.
- A real before/after of the same task on two models (owner's own account) if the owner wants a results demo.
