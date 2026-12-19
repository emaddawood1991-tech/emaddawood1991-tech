#!/usr/bin/env python3
"""Dawoud studio-voice processing (PROPOSED 2026-12-19; not the default until the owner approves a sample).

Takes a raw Chatterbox narration of Dawoud (the owner's own voice) and writes three loudness-matched versions:
  A_original   no tonal processing (only 24->48 kHz resample and one linear gain to the matched loudness)
  B_studio     natural, clean, professional
  C_broadcast  slightly warmer and denser, for documentary narration
No pitch shifting, no time stretching, no formant change: the voice identity, accent and pitch are untouched by construction.

Usage (needs numpy + scipy, e.g. the Chatterbox venv):  dawoud_studio.py <raw.wav> <outdir> [--target -18]
Every chain step is an ffmpeg built-in filter (free, local). Metrics are measured from the files, not assumed.
"""
import sys, re, json, subprocess, pathlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft

TARGET_LUFS = -18.0          # matched playback loudness for the comparison (raw peaks fit without any limiting)
CEIL = 0.84                  # -1.5 dBFS sample-peak ceiling for the safety limiter

# Chain building blocks. Values come from the measurement of the raw take (see README of the sample pack):
#   dark/boxy: 200-400 Hz holds ~20 % of the energy, 2-5 kHz only ~0.4 %; 72 samples at full scale; quiet floor already below -45 dBFS.
PRE = ["adeclip", "highpass=f=70:poles=2"]                      # repair the full-scale samples, remove sub-bass rumble
DENOISE = ["afftdn=nr=6:nf=-50:tn=0"]                            # very light: the take is already clean (floor below -45 dBFS)
PRESETS = {
    "B_studio": PRE + DENOISE + [
        "equalizer=f=300:t=q:w=1.0:g=-2.5",                      # take the box out of the low mids
        "equalizer=f=3000:t=q:w=0.9:g=3",                        # presence / intelligibility
        "deesser=i=0.3:m=0.5:f=0.5",                             # guard the sibilants after the presence lift
        "acompressor=threshold=0.1:ratio=2:attack=20:release=250:makeup=1.5",   # gentle, ~2:1
    ],
    "C_broadcast": PRE + DENOISE + [
        "bass=g=2.5:f=120:w=0.7",                                # warmth: the fundamental is thin in the raw take
        "equalizer=f=300:t=q:w=1.0:g=-2.5",
        "equalizer=f=3200:t=q:w=0.9:g=4",                        # a little more presence and authority
        "deesser=i=0.35:m=0.5:f=0.5",
        "acompressor=threshold=0.09:ratio=3:attack=12:release=200:makeup=2",   # denser, ~3:1
    ],
}


def ff(src, dst, af, sr=48000):
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", ",".join(["aresample=%d" % sr] + af),
           "-ac", "1", "-c:a", "pcm_s16le", str(dst)]
    subprocess.run(cmd, check=True)


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    blk = r[r.rfind("Summary:"):]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", blk).group(1))
    return {"I": g("I"), "LRA": g("LRA"), "TP": g("Peak")}


def spectrum(path):
    sr, x = wavfile.read(str(path)); x = x.astype(np.float64) / 32768.0
    f, _, Z = stft(x, sr, nperseg=2048, noverlap=1536); P = np.abs(Z) ** 2; tot = P.sum()
    band = lambda a, b: round(float(P[(f >= a) & (f < b)].sum() / tot * 100), 2)
    n = int(sr * 0.05); db = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + n] ** 2)) + 1e-9) for i in range(0, len(x) - n, n)])
    return {"dur_s": round(len(x) / sr, 2), "sample_peak_db": round(float(20 * np.log10(abs(x).max())), 2),
            "full_scale_samples": int((abs(x) >= 0.999).sum()), "crest_db": round(float(20 * np.log10(abs(x).max() / np.sqrt(np.mean(x ** 2)))), 1),
            "quiet_floor_p10_db": round(float(np.percentile(db, 10)), 1), "speech_p95_db": round(float(np.percentile(db, 95)), 1),
            "pct_energy_below_150Hz": band(0, 150), "pct_200_400Hz": band(200, 400), "pct_2_5kHz": band(2000, 5000),
            "pct_5_9kHz_sibilance": band(5000, 9000), "centroid_hz": round(float((P.sum(1) * f).sum() / tot))}


def match(src, dst, target, limit):
    """Apply one linear gain so integrated loudness == target (second pass corrects the small limiter/rounding error)."""
    cur = loudness(src)["I"]; gain = target - cur
    for _ in range(3):
        af = ["volume=%.3fdB" % gain] + (["alimiter=limit=%.3f:level=disabled:attack=5:release=60" % CEIL] if limit else [])
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", ",".join(af), "-c:a", "pcm_s16le", str(dst)], check=True)
        got = loudness(dst)["I"]
        if abs(got - target) < 0.15: break
        gain += target - got
    return gain


def main():
    raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    target = float(sys.argv[sys.argv.index("--target") + 1]) if "--target" in sys.argv else TARGET_LUFS
    tmp = out / "_tmp"; tmp.mkdir(exist_ok=True)
    versions = {"A_original": []}; versions.update(PRESETS)
    report = {"target_lufs": target, "chains": {"A_original": "aresample only (+ one gain)", **{k: v for k, v in PRESETS.items()}}, "files": {}}
    for name, chain in versions.items():
        t1 = tmp / (name + "_chain.wav"); ff(raw, t1, chain)
        fin = out / ("Dawoud_" + name + ".wav"); gain = match(t1, fin, target, limit=(name != "A_original"))
        mp3 = out / ("Dawoud_" + name + ".mp3")
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(fin), "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "48000", str(mp3)], check=True)
        report["files"][name] = {**loudness(fin), "gain_db": round(gain, 2), **spectrum(fin), "mp3_tp": loudness(mp3)["TP"]}
        print(name, json.dumps(report["files"][name]), flush=True)
    for p in tmp.glob("*"): p.unlink()
    tmp.rmdir()
    (out / "report.json").write_text(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
