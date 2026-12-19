#!/usr/bin/env python3
"""Dawoud's own voice (approved 2026-12-19): open-source Chatterbox (MIT) zero-shot clone.
Reference: assets/style4/voices/dawoud-chatterbox-reference.wav (12 s of the owner's own recording).
Usage:  dawoud_voice.py lines.json outdir      lines.json = [{"id":"d01","text":"..."}, ...]
Setup (CPU, Python 3.11): uv venv --python 3.11 venv && uv pip install --python venv/bin/python chatterbox-tts "setuptools<81"
(torch comes from PyPI; download.pytorch.org is not needed). ~35 s per 7 s of audio on 4 CPU cores.
Output carries Chatterbox's inaudible Perth watermark. Never use a third party's voice as reference."""
import json, sys, pathlib, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
HERE = pathlib.Path(__file__).resolve().parents[2]
REF = HERE / "assets/style4/voices/dawoud-chatterbox-reference.wav"
lines = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cpu")
for l in lines:
    w = m.generate(l["text"], audio_prompt_path=str(REF), exaggeration=0.45, cfg_weight=0.4)
    ta.save(str(out / f'{l["id"]}.wav'), w, m.sr); print(l["id"], round(w.shape[-1] / m.sr, 1), "s", flush=True)
