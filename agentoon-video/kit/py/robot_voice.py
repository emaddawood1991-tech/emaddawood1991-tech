#!/usr/bin/env python3
"""Agentoon robot voice (proposed 2026-12-19): open-source Chatterbox (MIT) zero-shot clone of the ElevenLabs "Michael - Genuine and Approachable"
voice (voice_id ljX1ZrXuDIIRVcmiVSyR), so no ElevenLabs credits are needed after the one-off 13 s reference take.
Reference: assets/style4/voices/robot-chatterbox-reference.wav (12.5 s cut from robot-michael-elevenlabs-source.mp3, generated once via the ElevenLabs connector).
Usage:  robot_voice.py lines.json outdir      lines.json = [{"id":"r01","text":"..."}, ...]
Setup/speed: same as dawoud_voice.py (Python 3.11 venv, chatterbox-tts, setuptools<81; CPU ~5x slower than real time). Output carries Chatterbox's inaudible Perth watermark."""
import json, sys, pathlib, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
HERE = pathlib.Path(__file__).resolve().parents[2]
REF = HERE / "assets/style4/voices/robot-chatterbox-reference.wav"
lines = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cpu")
for l in lines:
    w = m.generate(l["text"], audio_prompt_path=str(REF), exaggeration=0.45, cfg_weight=0.4)
    ta.save(str(out / f'{l["id"]}.wav'), w, m.sr); print(l["id"], round(w.shape[-1] / m.sr, 1), "s", flush=True)
