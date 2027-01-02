Real runs (Claude Code CLI 2.1.358, demo project NOTES.md, headless `claude -p`):
- context-before-VERBATIM.txt : `/context` output in a two-turn demo session (the long MCP tool table is cut from the video).
- compact-boundary-VERBATIM.json : fields of the real compact_boundary event from `/compact Keep project decisions, unfinished tasks and test results.` (trigger manual; pre/post tokens; duration).
Limits: a later `/context` in a separately resumed headless run is NOT comparable (each resumed run reloads deferred tool definitions: MCP tools 133.8k vs 122.4k), so it is not shown. `/clear` printed nothing in headless mode, so the video shows the documented behaviour, labelled.
