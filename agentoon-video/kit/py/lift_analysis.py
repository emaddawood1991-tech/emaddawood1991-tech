#!/usr/bin/env python3
"""Agentoon.ai lift analysis (Episode 53). Real computer-vision measurements from one side-view clip.

Pipeline: video -> MediaPipe Pose Landmarker (33 body landmarks per frame) -> OpenCV/NumPy measurements -> JSON + annotated MP4 + report.
Usage:  lift_analysis.py <clip.mp4> <outdir> [--model pose_landmarker_full.task] [--driver wrists|hips] [--height-cm 178]
Setup:  python -m pip install mediapipe opencv-python numpy ; FFmpeg on PATH ; on bare Linux also libegl1 libgles2 libgl1.
        Model: https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task
Honesty rules baked in:
  * Speeds are reported in BODY HEIGHTS per second (BH/s) from the person's own scale. Metres or cm appear ONLY if --height-cm is given,
    and are then labelled an estimate (about +/-10 %: pose landmarks are not a calibrated measuring system).
  * The "bar path" is the wrist midpoint (a proxy): the barbell itself is not detected.
  * Nothing here is a clinical or injury assessment; reps are compared with each other, not graded against a medical standard.
"""
import argparse, json, math, pathlib, subprocess
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

SEGS = [(11, 12), (11, 13), (13, 15), (12, 14), (14, 16), (11, 23), (12, 24), (23, 24), (23, 25), (25, 27), (24, 26), (26, 28), (27, 29), (29, 31), (28, 30), (30, 32)]
SIDES = {"left": dict(sh=11, el=13, wr=15, hip=23, kn=25, an=27), "right": dict(sh=12, el=14, wr=16, hip=24, kn=26, an=28)}


def track(path, model):
    opts = vision.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.VIDEO, num_poses=1)
    lm = vision.PoseLandmarker.create_from_options(opts)
    cap = cv2.VideoCapture(str(path)); fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    W, H = int(cap.get(3)), int(cap.get(4)); rows = []; n = 0
    while True:
        ok, fr = cap.read()
        if not ok: break
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        r = lm.detect_for_video(img, int(n * 1000 / fps)); n += 1
        rows.append(np.array([[p.x, p.y, p.z, p.visibility] for p in r.pose_landmarks[0]]) if r.pose_landmarks else None)
    cap.release()
    return rows, fps, W, H


def fill(rows):
    """(T,33,4) array; frames without a detection are linearly interpolated (and counted)."""
    T = len(rows); A = np.full((T, 33, 4), np.nan)
    for i, r in enumerate(rows):
        if r is not None: A[i] = r
    ok = ~np.isnan(A[:, 0, 0]); idx = np.arange(T)
    for j in range(33):
        for c in range(4): A[:, j, c] = np.interp(idx, idx[ok], A[ok, j, c])
    return A, int(ok.sum())


