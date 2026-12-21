#!/usr/bin/env bash
# Usage: mix.sh <video.mp4> <out.mp4> <ambience.wav> [narration.wav]
# Ambience only: -30 LUFS. With narration: voice at -16 LUFS, ambience well below it.
set -euo pipefail
v=$1; out=$2; amb=$3; voice=${4:-}
if [ -z "$voice" ]; then
  ffmpeg -v error -y -i "$v" -i "$amb" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-30:TP=-3:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest "$out"
else
  ffmpeg -v error -y -i "$v" -i "$amb" -i "$voice" -filter_complex \
    "[1:a]loudnorm=I=-36:TP=-6,aresample=48000[a];[2:a]highpass=f=70,afftdn=nf=-30,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[n];[a][n]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[m]" \
    -map 0:v -map "[m]" -c:v copy -c:a aac -b:a 192k -shortest "$out"
fi
