#!/usr/bin/env python3
"""Check a rendered dhikr MP4 itself: counter changes and bead pulses must match the ticks.
Usage: check_dhikr.py <video.mp4> <episode.json>"""
import json, subprocess, sys
import numpy as np

video, ep = sys.argv[1], json.load(open(sys.argv[2]))
ticks = ep["props"]["ticks"]

def crop(x, y, w, h):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"crop={w}:{h}:{x}:{y},format=rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32)

# counter digits: bright pixels inside the dark disc
digits = crop(410, 905, 260, 135).mean(axis=3) > 190
changed = np.where((digits[1:] ^ digits[:-1]).sum(axis=(1, 2)) > 250)[0] + 1
changed = [int(f) for f in changed if f > 60]  # skip the fade-in
# pulse: warm glow and ring just above the central bead
patch = crop(505, 1186, 70, 30)
warm = (patch[..., 0] - patch[..., 2]).mean(axis=(1, 2))
rise = [float(warm[t + 2:t + 11].max() - warm[t - 12:t - 2].mean()) for t in ticks]
quiet = [float(warm[t + 40:t + 50].max() - warm[t + 28:t + 38].mean()) for t in ticks[:-1]]
result = {"frames": len(digits), "ticks": len(ticks), "counterChanges": len(changed), "countersOnTick": changed == ticks,
          "pulsesDetected": sum(r > 12 for r in rise), "weakestPulse": round(min(rise), 1), "largestBetweenPulses": round(max(quiet), 1)}
result["passed"] = result["countersOnTick"] and result["pulsesDetected"] == len(ticks) and result["largestBetweenPulses"] < result["weakestPulse"]
print(json.dumps(result))
json.dump(result, open(video + ".dhikr.json", "w"))
