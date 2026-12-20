# 7 Claude Code prompts: AI movement analysis from one workout video
Agentoon.ai | original prompts | for learning and coach support, NOT medical or clinical assessment

## Setup (once, in an isolated environment)
```bash
python -m venv lift-env && source lift-env/bin/activate        # Windows: lift-env\Scripts\activate
python -m pip install mediapipe opencv-python numpy
# FFmpeg must be on your PATH. Download the Pose Landmarker model (Google, Apache-2.0) from the official page:
# https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
```
Use a clip you own or have permission to use: one fixed camera, side-on, full body (feet included), 15-30 s, 3 or more reps.

## Shared rules (paste at the top of every prompt)
```text
You are helping me build a movement-analysis tool in Python (MediaPipe Pose Landmarker, OpenCV, NumPy, FFmpeg) in my current folder.
Rules: report only what you actually computed from the video; state units and the scale used; label every estimate; never invent numbers;
if a landmark is missing or low-visibility, say so instead of guessing; do not diagnose injuries or give medical advice; run the code and show me the real output.
```

## 1. Frame-by-frame body landmark tracking
```text
Write track.py. Read my video with OpenCV, run MediaPipe Pose Landmarker on every frame, and save all 33 landmarks (x, y, z, visibility) per frame with timestamps to landmarks.json.
Print how many frames had a detection, how many were interpolated, and the average visibility of shoulders, hips, knees and ankles. Warn me if the feet leave the frame.
```

## 2. Exercise repetition detection
```text
Using landmarks.json, detect repetitions. Pick the driving signal from the movement (wrist height for presses, hip height for squats), smooth it lightly, and find peaks with a minimum prominence and minimum spacing.
Output each rep's start, top and end time. Plot the signal with the detected reps marked and show me the plot so I can check the count myself.
```

## 3. Joint angles and movement timing
```text
For each rep, compute elbow, knee and hip angles and torso inclination from vertical using the visible side of the body. Compute up-time, down-time, pause time and total time.
Save everything to metrics.json and a table. Explain how each angle is defined (which three landmarks) and how much noise to expect.
```

## 4. Transparent per-repetition scoring (illustrative rubric)
```text
Create a scoring rubric file rubric.yaml that I can read and edit: 4 to 6 checks (for example depth, lockout angle, torso lean, tempo, bar-path drift), each with a measurable threshold and a weight.
Score each rep by those rules and show the full working for every point deducted. Label the result "illustrative coaching score, not a validated assessment" and never present it as a medical or performance guarantee.
```

## 5. Annotated workout video
```text
Create annotate.py that writes annotated.mp4: skeleton lines, a fading wrist-midpoint trail (labelled as a proxy for the bar path), a live rep counter and the current joint angles.
Keep text large enough to read on a phone, re-encode with FFmpeg as H.264 yuv420p, and check the output plays and has the same duration as the input.
```

## 6. Reference-movement comparison
```text
Compare each rep with a reference. Use ONE of these and say which: (a) a reference clip supplied by a qualified coach, processed with the same pipeline, or (b) my own best rep in this set as the baseline.
Align the reps in time, plot the overlaid angle curves and bar-path trails, and list the largest differences with numbers. Do not call any reference "ideal" unless I tell you a qualified coach approved it.
```

## 7. Professional report for qualified coach review
```text
Write report.md (and a PDF if possible) for a qualified coach: clip details, detection rate, rep table, charts, rubric results, and a clear "what this analysis cannot tell you" section (no 3D depth certainty, bar not detected, landmark error, single camera angle).
Add suggested questions the coach could ask the athlete. Do not diagnose, do not recommend treatment, and mark every estimate as an estimate.
```

Honest limits: single-camera pose estimation has errors (especially when limbs are hidden or feet are cropped); numbers are for comparing reps, not for medical decisions.
