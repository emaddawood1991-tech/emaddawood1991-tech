---
name: andalus-environment
description: Build or adjust Andalusian 3D environments (courtyard, rain, Fajr, sunset, Cordoba mosque, Generalife gardens, library, balcony) with cameras and lighting for Islamic videos.
---

# Andalusian environments

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Choose a preset from `documentation/ENVIRONMENT_REGISTRY.md`.
2. Change look through `environments/<name>/preset.json` (lighting, sky, camera, particles, ambience) before touching code.
3. New architecture goes in a builder (`environments/*.ts`) returning `{root, update(t)}`; animate only from `t`, never from clocks or random.
4. Keep the centre of the frame calm for text. Check 9:16 and 16:9.

## Scripts
- `node scripts/render.mjs env-<name>[-wide] --still 225`
- `bash scripts/stills.sh`

## Reusable components
- `environments/`, `components/{cameras,lighting,water,particles}`, `presets/tokens.json`

## Input examples
- "Courtyard at sunset with a slow lateral move"

## Output requirements
- Real 3D geometry and camera movement, never a zoomed still
- Seamless or gently faded ends

## Quality control checklist
- [ ] Proportions believable
- [ ] No floating or intersecting geometry
- [ ] Water, leaves, lanterns move
- [ ] Text area readable
- [ ] Both aspect ratios checked

## Error recovery
- Black frame: check `--gl=swangle` is used.
- Slow render: lower shadow map or particle count, not resolution.
