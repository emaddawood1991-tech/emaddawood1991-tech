#!/usr/bin/env bash
# Rebuilds deliverables/01-cinematic-intro.mp4 from the scene (run from the repo root).
# Remotion / Three.js / Blender are not installed here: deterministic HTML/CSS 3D scene captured with Playwright, audio synthesised in numpy.
set -euo pipefail
D=carousels/claude-n8n-ai-automation; W=${TMPDIR:-/tmp}/n8n-video; rm -rf "$W"; mkdir -p "$W/frames" $D/deliverables
node .claude/skills/agentoon-carousel/scripts/video/capture-frames.mjs --scene $D/video/scene.template.html --out "$W/frames" --index 1 --total 10 --check-every 1 --poster 7.3 $D/assets/poster.png
python3 $D/video/audio.py "$D/video/intro-soundtrack.wav"
ffmpeg -y -loglevel error -framerate 30 -i "$W/frames/f%04d.png" -i $D/video/intro-soundtrack.wav -c:v libx264 -preset slow -crf 15 -profile:v high -level 4.1 -pix_fmt yuv420p -r 30 -g 30 -movflags +faststart -c:a aac -b:a 160k -ar 48000 -ac 2 -t 8 $D/deliverables/01-cinematic-intro.mp4
cp "$W/video-safe-area-report.json" $D/video/
# frame strip for review
python3 -I - "$W/frames" $D/video-frame-strip.png <<'PY'
import sys
from PIL import Image
d,o=sys.argv[1:3]; fr=[0,30,75,105,135,165,195,239]
w,h=270,338; s=Image.new('RGB',(w*8,h))
for i,f in enumerate(fr): s.paste(Image.open(f"{d}/f{f:04d}.png").resize((w,h)),(i*w,0))
s.save(o)
PY
