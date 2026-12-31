#!/usr/bin/env python3
"""Keep only the speaker: remove music or ambience under a talk (offline, no paid API).
Usage: voice_only.py <media> <out.wav>
Model: UVR-MDX-NET Voc_FT from the sherpa-onnx releases, cached in .cache/sep."""
import subprocess, sys, urllib.request, wave
from pathlib import Path
import numpy as np
import sherpa_onnx as so

MODEL = Path(__file__).resolve().parent.parent / ".cache/sep/UVR-MDX-NET-Voc_FT.onnx"
URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/source-separation-models/" + MODEL.name
SR = 44100

def main(media, out):
    if not MODEL.exists():
        MODEL.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(URL, MODEL)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", media, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    x = np.ascontiguousarray(np.frombuffer(raw, np.float32).reshape(-1, 2).T)
    cfg = so.OfflineSourceSeparationConfig(model=so.OfflineSourceSeparationModelConfig(
        uvr=so.OfflineSourceSeparationUvrModelConfig(model=str(MODEL)), num_threads=4))
    res = so.OfflineSourceSeparation(cfg).process(sample_rate=SR, samples=x)
    voice = np.stack([np.asarray(c) for c in res.stems[0].data], axis=1)
    pcm = (np.clip(voice, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(pcm.shape[1]); w.setsampwidth(2); w.setframerate(res.sample_rate)
        w.writeframes(pcm.tobytes())
    print(out, f"{len(pcm) / res.sample_rate:.2f}s")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
