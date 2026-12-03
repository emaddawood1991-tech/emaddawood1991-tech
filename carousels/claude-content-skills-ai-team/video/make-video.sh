#!/usr/bin/env bash
# Rebuilds 01-intro-video.mp4 from the scene (run from the repo root).
# Needs: node + playwright, python3 + numpy, ffmpeg. Tools used instead of Remotion/Three.js/Blender (not installed here):
# deterministic HTML/CSS 3D scene (scene.template.html) captured frame by frame with Playwright, audio synthesised in audio.py.
set -euo pipefail
D=carousels/claude-content-skills-ai-team; W=${TMPDIR:-/tmp}/ccs-video; rm -rf "$W"; mkdir -p "$W/frames"
node .claude/skills/agentoon-carousel/scripts/video/capture-frames.mjs --scene $D/video/scene.template.html --out "$W/frames" --index 1 --total 9 --poster 6.9 $D/assets/poster.png
python3 $D/video/audio.py "$W/intro.wav"
mkdir -p $D/deliverables
ffmpeg -y -loglevel error -framerate 30 -i "$W/frames/f%04d.png" -i "$W/intro.wav" -c:v libx264 -preset slow -crf 15 -profile:v high -level 4.1 -pix_fmt yuv420p -r 30 -g 30 -movflags +faststart -c:a aac -b:a 160k -ar 48000 -ac 2 -t 8 $D/deliverables/01-intro-video.mp4
cp "$W/video-safe-area-report.json" $D/video/ 2>/dev/null || cp "$W/../video-safe-area-report.json" $D/video/ 2>/dev/null || true
