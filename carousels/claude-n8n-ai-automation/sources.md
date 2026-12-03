# Fact-check log — Claude × n8n (checked 2026-12-03)
| Claim | Basis | Status |
|---|---|---|
| n8n has built-in instance-level MCP: Settings > Instance-level MCP > Enable MCP access (owner/admin) | docs.n8n.io/connect/connect-to-n8n-mcp-server.md | Verified (primary) |
| "Connect a client" dialog (n8n 2.33.0+), Server URL ends /mcp-server/http, OAuth recommended, API key alternative, per-client access revocable | same | Verified |
| Workflows are opt-in ("Available in MCP"); all connected clients see all enabled workflows | same | Verified |
| Cloud MCP clients need a publicly accessible n8n | same (Troubleshooting) | Verified |
| Claude Desktop: Settings > Connectors > Add custom connector > Remote MCP Server URL | docs.n8n.io/.../mcp-client-examples.md | Verified (n8n's wording) |
| Claude: add custom connector by URL; plans Free(1 custom connector)/Pro/Max/Ultra/Team/Enterprise; Team/Enterprise Owner adds; Claude connects from Anthropic infrastructure | claude.com/docs/connectors/custom/remote-mcp.md | Verified; menu wording differs ("Customize > Connectors > Add > Add custom connector") so slides say "menu names can vary" |
| MCP tools: search_nodes, get_node_types, validate_workflow, create_workflow_from_code, update_workflow, test_workflow (pin data), execute_workflow, publish_workflow, list_credentials (never returns secrets) | docs.n8n.io tools reference | Verified (not all shown on slides) |
| Node names Edit Fields (Set), Remove Duplicates | docs.n8n.io node pages | Verified |
| Node names Webhook, AI Agent, Google Sheets, Send Email | n8n UI knowledge; pages not fetched | Not page-verified; used as labels only |
| Any docs.n8n.io page is available as Markdown with `.md` | docs.n8n.io page banner | Verified |
| Claude Projects steps / "n8n Automation Architect" | user-provided brief; Claude Projects help page NOT inspected | Unverified labels, caveated on slide 4 |
| Nine reference screenshots from the brief | NOT inspected (not present in session) | Not used |
## Not done / limits
- No real Claude or n8n screenshots: both need authenticated sessions and docs images were not reusable. Every UI is labelled "Illustrative layout, not a screenshot". Send real screenshots and they can replace slides 3–5, 7–9.
- Claude mark = simplified glyph (not official). n8n logo = `assets/brand-n8n.png` from the n8n-io/n8n repo (official file; no endorsement implied).
- The video's "TEST PASSED" card is a concept animation, labelled; no workflow was actually run. No n8n/Claude account was touched.
- Remotion/Three.js/Blender not installed: HTML/CSS 3D scene + Playwright + ffmpeg, audio synthesised in numpy (original, no copyrighted music, no voice).
- Instagram/TikTok acceptance not tested; nothing was posted.
