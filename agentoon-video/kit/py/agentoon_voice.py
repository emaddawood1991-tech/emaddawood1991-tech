#!/usr/bin/env python3
"""Unified Agentoon.ai voice generator (permanent, all four styles). Reads kit/voices/voices.json.
Usage:  agentoon_voice.py <robot|dawoud> lines.json outdir      lines.json = [{"id":"l1","text":"..."}, ...]
Local Chatterbox only (free, MIT, CPU ~5x slower than real time). Outputs outdir/<id>.wav (24 kHz) carrying Chatterbox's inaudible Perth watermark.
Setup: see kit/py/dawoud_voice.py header (Python 3.11 venv; chatterbox-tts; setuptools<81)."""
import json, sys, pathlib, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ROOT = pathlib.Path(__file__).resolve().parents[2]
reg = json.load(open(ROOT / "kit/voices/voices.json")); who = sys.argv[1]; v = reg["voices"][who]
lines = json.load(open(sys.argv[2])); out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cpu")
for l in lines:
    w = m.generate(l["text"], audio_prompt_path=str(ROOT / v["reference"]), exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"])
    ta.save(str(out / f'{l["id"]}.wav'), w, m.sr); print(who, l["id"], round(w.shape[-1] / m.sr, 1), "s", flush=True)
