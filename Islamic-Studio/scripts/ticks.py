#!/usr/bin/env python3
"""Voice sync: one bead per spoken repetition. Usage: ticks.py <narration.wav> [--fps 30] [--expect N]
Prints a JSON list of frames (end of each utterance, split at pauses >= 0.35 s)."""
import json, re, subprocess, sys

def main():
    path = sys.argv[1]
    opt = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
    fps, expect = opt("--fps", 30), int(opt("--expect", 0))
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))
    log = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=n=-35dB:d=0.35", "-f", "null", "-"], capture_output=True, text=True).stderr
    silences = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)],
                        [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)] + [dur]))
    ends, cursor = [], 0.0
    for start, end in silences:
        if start - cursor > 0.25:
            ends.append(start)
        cursor = end
    if dur - cursor > 0.25:
        ends.append(dur)
    if expect and len(ends) != expect:
        sys.exit(f"found {len(ends)} utterances, expected {expect}: check the recording")
    print(json.dumps([round(t * fps) for t in ends]))

main()
