#!/usr/bin/env bash
# Render a long composition in chunks; rerun to carry on after an interruption.
# Usage: render-chunks.sh <compositionId> <props.json> <totalFrames> <workdir> <out.mp4> [chunkFrames]
set -euo pipefail
id=$1 props=$2 total=$3 dir=$4 out=$5 size=${6:-300}
cd "$(dirname "$0")/.."
mkdir -p "$dir"
: > "$dir/list.txt"
for ((a = 0; a < total; a += size)); do
  b=$((a + size - 1 < total - 1 ? a + size - 1 : total - 1))
  f=$dir/chunk-$(printf %06d "$a").mp4
  if [[ ! -f $f ]]; then
    node scripts/render.mjs "$id" --props "$props" --frames "$a-$b" --out "${f%.mp4}.part.mp4" > "$dir/render.log" 2>&1
    mv "${f%.mp4}.part.mp4" "$f"
    echo "done $a-$b $(date -u +%T)"
  fi
  echo "file '$(realpath "$f")'" >> "$dir/list.txt"
done
ffmpeg -v error -y -f concat -safe 0 -i "$dir/list.txt" -c copy "$out"
echo "joined $out"
