# Napkin Runbook

## Curation Rules
- Re-prioritize on every read.
- Keep recurring, high-value notes only.
- Max 10 items per category.
- Each item includes date + "Do instead".

## Execution & Validation (Highest Priority)
1. **[2026-12-07] Repo is tiny and has no tests or git**
   Do instead: verify new code with a quick `node -e` call; don't hunt for a test runner.

## Domain Behavior Guardrails
1. **[2026-12-07] Money is integer cents; never use floating point for prices**
   Do instead: store/pass cents as integers and use integer math (`Math.floor`, `%`); no `toFixed`, no float division.
2. **[2026-12-07] Shop prices display as `$12.50`**
   Do instead: reuse `formatPrice(cents)` from `src/money.js` instead of formatting inline.

## Shell & Command Reliability
1. **[2026-12-07] `package.json` has no `type` field, so CommonJS**
   Do instead: use `module.exports` / `require` in `src/` files, not ESM `export`.

## User Directives
1. **[2026-12-07] User wants minimal, short implementations**
   Do instead: keep new modules small; no extra options or abstractions unless asked.
