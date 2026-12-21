#!/usr/bin/env bash
# Copy the Islamic skills to ~/.claude/skills. A differing same-name skill is backed up first.
set -euo pipefail
src="$(cd "$(dirname "$0")/../.." && pwd)/.claude/skills"
dest="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"
backup="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skill-backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$dest"
for s in "$src"/skill-islamic "$src"/islamic-* "$src"/andalus-*; do
  n=$(basename "$s")
  if [ -e "$dest/$n" ]; then
    diff -rq -x node_modules -x user "$s" "$dest/$n" >/dev/null 2>&1 && { echo "same  $n"; continue; }
    mkdir -p "$backup" && mv "$dest/$n" "$backup/$n" && echo "backup $n -> $backup"
  fi
  mkdir -p "$dest/$n"
  (cd "$s" && tar --exclude=node_modules --exclude=studio/public/user -cf - .) | (cd "$dest/$n" && tar -xf -)
  echo "installed $n"
done
