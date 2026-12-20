#!/usr/bin/env python3
"""Speech-recognition check of generated voice lines (faster-whisper base.en, free, local). Usage: python asr_check.py   (edit E/paths) or import asr.load/asr.asr.
Setup: pip install faster-whisper (model from Hugging Face). Use it on the closing line BEFORE rendering: the brand name must come out as one word.
Limit: it hears text, not accent; the owner confirms the brand pronunciation by ear."""
import sys, wave, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8")
def load(path, ss=None, t=None):
    cmd = ["ffmpeg", "-v", "error", "-y"] + (["-ss", str(ss)] if ss else []) + ["-i", path] + (["-t", str(t)] if t else []) + ["-ac", "1", "-ar", "16000", "/tmp/_asr.wav"]
    subprocess.run(cmd, check=True); w = wave.open("/tmp/_asr.wav"); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
def asr(x, label):
    segs, _ = m.transcribe(x, language="en", beam_size=5); print(label, "->", " ".join(s.text.strip() for s in segs), flush=True)
if __name__ == "__main__":
    E = "/home/user/emaddawood1991-tech/agentoon-video/episodes/53-style4-claude-code-fitness-analysis/"
    asr(load(E + "audio/robot/l15.wav"), "robot line l15, raw TTS")
    asr(load(E + "out/Agentoon_Style04_EP53_Claude_Code_AI_Fitness_Analysis-PREVIEW.mp4", 73.8, 5.5), "final video, last 5.5 s")
