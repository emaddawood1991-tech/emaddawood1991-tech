#!/usr/bin/env python3
"""Offline Arabic transcription for reference videos/narration (no paid API).
Usage: transcribe.py <media> <outdir>   -> transcript-asr.txt, ctc-tokens.json
Models (sherpa-onnx GitHub releases, about 1.4 GB, cached in .cache/asr):
Whisper large-v3 for the words, Omnilingual CTC for character timing."""
import json, subprocess, sys, tarfile, urllib.request, wave
from pathlib import Path
import numpy as np

try:
    import sherpa_onnx as so
except ImportError:
    sys.exit("pip install sherpa-onnx")

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache/asr"
BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models"
WHISPER = "sherpa-onnx-whisper-large-v3"
CTC = "sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12"

def model(name):
    d = CACHE / name
    if not d.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        f = CACHE / f"{name}.tar.bz2"
        urllib.request.urlretrieve(f"{BASE}/{name}.tar.bz2", f)
        with tarfile.open(f) as t:
            t.extractall(CACHE, filter="data")
        f.unlink()
    return d

def cuts(x, sr, lo, hi):
    """Split at the quietest point between lo and hi seconds."""
    rms = np.array([np.sqrt(np.mean(x[i:i + 480] ** 2)) for i in range(0, len(x) - 480, 160)])
    c, end = [0.0], len(x) / sr
    while end - c[-1] > hi:
        a, b = int((c[-1] + lo) * 100), int((c[-1] + hi) * 100)
        k = np.convolve(rms[a:b], np.ones(12) / 12, "same")
        c.append((a + int(np.argmin(k[6:-6])) + 6) / 100)
    return list(zip(c, c[1:] + [end]))

def main(media, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    wav = out / "asr16k.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", media, "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
    with wave.open(str(wav)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    wav.unlink()
    sr = 16000
    d = model(WHISPER)
    asr = so.OfflineRecognizer.from_whisper(encoder=str(d / "large-v3-encoder.int8.onnx"), decoder=str(d / "large-v3-decoder.int8.onnx"), tokens=str(d / "large-v3-tokens.txt"), language="ar", num_threads=3)
    lines = []
    for a, b in cuts(x, sr, 8, 25):
        s = asr.create_stream()
        s.set_option("max_tokens_per_second", "30"); s.set_option("max_context_tokens", "448")  # defaults truncate Arabic
        s.accept_waveform(sr, x[int(a * sr):int(b * sr)]); asr.decode_stream(s)
        lines.append(f"{a:6.2f} {b:6.2f} {s.result.text}")
    (out / "transcript-asr.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    d = model(CTC)
    ctc = so.OfflineRecognizer.from_omnilingual_asr_ctc(model=str(d / "model.int8.onnx"), tokens=str(d / "tokens.txt"))
    tokens = []
    for a, b in cuts(x, sr, 5, 10):
        s = ctc.create_stream(); s.accept_waveform(sr, x[int(a * sr):int(b * sr)]); ctc.decode_stream(s)
        tokens += [(t, round(a + ts, 3)) for t, ts in zip(s.result.tokens, s.result.timestamps)]
    (out / "ctc-tokens.json").write_text(json.dumps(tokens, ensure_ascii=False), encoding="utf-8")
    print("\n".join(lines))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
