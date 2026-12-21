#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for c in node ffmpeg python3; do command -v $c >/dev/null || { echo "install $c first"; exit 1; }; done
python3 -c "import numpy" 2>/dev/null || pip install numpy
npm ci --no-fund --no-audit
[ -x /opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell ] || npx remotion browser ensure
node scripts/gen-fonts.mjs
echo "Studio ready."
