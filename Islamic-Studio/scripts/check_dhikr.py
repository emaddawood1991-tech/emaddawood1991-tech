#!/usr/bin/env python3
"""Check a rendered dhikr MP4 itself: counter changes and bead pulses must match the ticks.
Usage: check_dhikr.py <video.mp4> <episode.json>"""
import json, subprocess, sys
import numpy as np

video, ep = sys.argv[1], json.load(open(sys.argv[2]))
ticks = ep["props"]["ticks"]

def stream(x, y, w, h, fn):
    """Apply fn to each cropped frame without holding the video in memory."""
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-vf", f"format=rgb24,crop={w}:{h}:{x}:{y}", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    out = []
    while len(raw := proc.stdout.read(w * h * 3)) == w * h * 3:
        out.append(fn(np.frombuffer(raw, np.uint8).reshape(h, w, 3).astype(np.float32)))
    if proc.wait():
        raise SystemExit("ffmpeg failed")
    return out

# counter digits: bright pixels inside the dark disc
digits = np.packbits(np.array(stream(410, 905, 260, 135, lambda f: f.mean(axis=2) > 190)).reshape(-1, 135 * 260), axis=1)
changed = [f for f in range(61, len(digits)) if np.unpackbits(digits[f] ^ digits[f - 1]).sum() > 250]  # skip the fade-in
# pulse: warm glow and ring just above the central bead
warm = np.array(stream(505, 1186, 70, 30, lambda f: (f[..., 0] - f[..., 2]).mean()))
# multi-dhikr videos: the counter restarts at each item, so compare inside each item's window
items = ep["props"].get("items")
spans = [(i["start"] + 45, i["start"] + i["duration"] - 20) for i in items] if items else [(0, len(digits) - 20)]  # the last frames fade to black
on_tick = all([f for f in changed if a <= f < b] == [t for t in ticks if a <= t < b] for a, b in spans)
rise = [float(warm[t + 2:t + 11].max() - warm[t - 12:t - 2].mean()) for t in ticks]
quiet = [float(warm[t + 40:t + 50].max() - warm[t + 28:t + 38].mean()) for t, n in zip(ticks, ticks[1:]) if any(a <= t and n < b for a, b in spans)]
result = {"frames": len(digits), "ticks": len(ticks), "counterChanges": len(changed), "countersOnTick": on_tick and sum(a <= t < b for t in ticks for a, b in spans) == len(ticks),
          "pulsesDetected": sum(r > 12 for r in rise), "weakestPulse": round(min(rise), 1), "largestBetweenPulses": round(max(quiet), 1)}
result["passed"] = result["countersOnTick"] and result["pulsesDetected"] == len(ticks) and result["largestBetweenPulses"] < result["weakestPulse"]
print(json.dumps(result))
json.dump(result, open(video + ".dhikr.json", "w"))
