# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Class 04 "Stop Using Claude Without Connectors" (repo episode 57)

Pages read **2026-12-22** (Firecrawl server-side fetch, `maxAge: 0`; full-page screenshots saved, then cropped). Real material is used only as cropped, labelled inserts with drawn-on highlights.

| # | Source | URL | What we use | Page status |
|---|---|---|---|---|
| 1 | Claude Help Center, "Use connectors to extend Claude's capabilities" | https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities | Browse the directory from a chat: "+" > hover Connectors > Manage connectors > "+" next to Connectors; connect from the directory (Connect/Install, follow authentication prompts); use in a chat ("+" > Connectors > toggle on); custom connectors: Add > Custom > Web > name > remote MCP server URL > authentication; "Claude inherits each person's permissions"; "Only connect services you trust". **REAL SCREENSHOT crops used** (chat steps, connect steps, use steps, custom steps). | "Updated this week" |
| 2 | Claude Help Center, "Use Google Workspace connectors" | https://support.claude.com/en/articles/10166901-use-google-workspace-connectors | Drive: Claude can change only files it created; sharing/moving/trashing others fails; by default (outside Auto mode) Claude asks for explicit approval before each action; responses include citations with links to the originals when available. **REAL SCREENSHOT crops used.** | "Updated this week" |
| 3 | Claude Help Center, "Get started with custom connectors using remote MCP" | https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp | MCP = open standard created by Anthropic; remote servers are reached from Anthropic's cloud (public internet, HTTPS port 443); free users limited to one custom connector; security guidance (only trusted servers, review permissions, prompt injections, monitor tool changes). **REAL SCREENSHOT crop used** (security list). | "Updated this week" |
| 4 | Claude connectors directory | https://claude.ai/connectors (redirects to https://claude.ai/directory) and the pages /directory/google-drive-drivemcp, /gmail-gmailmcp, /google-calendar-calendarmcp, /slack, /notion | Confirms the five connectors are listed today: Google Drive, Gmail, Google Calendar ("Connector by Google"), Slack ("by Slack"), Notion ("by Notion"). Official logos are the ones shown on these real pages (cropped from the screenshots). Drive page: Sign-in required, connector URL shown, tools list (search, read, upload, share, trash...). **REAL SCREENSHOT crops used.** | public, logged-out pages |
| 5 | claude.ai (app), claude.ai/customize/connectors | https://claude.ai/customize/connectors | **Not capturable here:** needs the owner's login. Real connecting, the Google authorization screen, the demo prompt and its response are MUST RECORD. | not reachable without login |
| 6 | Google / Slack / Notion sites (logo hosts) | drive.google.com, mail.google.com, calendar.google.com, slack.com, notion.com | Logos not downloaded from these hosts (the network proxy blocked ssl.gstatic.com, a.slack-edge.com and www.notion.com; no network setting was changed). The logos used are the ones displayed on the real claude.ai directory pages (source 4), plus the existing Claude mark `public/ep44/claude-mark.png` (matches the Claude mark in the directory header). | n/a |

Reference video (idea order only): https://www.youtube.com/watch?v=LqCPwQ1IcA4 (Iman Gadzhi). Scripts, examples and visuals are original.

## Claims in the narration and their status
| Line | Claim | Source | Status |
|---|---|---|---|
| l2 | Connectors let Claude reach apps such as Drive, Gmail, Calendar, Slack, Notion, using the permissions you grant | 1, 4 | VERIFIED |
| l3 | "+" > hover Connectors > Manage connectors; "+" next to Connectors; pick a connector; Connect; follow authentication steps | 1 | VERIFIED |
| l3b | In a chat: "+" > hover Connectors > toggle the service on | 1 | VERIFIED |
| l4 | Prompt asks for a summary with a link to the original and "do not modify any files"; check the cited source | 2 (citations with links when available) | VERIFIED guidance; the demo result itself is NOT shown |
| l4b | Claude can search and read files; it can only change files it created; other changes are made in Drive | 2 | VERIFIED |
| l5 | Same idea for Gmail, Calendar, Slack (example prompts) | 1, 2, 4 | VERIFIED capability; prompts are labelled EXAMPLE, NOT RUN |
| l6 | Custom connectors use MCP (open standard); Add > Custom > Web > official remote address > sign-in | 1, 3 | VERIFIED |
| l6b | Run from Anthropic's cloud so the server needs a public address; some need an account or API key; free plans: one custom connector | 3 (and 1) | VERIFIED |
| l7 | Connectors work with your permissions; by default Claude asks before sending or changing; review permissions, trusted servers only, verify | 1, 2, 3 | VERIFIED ("by default, outside Auto mode") |
| l8 | Class Five teaser | owner's brief | series order |

## Where the brief and the official pages differ (reported)
- Brief: "plus button > Connectors > Manage Connectors > browse the directory". Official wording: after Manage connectors, click the "+" next to Connectors to open the directory modal (included in the narration).
- Brief: "Open the source reference to confirm that the information matches". Cannot be shown for real (no connector session here); the video only says to check the cited source.
- Brief: "Capture the genuine Google authorization process / Claude's genuine response / Gmail, Calendar, Slack demonstrations": **not possible without the owner's accounts**; shown as labelled prompts, never as results.
- Claude Meetings, Cowork and other agent features are not mentioned.

## Deliberately NOT claimed
No "free" claim for any connector; no performance or time-saving numbers; no result of any connector is shown or invented; Auto mode is not promoted.

## MUST RECORD (for a FINAL; use a dedicated demonstration Google account and workspace, hide addresses and tokens)
1. claude.ai: "+" > Connectors > Manage connectors > Google Drive > Connect and the real Google authorization screen (stop before approving if no demo account).
2. A Drive document titled "Agentoon Demo Project Brief" (fictional objectives, deadlines, deliverables) and the exact prompt in a Claude chat with the Drive connector on; the real connector activity, the real answer and the opened source link.
3. Optional: Gmail / Calendar / Slack demos on authorized demo accounts; the custom connector form (Add > Custom > Web) without entering a real address or key.
