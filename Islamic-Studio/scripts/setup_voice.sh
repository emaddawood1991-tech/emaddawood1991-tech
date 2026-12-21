#!/usr/bin/env bash
# Chatterbox in an isolated venv. Needs pypi.org, download.pytorch.org and huggingface.co (model weights, several GB).
set -euo pipefail
cd "$(dirname "$0")/.."
PY=$(command -v python3.11 || command -v python3.12 || command -v python3)
"$PY" -m venv .cache/voice-venv
.cache/voice-venv/bin/pip install -q --upgrade pip
.cache/voice-venv/bin/pip install -q chatterbox-tts
echo "Run: .cache/voice-venv/bin/python scripts/narrate.py --text '...' --out out.wav"
