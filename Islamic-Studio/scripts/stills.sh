#!/usr/bin/env bash
# Usage: stills.sh <frame> <outdir> <compositionId>...
set -euo pipefail
cd "$(dirname "$0")/.."
frame=$1; out=$2; shift 2; mkdir -p "$out"
for id in "$@"; do node scripts/render.mjs "$id" --still "$frame" --out "$out/$id.png"; done
