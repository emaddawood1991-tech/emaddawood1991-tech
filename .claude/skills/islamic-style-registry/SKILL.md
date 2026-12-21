---
name: islamic-style-registry
description: Save and recall approved environments, animations, colours, fonts, voices and production decisions of Islamic Video Studio.
---

# Style registry

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Read `registry/style-registry.json` before designing.
2. Add entries with status `pending-review`; change to `approved` only when the user says so.
3. Never overwrite an approved entry: add a new version. Log decisions in `documentation/PROJECT_MEMORY.md`.

## Scripts
- `registry/style-registry.json`

## Reusable components
- `presets/`, `environments/*/preset.json`

## Input examples
- "Approve the moonlight look"

## Output requirements
- Each entry: id, status, date, files, note

## Quality control checklist
- [ ] JSON parses
- [ ] No unapproved item marked approved

## Error recovery
- Broken JSON: restore from git.
