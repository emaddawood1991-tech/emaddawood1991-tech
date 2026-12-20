# Episode 53 research notes (Style 4, Claude Code fitness analysis) - 2026-12-20

## What the attached files are
- `godofprompt_...mp4` (15.03 s, 720x900): the reference. A finished @godofprompt post: PUSH PRESS dashboard over real gym footage, Claude logo, handle and branding burned in. Caption: "Claude can now grade every rep from a 15-second gym video. Online coaches make $6,000 a month selling this." NOT reusable (another creator's finished video). Its rep scores (96, 92, 88, 100, 96, 100, 86 seen across frames) do NOT match the original post's scores (88, 86, 86): do not copy them.
- `1000296278.mp4` (22 s): a different subject (openGym self-hosted gym tracker, github.com/DuarteSantos8/openGym). Not part of this brief, not used.

## Original post (read via the text mirror; x.com itself needs JavaScript)
@0xJeyx, 7 Dec 2026 5:48 PM UTC, https://x.com/0xJeyx/status/2129996505377300945 (mirror https://www.xitter.gq/0xJeyx/status/2129996505377300945). All items below are the creator's own claims, to be shown as "reported by @0xJeyx", never as our measurements:
- Claude Opus 5.5 in Claude Code, 15 s of gym footage, one side-view camera, 640x480, 3 reps with a barbell.
- Python with MediaPipe Pose Landmarker Heavy: tracked 450 of 450 frames, 33 body points + body mask per frame; OpenCV, NumPy, FFmpeg for processing and the edit.
- Calibrated frame to cm; peak bar speed 1.12 m/s (rep 1) vs 0.89 m/s (rep 3), about 21 % drop; knees bent to 128-131 deg before each press -> classed as a push press variant.
- Scores 88, 86, 86; lowering 0.8-1.0 s vs 1.5-2 s; elbows 166-167 deg (short of lockout); rep 1 torso tipped 5 deg in the dip; first low-back reading +38 mm corrected to about 0 by moving the measuring window.
- No licence, credit or reuse statement for the raw gym footage. Two attached videos are on video.twimg.com (host not allowed here, not downloaded). Reuse rights are therefore NOT established.

## Tooling verified in this container
- `pip install mediapipe opencv-python-headless numpy` works (mediapipe 1.5.0, opencv 5.1.0, Python 3.13). Needs `apt-get install libegl1 libgles2 libgl1`.
- Model `pose_landmarker_full.task` (9.4 MB) downloads from storage.googleapis.com (heavy variant is on the same host).
- Private smoke test on the reference clip (test only, nothing kept): 444 of 451 frames detected (98 %), right wrist tracked from overhead to shoulder height. Pipeline is viable.
- A harmless `AttributeError ... SHUTTING_DOWN` prints at interpreter exit (MediaPipe cleanup bug).
- github.com via curl returns 403; use official docs pages or `git clone` through the session proxy.

## Blocker (decides the whole episode)
No genuine, rights-cleared side-view barbell footage exists in the project or can be obtained from the original (no licence stated). Needed: a clip we may legally use. Real measurements must be computed on that clip; nothing is invented.
