# Legacy styles (only on explicit request)

The earlier 2D renderer in `SKILL_DIR/studio` (night-campfire, starry-night, campfire) is preserved. It is outside the Al Andalus identity.

1. Verify text: `references/religious-accuracy.md`.
2. Copy `studio/videos/hasbiyallah.json`, edit it.
3. First run: `bash SKILL_DIR/scripts/setup.sh`
4. `node SKILL_DIR/scripts/render.mjs <config.json> [--preview-only]`. Output: `islamic-videos/<slug>/`.
