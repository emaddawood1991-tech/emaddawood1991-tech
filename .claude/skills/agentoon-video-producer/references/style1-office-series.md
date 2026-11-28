# Style 1 · Office series standard (from Episode 05)
1. Plates: `agentoon-video/assets/office/plates_screens/S_{A_wide,B_medium,C_door,M_monitor,L_laptop}(+_fg).png` + `screen_quads.json` (corner pixels of `screen_mon`/`screen_lap` per plate, 1080x1920). Rebuild: `/tmp/bpyenv/bin/python assets/office/blender/build_office_screens.py -- <outdir>`.
2. Screen system: `remotion-fx/src/ep31/screens.tsx` (`ScreenSurface` = homography onto the quad, glare, light spill; content components take frame `t`). Compose in three layers: plate+robot+fg, screens, Claude.
3. Insert transition: lerp the camera-transformed monitor quad to a full-screen rectangle (30,442)-(1050,1016), then back.
4. Content must be real: real data files with source/date, real captures (Playwright), real local app recordings; label anything illustrative.
5. Claude accessory clips: detective (hat + magnifying glass), headphones, clipboard, documents, cape, laptop; sprites via `assets/claude-mascot/blender/render_clips.py`.
6. Audio: `kit/py/build_dialog.py` + `build_audio.py mix`; keep dialogue dominant, music ducked, -15 LUFS.
