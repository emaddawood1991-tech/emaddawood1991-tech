#!/usr/bin/env bash
# Usage: sheet.sh <out.jpg> <columns> <cellWidth> <images...>
set -euo pipefail
out=$1; cols=$2; w=$3; shift 3
inputs=(); f=""; lay=""; i=0; h=0
IFS=x read -r iw ih < <(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=x "$1")
h=$(( w * ih / iw / 2 * 2 ))
for img in "$@"; do inputs+=(-i "$img"); f+="[$i]scale=$w:$h[s$i];"; lay+="$(( (i%cols)*w ))_$(( (i/cols)*h ))|"; i=$((i+1)); done
for ((k=0;k<i;k++)); do f+="[s$k]"; done
f+="xstack=inputs=$i:layout=${lay%|}:fill=black"
ffmpeg -v error -y "${inputs[@]}" -filter_complex "$f" -frames:v 1 -q:v 2 "$out"
