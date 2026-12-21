#!/usr/bin/env python3
"""Export QA. Usage: qa.py <video.mp4> [--wide] [--seconds N]. Writes <video>.qa.json."""
import json, re, subprocess, sys
def run(*a): return subprocess.run(a, capture_output=True, text=True)
path = sys.argv[1]
info = json.loads(run("ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", path).stdout)
v = next(s for s in info["streams"] if s["codec_type"] == "video")
audio = [s for s in info["streams"] if s["codec_type"] == "audio"]
want = (1920, 1080) if "--wide" in sys.argv else (1080, 1920)
checks = {"codec_h264": v["codec_name"] == "h264", "yuv420p": v["pix_fmt"] == "yuv420p", "size": (v["width"], v["height"]) == want, "fps30": v["r_frame_rate"] == "30/1"}
if "--seconds" in sys.argv:
    checks["frames"] = int(v["nb_read_frames"]) == round(float(sys.argv[sys.argv.index("--seconds") + 1]) * 30)
dec = run("ffmpeg", "-v", "error", "-i", path, "-f", "null", "-")
checks["decodes_cleanly"] = dec.returncode == 0 and not dec.stderr.strip()
log = run("ffmpeg", "-i", path, "-vf", "freezedetect=n=-60dB:d=1,blackdetect=d=1.5:pix_th=0.05", "-an", "-f", "null", "-").stderr
checks["no_frozen_video"] = "freeze_start" not in log
checks["no_long_black"] = "black_start" not in log
extra = {"frames": int(v["nb_read_frames"]), "duration": float(info["format"]["duration"]), "sizeMB": round(int(info["format"]["size"]) / 1e6, 2), "audioTracks": len(audio)}
if audio:
    m = run("ffmpeg", "-i", path, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-").stderr
    extra["lufs"] = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
    extra["truePeak"] = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m)[-1])
    checks["no_clipping"] = extra["truePeak"] <= -1.0
report = {"file": path.split("/")[-1], "passed": all(checks.values()), "checks": checks, **extra}
open(path + ".qa.json", "w").write(json.dumps(report, indent=2))
print(json.dumps(report))
sys.exit(0 if report["passed"] else 1)
