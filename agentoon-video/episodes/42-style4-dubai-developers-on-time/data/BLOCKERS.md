# Ep02 blockers (honest status)
1. **Real Dubai map data unavailable.** Container network blocks OSM Overpass/tiles, Nominatim, Geofabrik, demotiles and dubailand.gov.ae (HTTP 403). No building footprints, coastline or road data can be fetched; I did not route around the block. Needed: allow-listed host (e.g. overpass-api.de or download.geofabrik.de) or an owner-supplied export (GeoJSON/OSM extract) of Dubai (coast, Palm Jumeirah, Marina, Downtown, Business Bay, roads, buildings).
2. **Verified delivery statistics do not exist yet** (see SOURCES.md). The 40/60 and per-developer figures are the reference creator's; no study, sample or date.
3. **Developer logos**: official logo files not obtainable here; reference frames show logos but copying them is not an authorised asset. Needs owner-supplied logo files or text-only developer names.
4. **ElevenLabs audio** cannot be downloaded (host blocked): voices would be Kokoro stand-ins unless MP3s are uploaded.
5. Blender is installed (bpy) but no Dubai geometry, and no building-height data.

## Update 2026-12-11 (after owner chose "Allow a map host")
- `overpass-api.de` was added to the Default environment allowlist (accepted). From this session every request still fails with "Connection reset by peer" / ws_closed_mid_exchange (20 retries over ~6 min). The rule may need a new session to take effect, or the egress proxy cannot reach the host.
- Next step: start a new session on the same environment and retry, or upload an OSM/GeoJSON export of Dubai. No other hosts were tried.
