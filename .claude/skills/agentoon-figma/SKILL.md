---
name: agentoon-figma
description: >-
  Agentoon.ai Figma-to-Remotion workflow: design a reusable graphic (chip, card, title, dashboard tile) in Figma through the Figma MCP, read the real node values
  and screenshot back, and implement it as a frame-driven Remotion component with the same sizes, colours and text styles. Use when a video needs a designed
  component (investor card, technique label, lower third) or when the user supplies a Figma link. Type /agentoon-figma.
argument-hint: <component to design, or a Figma link>
---

# /agentoon-figma

Verified in this repo (2026-12-17): `whoami` returned the account, `create_new_file` created **"Agentoon V4 Showcase Components"** (file key `v4HThCv1RZhjr64D45hrUu`, design file), `use_figma` built two components, `get_screenshot` returned a PNG that was downloaded and viewed (`agentoon-video/remotion-fx/public/v4/figma-investor-card.png`).

## Workflow
1. `mcp__Figma__whoami` (plans; the seat here is Starter / "View" but file creation and `use_figma` writes worked). If it fails, say so; do not claim a Figma design.
2. Load the plugin skills first: `figma:figma-create-new-file`, `figma:figma-use` (mandatory before `use_figma`). `create_session` once per task, pass its `sessionId` on every file call.
3. Build the component with `use_figma` (Plugin API, plain JS, colours 0-1, auto-layout, `createComponent`). Return node IDs. Remove default fills from `createAutoLayout` frames (`fills = []`), a white fill appeared on first try.
4. `get_screenshot` (default returns a short-lived URL: `curl -f -L -o out.png "<url>"` works from this container), then LOOK at it before coding.
5. Implement in Remotion by copying the exact numbers (px, radius, stroke, font size/weight, hex) and cite the node id in a code comment. Frame-driven only: no CSS transitions.

## Components designed this way (code in `agentoon-video/remotion-fx/src/lib4/`)
| Figma node | Remotion component | Where used |
|---|---|---|
| `1:2` TechniqueChip (navy pill, lime 3 px stroke, dot + KIND + label) | `TechniqueChip` (`typography.tsx`) | every Showcase4 label |
| `1:6` InvestorCard (960x300, r24, navy, gold 3 px stroke, 220x244 media slot, name 44/800, role 28/600, figure 24/600) | `InvestorCard` (`finance.tsx`) | Showcase4 Style 4 (Al Maryah card) |

Tokens: navy `#101820`, graphite `#171A20`, gold `#C6A66B`, ivory `#EAE5DA`, green `#36B879`, red `#D74343`, lime `#B6F24A` (`lib4/tokens.ts`).

## Limits (say them)
- The MCP can create and edit files; exporting video from Figma is not used. Animation is authored in Remotion, not Figma.
- Screenshot URLs are short-lived (treat as secrets). A Figma link supplied by the user needs a node-specific URL for `get_design_context`.
- Template text in a Figma component must be replaced by real, sourced content before a deliverable.

## Verify before you claim it
- The Figma file URL opens and the node ids you cite exist (`get_metadata` with the file key).
- The screenshot you viewed matches the Remotion render side by side (sizes, colours, text).
- Placeholder text from the Figma template is replaced by real, sourced content in the video.
- Report which Figma tools actually ran; if the account is read-only, say so and stop claiming designs.
