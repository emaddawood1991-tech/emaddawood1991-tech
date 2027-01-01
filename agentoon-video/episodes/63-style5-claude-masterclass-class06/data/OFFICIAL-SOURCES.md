# OFFICIAL WEBSITES & REAL VISUAL ASSETS · Class 06 (read 1 Jan 2027, UTC)

| Source | URL | What was verified |
|---|---|---|
| Use skills in Claude (support) | https://support.claude.com/en/articles/12512180-use-skills-in-claude | Skills need code execution; Settings > Capabilities > "Code execution and file creation" (called "Create and edit files" in the updated Settings layout); new interface: Plugins (claude.ai/plugins) > Add > Upload plugin; older interface: Customize > Skills > + > + Create skill > Upload a skill; custom skills you upload are not visible to colleagues unless shared. |
| How to create custom skills (support) | https://support.claude.com/en/articles/12512198-how-to-create-custom-skills | Skill = a folder with a SKILL.md with YAML frontmatter `name` (<= 64 chars) and `description` (<= 1,024 chars); the ZIP must contain the skill folder as its root (not loose files); after upload enable it and test prompts that should trigger it. |
| Claude Code skills docs | https://code.claude.com/docs/en/skills | `.claude/skills/<name>/SKILL.md`; the folder name becomes the slash command `/<name>`; the `description` helps Claude decide when to load it; the body loads only when used. |
| Anthropic skills repo | https://github.com/anthropics/skills | Example skills and the open Agent Skills format (agentskills.io). Not used for any claim in the video. |
| Claude | https://claude.ai | Not recordable by this automated build (needs the owner's login). Screens that show claude.ai are RECREATED and labelled. |

Real runs made for this class (Claude Code CLI 2.1.358 on this build, saved in `resources/`):
- `brief-SKILL.md` = the exact SKILL.md from the brief; `claude-code-social-caption-VERBATIM.txt` = output of `/social-caption Create a caption about Claude Skills.`
- `claude-creation-run-VERBATIM.txt`, `generated-SKILL.md`, `generated-social-caption.zip` = the creation prompt from the brief run for real; `unzip -l` shows the skill folder at the ZIP root.
- `claude-code-use-my-skill-VERBATIM.txt` = the natural-language request "Use my social-caption skill ..." answered by the skill.
Limits: these are Claude Code CLI runs, not the claude.ai web interface. AI output can contain claims the user did not supply; always review it.
