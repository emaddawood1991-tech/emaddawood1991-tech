# Ep49 (Style 4 V3) — preview package status (NO full video rendered; waiting for your approval)

## Done
1. **Reference coverage** — `data/reference-coverage.json`: 22 timestamped items from the 72.7 s reference, each with verified meaning, sources, our scene, and status. Corrections found: the reference's "100% → 150% (+50%)" bars (official +54%, index 100→154); "$14.3B" is really **$16.3B (AED 60B)** per Forbes Middle East, 7 Dec 2026; $71 trillion = assets managed by institutions of **confirmed speakers**, not invested capital; 35,000 participants is an **organiser expectation**; Abu Dhabi office occupancy ≈ **96%** (CBRE via Arab News).
2. **Asset sheet** — `out/ASSET-SHEET-supplied.png`: your 17 supplied images (6 logos, 4 portraits, 5 building photos/renders, 1 AI-generated concept map that must NOT be used as real data).
3. **Blender material test** — `out/BLENDER-MATERIAL-TEST-daylight-golden-facade.png` (Cycles, AgX, procedural PBR). **Honest verdict: not photoreal.** Result reads as clean CGI; the golden-hour aerial has a black horizon band; no real textures/HDRI available offline. A generic procedural tower is NOT a reconstruction of any real building.
4. **Permanent Style 4 quality standard** saved to CLAUDE.md.

## Blockers (exact)
- **Official portraits cannot be downloaded**: `mubadala.com` (and other corporate hosts) are blocked by the container proxy. Firecrawl can read pages but cannot hand me image files. Supplied portraits are unlabelled; I do not identify people from faces.
- **Bridgewater, ADGM, ADFW and Gulf News/Forbes/Arab News logos/cards** not supplied.
- **No satellite imagery / terrain / building footprints** (map hosts blocked; Google imagery not usable).
- **No GPU, no licensed building models, no PBR texture sets or HDRIs** (Poly Haven/ambientCG hosts blocked) → procedural CGI only.
- Talal Al Dhiyebi's Aldar title is unverified; Khaldoon Al Mubarak's is verified (Managing Director and Group CEO, Mubadala).

## Recommended route for V3
Use your real photos/renders as 2.5D depth plates for architecture (genuinely photographic), the real-data OSM map for geography, real news cards recreated from the verified articles (text from the pages, publisher + date visible), and logos you supplied. Add Blender hero tower only if you upload reference textures/HDRIs. 10-second integrated preview is NOT yet made (no approved portraits/plates yet).
