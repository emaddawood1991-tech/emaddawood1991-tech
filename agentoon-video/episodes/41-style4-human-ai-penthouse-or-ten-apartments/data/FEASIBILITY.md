# Style 4 feasibility report (2026-12-10) — what this toolchain can and cannot do
| Requirement | Verified status |
|---|---|
| Blender | bpy 5.3.0 works, **CPU Cycles only** (no GPU). A render-ready studio with windows, table, lighting is feasible but slow (minutes per 1080x1920 frame at low samples). |
| Realistic digital human of Emad from 2-3 photos | **NOT available.** No photo-to-3D, face-reconstruction, MetaHuman, character-generation or auto-rigging tools installed; no GPU; the repo has no human asset. Hand-modelling a photoreal face matching his identity in Blender is not achievable to a credible standard here, and a procedural stand-in would be "a generic male character", which the brief forbids. Nothing was substituted. |
| Robot in 3D | **No Blender robot model exists in the repo.** The approved robot is the 2D articulated rig (RobotRig2 + arms). Style 1/3 composited it over Blender plates. A 3D robot would be a new model, which the brief forbids. |
| Dubai 3D map, geographically accurate | **NOT possible offline here.** OpenStreetMap/Overpass, Geofabrik, HDX and PolyHaven are blocked by the network proxy; no building-footprint dataset is installed. A procedural city would be illustrative only (must be labelled), not accurate. |
| Voice | ElevenLabs works; the audio host `elevenlabsusercontent.com` is blocked, so generated mp3s cannot be downloaded here. |
| Remotion/ffmpeg/Kokoro | OK (used for Eps 38-40). |
## Routes for Emad's character (all need an owner decision)
A. **Paid third-party photoreal route** (Higgsfield "AI Influencer"/Soul character + video generation via the connected MCP; or HeyGen-style avatar): can match his face from his photos, but costs credits and sends his photos to a third-party service; output is video/stills, not a reusable Blender rig.
B. **Stylised 3D Emad in Blender** (clearly illustrated, not photoreal): built procedurally, reusable rig, but NOT a realistic likeness; needs your approval as a deviation.
C. **Photo-based 2.5D cut-out** presenter (his real photos, limited head turns and expressions, simple lip movement): honest and free, not a full-body rig.
D. **You supply** a character/avatar made with a tool you license (e.g. MetaHuman, Ready Player Me, a 3D scan) as .glb/.fbx; I rig/animate/composite it.
