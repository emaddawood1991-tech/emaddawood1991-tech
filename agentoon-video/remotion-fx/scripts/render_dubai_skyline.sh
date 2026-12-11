#!/usr/bin/env bash
# Renders the six transparent PNG layers of the DubaiSkyline (Style 1 window layer) into public/fx/dubai-skyline/. Run from remotion-fx/.
set -e; mkdir -p public/fx/dubai-skyline
for L in sky far mid near cloudsA cloudsB; do
  npx remotion still src/index.ts SkyArt public/fx/dubai-skyline/$L.png --props="{\"layer\":\"$L\"}" --image-format=png --log=error
done
