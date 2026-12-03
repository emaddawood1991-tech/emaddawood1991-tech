# Carousel compatibility check (3 Dec 2026)
Result: **PASS** — the MP4 and the PNGs share one canvas: 1080 × 1350 (4:5, portrait).

| File | Size |
|---|---|
| 01-intro-video.mp4 | 1080 × 1350, h264 (High), yuv420p, 30/1 fps, 8.00 s; audio aac 48000 Hz, 2 ch |
| 01-poster-frame.png | 1080 × 1350 |
| 02-install.png | 1080 × 1350 |
| 03-reformatter.png | 1080 × 1350 |
| 04-captions.png | 1080 × 1350 |
| 05-keywords.png | 1080 × 1350 |
| 06-thumbnails.png | 1080 × 1350 |
| 07-scheduler.png | 1080 × 1350 |
| 08-distribution.png | 1080 × 1350 |
| 09-final-cta.png | 1080 × 1350 |

Notes
- Order in the carousel: 01-intro-video.mp4, 02-install.png … 09-final-cta.png (01-poster-frame.png is a still of the video's final frame, optional cover/fallback).
- Specs follow the usual Instagram-compatible export (H.264 High, yuv420p, AAC, faststart, 4:5). I did not upload anything, so Instagram's own acceptance was **not** tested. Instagram may recompress the video.
- Video safe area: every critical element (titles, six modules, robot, swipe pill) stays inside x 70–1010, y 100–1170 for all 240 frames (checked frame by frame; report in video/video-safe-area-report.json). Decorative background panels may bleed off-canvas on purpose.
- The video works without sound (all messaging is on-screen). Music and effects are original, synthesised in video/audio.py.
- `video-preview-1x1-crop.png` is a preview only. Never export the 1:1 crop. In Instagram's editor keep 4:5; margins cannot fix a wrong aspect ratio.
