#!/usr/bin/env bash
# Copies this skill to ~/.claude/skills without overwriting anything.
set -euo pipefail
src="$(cd "$(dirname "$0")/.." && pwd)"
dest="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/skill-islamic"
if [ -e "$dest" ]; then echo "$dest already exists; left untouched."; exit 0; fi
mkdir -p "$dest"
(cd "$src" && tar --exclude=node_modules --exclude=studio/public/user -cf - .) | (cd "$dest" && tar -xf -)
bash "$dest/scripts/setup.sh"
echo "Installed to $dest"
