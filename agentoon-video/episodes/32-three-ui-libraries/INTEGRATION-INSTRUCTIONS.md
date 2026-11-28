# Actual integration instructions (verified 2026-11-28)
## Skiper UI (free component skiper40) — executed for real
1. Project: Next.js 14 + Tailwind 3 + `components.json` with `"registries": {"@skiper-ui": "https://skiper-ui.com/r/{name}.json"}` (showcase/).
2. `npx --yes shadcn@latest add @skiper-ui/skiper40 --yes` → writes `components/ui/skiper-ui/skiper40.tsx` (registry file https://skiper-ui.com/r/skiper40.json returned 200; free components need no key; the shadcn CLI also needs https://ui.shadcn.com to be reachable).
3. Claude Code (claude -p, Haiku) built `components/contact-links.tsx` from the component's animated-link primitives (`Link002`), inserted it below the hero/cards, fixed the `#contact` anchor, added reduced-motion classes and the required attribution line. `npm run build` passed. (Claude's two earlier attempts were blocked by sandbox network rules: data/cc/skiper40-run1-permission-blocked.jsonl, skiper40-run2-ui-shadcn-blocked.jsonl; the third run is data/cc/skiper40.jsonl.)
4. License text inside the file: free for personal/commercial use, attribution to Skiper UI required for the free version, none for Pro. Pro components (e.g. skiper32) install only with `SKIPER_LICENSE_KEY` and a Bearer header in components.json — not used.
## Animmaster Lib — purchase required (no files integrated)
Files are delivered after a one-time purchase via a Google Drive folder (Premium adds a Telegram channel for updates); 60% HTML/CSS/JS, 30% React, 10% Next.js. No npm install exists, so none is shown. Only the public previews on animmasterlib.dev were recorded.
## ThreeUI (Meng To, on 21st.dev) — documented, not executed
Page says: copy the prompt into Claude Code/Cursor/Lovable, copy the TSX, install through the shadcn CLI, or use the 21st MCP; the component's own source needs a free 21st.dev account (we have none). Only the public live previews were recorded.
## Demo checks (data/DEMO-CHECKS.json, local `next dev`, so timings are dev-mode numbers)
No horizontal scroll on desktop or 390 px mobile; one h1, lang=en, no images without alt; tab order reaches the new links; prefers-reduced-motion honored via `motion-reduce:` classes; text contrast ≥ 7:1.
## Vercel
Preview-style deployment of the showcase created with the Vercel MCP (free Hobby plan): see QC-REPORT.md for the URL/state. The deployed copy uses next 14.2.35 and framer-motion ^11 (the local copy installed framer-motion ^14.14.0, which the component does not import) and includes only the `Link002` link of skiper40.
