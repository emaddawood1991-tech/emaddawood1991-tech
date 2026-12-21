#!/usr/bin/env bash
# Installs renderer dependencies. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")/../studio"
command -v node >/dev/null || { echo "Install Node.js 18+ first"; exit 1; }
command -v ffmpeg >/dev/null || { echo "Install ffmpeg first"; exit 1; }
npm ci --no-fund --no-audit
[ -x /opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell ] || npx remotion browser ensure
echo "Renderer ready."
