# UAE landmark documentary assets (Style 4) · reusable construction animation system

Registered 2026-12-11 after the owner approved the Guggenheim Abu Dhabi model as an **illustrative visual reconstruction** (estimated from public photographs; not official drawings).

## What is reusable
- `blender/guggenheim_ad.py` (Blender 5.3, Cycles CPU, AgX): procedural landmark model + **construction-stage system**.
  - 12 collections: Site_Terrain, Marine_Works, Foundation_Piles, Foundation_Slabs, Concrete_Structure, Steel_Structure, Architectural_Cones, Exterior_Cladding, Glazing, Construction_Machinery, Landscaping, Completed_Museum.
  - Every object carries `stage_min` / `stage_max` custom properties; `set_stage(n)` (0-7) toggles render visibility. Cones (and their steel lattices) grow along their own local axis; cranes slew; nothing is scaled from the ground as a whole.
  - Modes: `views` (reference angles), `stages` (8 stills), `proof` (construction proof), `film` (portrait hero shots A_stages / B_cones / C_materials / D_orbit, resumable, optional frame list), `blend` (save the .blend).
  - Run: `/tmp/bpyenv/bin/python guggenheim_ad.py -- film <outdir> <shot> <samples> [frame,list]`.
  - To reuse for another UAE landmark: replace `OUTLINE`, `BLOCKS`, `CONES` (or the shape tables) and keep the stage tagging, camera presets and materials.
- Materials are procedural PBR (stone, concrete, steel panels with mesh bump, onyx/glass, seawater, sand, rock, grass, timber, crane yellow). Poly Haven / ambientCG downloads are blocked in the build container.
- `blender/make_approval_sheet.py`: model-vs-reference sheet with an honest scorecard.
- Editable project: `blender/guggenheim_ad.blend`.

## Honest limits (carry into every episode)
- Plan dimensions, cone angles and the surrounding city are **estimates**; replace with CAD / BIM / site plan when available.
- No interior is modelled. Airflow and construction sequence graphics are illustrative.
- Source conflicts are listed in `episodes/46-style4-guggenheim-abu-dhabi/data/SOURCES.md` (80,000 / 82,500 / 84,000 m²; 88 / 91 m).
