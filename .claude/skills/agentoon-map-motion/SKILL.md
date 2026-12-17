---
name: agentoon-map-motion
description: >-
  Agentoon.ai geographic motion: real-geometry map flyovers (OpenStreetMap outlines and tower heights), animated island boundary trace, dropped location pins,
  extruding buildings, camera moves from wide to district. Use for real-estate, investment and city-development videos (Style 4) where a place must be shown
  accurately. Never invents geography. Type /agentoon-map-motion.
argument-hint: <place, district or development to show>
---

# /agentoon-map-motion

Code (working, rendered in Showcase4 Style 4): `agentoon-video/remotion-fx/src/lib4/geo.tsx` on top of `src/ep48/map3d.tsx`.

| Component | Props | Notes |
|---|---|---|
| `MapFly` | `a,b: Cam`, `start,dur`, `island`, `pinLabel` | camera moves `a`→`b` (eased log-zoom), extrudes the 9 OSM towers (`height_m` × `EXAG`=2.5), outline trace, pin |
| `BoundaryTrace` | `cam, island, start, dur` | draws the island outline progressively (stroke-dashoffset) with the live projection |
| `GeoPin` | `cam, x, y, label, start` | pin drops and tracks the camera (`proj()`) |
| `MapPlane` / `Prism` / `proj` / `lerpCam` | see `map3d.tsx` | flat projected SVG ground + CSS-3D prisms (a huge 3D SVG layer drops tiles in video render; keep the ground flat) |

## Data and licences
- Island outlines and tower positions/heights: `public/data/osm_islands.json`, `osm_towers.json`, © OpenStreetMap contributors (ODbL). Show the attribution line on screen. Footprints are estimated squares; heights are OSM tags with stated vertical exaggeration.
- Covered: Al Maryah, Al Reem, Saadiyat (Abu Dhabi). Dubai districts (Palm, Marina, Downtown) are NOT in the repo data; they need an OSM export (Overpass/Geofabrik were blocked in this container: ask the user to allow the host or upload GeoJSON). Without data, label the map ILLUSTRATIVE and show district-level only.
- Never scrape Google Maps/Earth. Third-party skill `/map-animation` (iart-ai, MIT) is installed for its vector-map rules (12 fps stutter option, pins/routes/labels); its Google Earth Studio path is NOT used.

## Procedure
1. Pick `Cam` presets (`cx,cy` in metres from `MX(lon)/MY(lat)`, `z` zoom, `tilt`, `rot`); wide → district over 90-130 frames.
2. Pins/labels after the camera settles; outline trace while the camera moves; towers staggered ~1.2 frames each.
3. Render frames and check: outline matches the district, labels not clipped, towers inside the island.
Not available: MapLibre/deck.gl/BlenderGIS (see `docs/SKILL-REGISTRY.md` for the review and reasons).

## Verify before you claim it
- Render 4 stills (wide, mid-flight, settled, pin visible) with `node agentoon-video/remotion-fx/scripts/stills.cjs <Comp> <dir> <frames>` and look at them.
- The outline sits on the island shape, towers stay inside it, labels are not clipped by the safe areas.
- The attribution line is on screen and the exaggeration of heights is stated.
- If the place is not in the data, the map is labelled ILLUSTRATIVE; never present it as accurate.