def smooth(x, k=5):
    p = np.pad(x, (k // 2, k // 2), mode="edge"); return np.convolve(p, np.ones(k) / k, mode="valid")


def ang(a, b, c):
    v1, v2 = a - b, c - b
    return math.degrees(math.acos(max(-1, min(1, float(v1 @ v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)))))


def peaks(sig, fps, min_gap_s=0.8, prom_frac=0.35):
    rng = np.percentile(sig, 95) - np.percentile(sig, 5); cand = []
    for i in range(1, len(sig) - 1):
        if sig[i] >= sig[i - 1] and sig[i] > sig[i + 1]:
            l = i
            while l > 0 and sig[l] <= sig[i]: l -= 1
            r = i
            while r < len(sig) - 1 and sig[r] <= sig[i]: r += 1
            prom = sig[i] - max(sig[l:i + 1].min(), sig[i:r + 1].min())
            if prom >= prom_frac * rng: cand.append((i, prom))
    keep = []
    for i, p in sorted(cand, key=lambda t: -t[1]):
        if all(abs(i - k) >= min_gap_s * fps for k in keep): keep.append(i)
    return sorted(keep)


def analyze(A, ndet, fps, W, H, driver="wrists", height_cm=None, source="clip"):
    """All measurements from a (T,33,4) landmark array. Used for real clips AND for the labelled demo data, so both go through identical math."""
    T = len(A); t = np.arange(T) / fps
    P = A[:, :, :2] * np.array([W, H])                                     # pixel coordinates
    vis = {s: np.mean([A[:, v, 3].mean() for v in d.values()]) for s, d in SIDES.items()}; side = max(vis, key=vis.get); S = SIDES[side]
    wr = (P[:, 15] + P[:, 16]) / 2; wr = np.stack([smooth(wr[:, 0]), smooth(wr[:, 1])], 1)    # bar-path proxy
    body_px = float(np.median(P[:, S["an"], 1] - P[:, 0, 1]))                                    # nose-to-ankle, pixels (approximate body height)
    elbow = np.array([ang(P[i, S["sh"]], P[i, S["el"]], P[i, S["wr"]]) for i in range(T)])
    knee = np.array([ang(P[i, S["hip"]], P[i, S["kn"]], P[i, S["an"]]) for i in range(T)])
    d = P[:, S["sh"]] - P[:, S["hip"]]; lean = np.degrees(np.arctan2(np.abs(d[:, 0]), -d[:, 1]))  # torso from vertical
    elbow, knee, lean = smooth(elbow), smooth(knee), smooth(lean)
    drv = -wr[:, 1] if driver == "wrists" else -smooth(P[:, S["hip"], 1])                        # higher on screen = larger
    spd = np.gradient(smooth(-wr[:, 1]), 1 / fps) / body_px                                        # BH/s, upward positive
    pk = peaks(smooth(drv, 7), fps); reps = []
    for n, p in enumerate(pk):
        lo = pk[n - 1] if n else 0; hi = pk[n + 1] if n + 1 < len(pk) else T - 1
        s0 = lo + int(np.argmin(drv[lo:p + 1]))
        thr = drv[s0] + 0.12 * (drv[p] - drv[s0]); back = np.where(drv[p:hi + 1] <= thr)[0]       # rep ends when the bar is back near its start height,
        e0 = p + (int(back[0]) if len(back) else int(np.argmin(drv[p:hi + 1])))                    # so it never swallows the NEXT rep's dip
        sl = slice(s0, e0 + 1); path = float(np.sum(np.linalg.norm(np.diff(wr[sl], axis=0), axis=1)))
        reps.append(dict(rep=n + 1, t_start=round(t[s0], 2), t_peak=round(t[p], 2), t_end=round(t[e0], 2), up_s=round(t[p] - t[s0], 2), down_s=round(t[e0] - t[p], 2),
                         elbow_max_deg=round(float(elbow[sl].max()), 1), elbow_min_deg=round(float(elbow[sl].min()), 1), knee_min_deg=round(float(knee[sl].min()), 1),
                         torso_lean_max_deg=round(float(lean[sl].max()), 1), rise_BH=round(float((drv[p] - drv[s0]) / body_px), 3),
                         path_px=round(path), peak_up_speed_BHs=round(float(spd[sl].max()), 2), frames=[int(s0), int(p), int(e0)]))
    cal = None
    if height_cm: cal = dict(cm_per_px=round(height_cm * 0.92 / body_px, 4), note="ESTIMATE (+/-10 %): assumes nose-to-ankle is about 92 % of standing height; landmarks are not a calibrated measuring system")
    m = dict(source=source, fps=fps, frames=T, size=[W, H], detected_frames=ndet, detection_rate=round(ndet / T, 3), side_used=side,
             driver=driver, body_height_px=round(body_px), scale="body heights (BH) per second unless calibration is present", calibration=cal, reps=reps,
             speed_drop_first_to_last_pct=(round(100 * (1 - reps[-1]["peak_up_speed_BHs"] / reps[0]["peak_up_speed_BHs"]), 1) if len(reps) > 1 and reps[0]["peak_up_speed_BHs"] > 0 else None),
             caveats=["bar path = wrist midpoint (proxy); the barbell is not detected", "comparison between reps only; not a clinical assessment or injury diagnosis", "interpolated frames: %d" % (T - ndet)])
    rep_of = np.zeros(T, int)
    for r in reps: rep_of[r["frames"][0]:r["frames"][2] + 1] = r["rep"]
    series = dict(fps=fps, t=[round(x, 3) for x in t], elbow=[round(x, 1) for x in elbow], knee=[round(x, 1) for x in knee], lean=[round(x, 1) for x in lean],
                  wrist_xy=[[round(x / W, 4), round(y / H, 4)] for x, y in wr], speed_BHs=[round(float(x), 3) for x in spd], rep=rep_of.tolist())
    return m, series, dict(P=P, wr=wr, elbow=elbow, knee=knee, lean=lean, rep_of=rep_of, side=side)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("out")
    ap.add_argument("--model", default="pose_landmarker_full.task"); ap.add_argument("--driver", default="wrists", choices=["wrists", "hips"])
    ap.add_argument("--height-cm", type=float, default=None); a = ap.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    rows, fps, W, H = track(a.video, a.model); A, ndet = fill(rows); T = len(A)
    m, series, X = analyze(A, ndet, fps, W, H, a.driver, a.height_cm, pathlib.Path(a.video).name)
    P, wr, elbow, knee, lean, rep_of, side, reps, cal = X["P"], X["wr"], X["elbow"], X["knee"], X["lean"], X["rep_of"], X["side"], m["reps"], m["calibration"]
    (out / "metrics.json").write_text(json.dumps(m, indent=1)); (out / "series.json").write_text(json.dumps(series))
    (out / "landmarks.json").write_text(json.dumps(dict(fps=fps, size=[W, H], frames=[[[round(float(c), 4) for c in lmk] for lmk in fr] for fr in A])))
    # annotated MP4 (analysis proof; the episode itself is composed in Remotion from series.json / landmarks.json)
    cap = cv2.VideoCapture(str(a.video)); tmp = out / "_raw.mp4"; vw = cv2.VideoWriter(str(tmp), cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H)); i = 0
    while True:
        ok, fr = cap.read()
        if not ok or i >= T: break
        for u, v in SEGS: cv2.line(fr, tuple(P[i, u].astype(int)), tuple(P[i, v].astype(int)), (60, 235, 120), 3)
        for j in range(i, max(0, i - 45), -1): cv2.circle(fr, tuple(wr[j].astype(int)), 2, (30, 140, 255), -1)
        cv2.putText(fr, "rep %d | elbow %d | knee %d | lean %d" % (rep_of[i], elbow[i], knee[i], lean[i]), (14, 34), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2); vw.write(fr); i += 1
    vw.release(); subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(tmp), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", str(out / "annotated.mp4")], check=True); tmp.unlink()
    lines = ["# Lift analysis report (for qualified coach review)", "", "Clip: %s | %d frames @ %.0f fps | pose detected in %.0f %% of frames | side used: %s" % (m["source"], T, fps, 100 * m["detection_rate"], side), "",
             "| Rep | Time (s) | Up / Down (s) | Elbow max (deg) | Knee min (deg) | Torso lean max (deg) | Peak up speed (BH/s) |", "|---|---|---|---|---|---|---|"]
    lines += ["| %d | %.2f-%.2f | %.2f / %.2f | %.1f | %.1f | %.1f | %.2f |" % (r["rep"], r["t_start"], r["t_end"], r["up_s"], r["down_s"], r["elbow_max_deg"], r["knee_min_deg"], r["torso_lean_max_deg"], r["peak_up_speed_BHs"]) for r in reps]
    lines += ["", "Caveats: " + "; ".join(m["caveats"]), "Scale: " + m["scale"] + (" | " + cal["note"] if cal else "")]
    (out / "report.md").write_text("\n".join(lines)); print(json.dumps({k: m[k] for k in ("frames", "detection_rate", "side_used", "speed_drop_first_to_last_pct")}), "reps:", len(reps))


if __name__ == "__main__":
    main()
