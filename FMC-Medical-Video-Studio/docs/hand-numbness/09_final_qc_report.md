# 09 — Final QC report: FMC_Hand_Pain_Numbness_Premium_V2.mp4

## Technical (measured on the final MP4)
| Check | Result |
|---|---|
| Container/codec | h264 yuv420p (tv range, bt709) + AAC |
| Size / fps | 1080×1920, 30 fps |
| Duration | 73.00 s (2190 frames) — within 65–75 s |
| Audio/video lengths | both 73.00 s |
| Black frames | none (blackdetect) |
| Frozen footage | none except the last 3.6 s (69.4–73.0 s): the intentional logo hold of the closing |
| Red bottom banner | none in 37 sampled frames |
| Original logo | file hash matches the pinned original; logo on screen in the closing and top-right corner |
| Loudness | −16.3 LUFS, −2.1 dBTP, 0 clipped samples (B) |
Note: Remotion's raw render came out `yuvj420p` (full range); it was re-encoded once with ffmpeg (CRF 14) to `yuv420p` before muxing, so the final video is a second-generation encode of the render.

## Visual — checked on real frames of the final MP4 (18 sampled frames + chapter-bar crop)
- Hook: real hand + soft orange highlight tracked on the hand; Arabic title rendered as text with keyword in turquoise; chapter timeline discreet, white/navy/turquoise.
- Median: footage → 3D wrist anatomy; digit territory card with thumb, index, middle, radial half of ring highlighted; little finger not highlighted.
- Ulnar: elbow footage with lavender ulnar route; sensory comparison card (median vs ulnar).
- Neck: back view with cervical roots C5–C8/T1 drawn schematically, none singled out.
- Assessment: three cards (مكان التنميل / قوة العضلات / حركة المفاصل) positioned off the hands.
- Rehab: four different demonstrations (hand-therapy mesh with turquoise arrow, wall-bar/band exercise, wrist brace, supervised hand activity). Closing: clinician scene → original logo, name and slogan.
Not verified: finger shape/anatomy by a clinician; smoothness of motion on playback (only still frames were viewed); parallax and a true match cut are NOT implemented.

## Automated checks run
- `npx tsc --noEmit`, `tests/hand-numbness.test.ts` (4), `tests/fmc-motion.test.ts`, `tests/fmc-audio-presets.test.ts`, `arabic:check hand-numbness` (0 errors), `audio:validate` A and B, `audio:qc` (A pass; B flagged by design, see 05), `standards:qc` file-level checks (logo hash, no red banner).
- `standards:qc` framing/typography parts are lower-back-presenter specific and cannot run for this slug. The default-slug run reported on-screen-text warnings for the *lower-back* content, not for this episode; frame warnings: bright content at the side edges (footage) and the closing text in the bottom zone (intentional).

## Human reviews still REQUIRED before publication (not done)
1. Native Arabic review of grammar, terminology and pronunciation (TTS diacritics and lexicon are machine-drafted; `humanReviewed:false`).
2. Clinician review of all anatomy (3D wrist is a procedural simplified model), nerve routes (schematic), sensory maps, and the four rehabilitation demonstrations.
3. Listening review of A vs B.
4. Decision on the emergency-care warning (sudden numbness with facial droop, speech difficulty or sudden weakness): it is not in the supplied script or the three cited sources, so it is **not in the video**.
5. The "strengthening" wording in the rehab narration appears in AAOS only for post-surgical rehab; flagged in `06_medical_accuracy_report.md`.
6. Stock footage disclosure: all people are stock models (Pexels), not FMC staff, patients or premises.
