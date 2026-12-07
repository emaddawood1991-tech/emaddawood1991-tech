# Style 3 · Episode 01 · REV 2 (targeted: articulated robot hands + Adam voice) — STATUS: IN PROGRESS (waiting for voice approval)
Approved v1 is untouched (`../38-style3-views-to-buyers/out/EP38-STYLE3-VIEWS-TO-BUYERS-PREVIEW.mp4`, composition `Ep38`). Rev 2 = composition `Ep38R`, same plates, cubes, captions, graphics, camera, music.

## Done
- Articulated arm/hand rig: `remotion-fx/src/style3/arms.tsx` (shoulder + shrug, two-bone IK elbow, wrist rotation, 3-finger mechanical hand + thumb, pinch grip).
- Cube sequence + word-anchored gestures: `remotion-fx/src/style3/teacher.tsx` (look, reach, open, close, lift, yaw toward audience, carry, lower >= 0.55 s, contact, release, rest). Gestures: point, count 1-2-3 with fingers, open palm, both hands comparing towers, nod, lean forward, rest on desk.
- Retiming pipeline for a new voice: `scripts/make_ep38r_data.py` (selftest passes: identical to v1), `scripts/make_ep38r_audio.py` (+ new quiet `servo` SFX in `kit/py/style3_audio.py`).
- Frame QC of every cube interaction (low-res render, 10 acts x 7 frames): `data/rig-qc/`.
- Adam sample generated on ElevenLabs: premade Adam `pNInz6obpgDQGcFmaJgB`, model eleven_v4, 13.04 s, 31 words = 143 wpm. flow id B4tuP3GbS2G2hKZxQ825, generation TJXXtf2qDFuIjSyIPJx9 (194 credits).

## Blocked / waiting
1. Owner approval of the voice sample (and pace: 143 wpm vs target 155-170; the ElevenLabs tool has no speed control).
2. The audio file cannot be downloaded in this container (host `elevenlabsusercontent.com` is not allowed; allowlist change was declined). Needed for the full narration: allow that host, or upload the generated mp3.
3. Then: full narration (one generation) -> `make_ep38r_data.py --words words.json --audio narration.wav` -> `make_ep38r_audio.py` + `style3_audio.py` -> render `Ep38R` -> validate-render, motion-profile, lip-sync crops, `/agentoon-qc` -> `out/EP38R-...-PREVIEW.mp4`.
