#!/usr/bin/env bash
# Voice-lock guarded render: render_guarded.sh <episode dir> <CompId> <out.mp4> [extra remotion args]   (run from remotion-fx)
set -eu
python3 ../kit/py/verify_voices.py "$1" || { echo "VOICE CHECK FAILED - render blocked"; exit 1; }
exec npx remotion render src/index.ts "$2" "$3" --codec=h264 --pixel-format=yuv420p --crf=18 --concurrency=4 --gl=swangle "${@:4}"
