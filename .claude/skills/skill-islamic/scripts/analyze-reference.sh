#!/usr/bin/env bash
# Usage: analyze-reference.sh <video|audio> [outdir] : facts, contact sheet, palette, audio track.
set -euo pipefail
in="$1"; out="${2:-reference-analysis}"; mkdir -p "$out"
ffprobe -v error -show_format -show_streams -of json "$in" > "$out/info.json"
has() { ffprobe -v error -select_streams "$1" -show_entries stream=index -of csv=p=0 "$in" | grep -q .; }
if has v; then
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
  ffmpeg -v error -y -i "$in" -vf "fps=12/$dur,scale=270:-2,tile=4x3" -frames:v 1 "$out/contact-sheet.jpg"
  ffmpeg -v error -y -i "$in" -vf "fps=1,scale=160:-2,palettegen=max_colors=8:reserve_transparent=0" -frames:v 1 "$out/palette.png"
fi
if has a; then ffmpeg -v error -y -i "$in" -vn -ac 1 -ar 16000 "$out/audio.wav"; fi
echo "Wrote $out/"
