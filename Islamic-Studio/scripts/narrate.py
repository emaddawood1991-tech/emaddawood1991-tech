#!/usr/bin/env python3
"""Arabic narration in the authorised Dawoud voice with Chatterbox Multilingual.
Usage: narrate.py --text "..." --out out.wav [--voice assets/audio/voices/dawoud.wav]
Only for hadith/lessons/dhikr narration. Never for Quran recitation."""
import os
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
import argparse, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--text", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--voice", default=str(ROOT / "assets/audio/voices/dawoud.wav"))
ap.add_argument("--exaggeration", type=float, default=0.4)
ap.add_argument("--cfg", type=float, default=0.4)
a = ap.parse_args()
if not Path(a.voice).exists():
    sys.exit(f"No voice reference at {a.voice}. Add a clean 10-30 s Arabic recording of the Dawoud voice.")
if any(ch in a.text for ch in "\u06d6\u06da\u06de\u06e9\u0671"):
    sys.exit("This looks like Quran text. Use an authorised human recitation instead.")
try:
    import torch, torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
except ImportError:
    sys.exit("Chatterbox not installed: run scripts/setup_voice.sh")
model = ChatterboxMultilingualTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu")
wav = model.generate(a.text, language_id="ar", audio_prompt_path=a.voice, exaggeration=a.exaggeration, cfg_weight=a.cfg)
torchaudio.save(a.out, wav, model.sr)
print(a.out)
