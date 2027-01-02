# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Class 08 (read 2 Jan 2027, UTC)
| Source | URL | What was verified |
|---|---|---|
| Claude Code: model configuration | https://code.claude.com/docs/en/model-config | Aliases and the docs' own descriptions: `haiku` = "the fast and efficient Haiku model for simple tasks"; `sonnet` = "suits lighter, well-scoped tasks"; `opus` = "the recommended starting point for most coding and other complex, multi-step work"; `fable` = "your hardest and longest-running tasks"; `opusplan` uses opus in plan mode then sonnet. `/model` switches the model. Aliases update over time. On-screen cards use exactly this wording; no speed, quality or price comparison is shown. |
| Claude Code: common workflows (Plan before editing) | https://code.claude.com/docs/en/common-workflows | "For changes you want to review first, switch to plan mode. Claude reads files and proposes a plan before starting the work." Started with `claude --permission-mode plan`. |
| Claude Code: manage sessions | https://code.claude.com/docs/en/sessions | `/clear`, `/compact`, `/context` (callbacks from Class 07; read 2 Jan 2027 for Class 07). |
| Usage limit best practices / How do usage and length limits work | https://support.claude.com/en/articles/9797557-usage-limit-best-practices · https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work | Tools and connectors are token-intensive; turn off what you do not need (read 2 Jan 2027 for Class 07). |
| Claude | https://claude.ai | Not recordable by this build (needs the owner's login). No claude.ai screen is shown in Class 08. |
| Course reference | https://youtu.be/LqCPwQ1IcA4 | Credited on screen in Class 01; scripts, examples and visuals are original. |

## Real runs made for this class (Claude Code CLI 2.1.358, headless `claude -p`, scratch project; files in `resources/`)
1. **Plan mode** (`--permission-mode plan`) with the exact prompt (`resources/prompt-VERBATIM.txt`): the plan text is `resources/plan-mode-output-VERBATIM.md`.
2. **Build** after the plan was approved (`--permission-mode acceptEdits`, no installs): `index.html`, `styles.css`, `app.js` (first build 135 + 493 + 508 lines). Summary: `resources/claude-code-build-result-VERBATIM.md`.
3. **Browser test** (Playwright + Chromium, `resources/test/test.js`): round 1 found one gap (no total for a filtered list; also one of my own test steps asserted the wrong row and was corrected); Claude Code then added a filtered-total box (`resources/claude-code-fix-result-VERBATIM.md`); final result 15 of 15 checks pass (`resources/test/results_final.json`, first round in `results_round1.json`).
4. Project files as delivered: `resources/expense-dashboard/`.
