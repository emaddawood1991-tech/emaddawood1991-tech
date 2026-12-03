# Intro video project (slide 1)
- `scene.template.html` — the whole 8 s scene (HTML/CSS 3D + JS timeline, `window.renderFrame(t)`); edit text/timing here.
- `audio.py` — original synthesised soundtrack (numpy → WAV). `intro-soundtrack.wav` is its output.
- `make-video.sh` — rebuilds `deliverables/01-intro-video.mp4` (Playwright frame capture + ffmpeg H.264/AAC, 1080×1350, 30 fps).
- `video-safe-area-report.json` — frame-by-frame check that critical elements stay in x 70–1010, y 100–1170.
Tools: Remotion, Three.js and Blender are not installed in this environment, so the scene is a deterministic HTML 3D render captured with Playwright (same idea as Remotion).
