# human-writing skill — install and use (verified)
Source of truth: https://code.claude.com/docs/en/skills (checked 2026-12-10). A skill is a folder with `SKILL.md` (YAML frontmatter `name` + `description`, then instructions). The folder/`name` becomes the command.
**Project skill (this repo):** `.claude/skills/human-writing/SKILL.md` — loads for sessions in this repo.
**Personal (all projects on your machine):** copy the folder to `~/.claude/skills/human-writing/`.
**Use:** `/human-writing <paste your draft>` or just ask Claude to edit a draft naturally; the description lets Claude load it automatically.
**Not automatic everywhere:** a Claude Code skill does not appear in every Claude product. Cowork/cloud sessions load skills from your claude.ai account or from the repository.
**Verified in this session:** the file was created, Claude Code picked it up live, and `/human-writing` ran on the sample input (see data/REAL-TEST.md).
**Limits:** the checks come from Wikipedia:Signs_of_AI_writing. They are editing signals, not an AI detector, and the skill makes no promise to pass any detector.
