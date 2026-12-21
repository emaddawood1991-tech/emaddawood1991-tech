# Islamic Video Studio — Al Andalus

Reusable 3D Andalusian video system (Remotion + Three.js).

## Start
    bash scripts/setup.sh
    node scripts/render.mjs env-moonlight --still 225
    node scripts/episode.mjs new my-episode
    node scripts/episode.mjs render my-episode [--narration voice.wav]
    npm test

## Ask Claude
"Make a 15s dhikr video of … at Fajr", or attach a reference video. `skill-islamic` handles the rest.

## Layout
assets/ components/ environments/ presets/ references/ episodes/ previews/ renders/ scripts/ tests/ documentation/ registry/ src/
Skills live in the repository's `.claude/skills/` (linked here as `.claude/skills`).
