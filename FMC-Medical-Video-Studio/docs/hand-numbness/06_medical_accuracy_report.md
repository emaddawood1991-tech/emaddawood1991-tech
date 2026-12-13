# 06 — Medical accuracy report (automated + source check; **clinician review NOT done**)

Sources read for this episode (via a web-scrape connector, 13 Dec 2026): AAOS OrthoInfo *Carpal Tunnel Syndrome*, AAOS OrthoInfo *Cubital Tunnel Syndrome / Ulnar nerve entrapment at the elbow*, NHS inform *Cervical radiculopathy* (last updated 24 Nov 2026).

| Claim in the video | Source statement | Verdict |
|---|---|---|
| Median nerve compressed at the wrist can affect thumb, index, middle and the thumb-side half of the ring finger | AAOS CTS: "feeling in the thumb, index finger, middle finger, and half of the ring finger (the thumb side)" | ✅ matches; graphic shades exactly those digits, **little finger never shaded** (unit-tested) |
| Carpal tunnel contains the median nerve and flexor tendons; bounded by the transverse carpal ligament | AAOS CTS: "The carpal tunnel contains the median nerve and flexor tendons"; "squeezed or compressed as it travels through the wrist" | ✅ (ligament named as the roof in the model; AAOS text mentions the flexor retinaculum via the nerve passing the tunnel; a clinician should confirm the wording "الرباط الرسغي المعترض") |
| Ulnar nerve irritation, especially at the elbow, can cause little-finger and ring-finger numbness | AAOS cubital tunnel: "numbness and tingling in the pinky and ring fingers"; "gives sensation to the little finger and half of the ring finger"; worse "when the elbow is bent" | ✅ matches; ulnar territory = little finger + other half of ring (unit-tested) |
| Numbness/tingling in the arm or hand can come from an irritated nerve in the neck | NHS inform: cervical radiculopathy "can cause pain, numbness, tingling or weakness in your arm or hand" | ✅; the video says "قد يرتبط" (may be related) and names **no specific root** |
| Assessment of numbness location, muscle strength and joint movement | AAOS cubital tunnel: "check for feeling and strength in your hand and fingers"; CTS: tests of tingling, thumb-muscle weakness; NHS: examination "may include checking your range of movement and strength" | ✅ |
| Plan may include activity changes, appropriate exercises, strengthening, a splint when needed, depending on diagnosis | AAOS CTS: activity changes, splinting, nerve-gliding exercises; AAOS cubital: changes in activities, bracing, nerve-gliding; NHS: gentle exercise, staying active | ✅ for activities, splint, exercises. ⚠️ "strengthening" is described in these three pages only after surgery; as a general physiotherapy statement it is plausible but **not directly sourced here — clinician to confirm** |

## Mandatory rules — status
- Median and ulnar sensory distributions correct: ✅ (source + tests).
- Cervical anatomy: ⚠️ schematic only; roots C5–C8/T1 (brachial plexus) are drawn, none labelled/selected; a clinician must check.
- "Finger distribution alone confirms a diagnosis": never claimed; the territory cards state *"يختلف التوزيع بين الأشخاص ولا يؤكد التشخيص وحده"* (varies between people and cannot confirm a diagnosis alone).
- "All numbness is nerve compression": never claimed — narration uses "قد يكون / قد يرتبط / أحيانًا".
- "Physiotherapy cures": never claimed; title *العلاج الطبيعي بحسب الحالة*; no outcome promises.
- No invented examination results: the assessment scene shows no findings.
- Nerve routes and 3D anatomy are labelled schematic/simplified and unreviewed (`reviewed:false`).

## Not in the video — needs your decision
- **Emergency warning.** Your rule: sudden numbness with facial droop, speech difficulty or sudden weakness needs emergency assessment, not routine physiotherapy. The approved script has no such sentence and I did not add narration or text. None of the three sources above states this stroke warning (NHS inform lists "urgent GP" red flags for radiculopathy instead). Recommended: add one on-screen card and one caption sentence in the post/description (e.g. «تنميل مفاجئ مع ضعف الوجه أو صعوبة الكلام يستدعي رعاية طارئة») after clinician approval.
- **Rehabilitation demonstrations** (finger-mesh exercise, band exercise, brace, physio hold) are generic stock footage. None is a nerve stretch; none is forceful. A physiotherapist must confirm they are acceptable as illustrations before publication.
- **Elbow clip.** The stock clip does not show which side is the medial epicondyle; the nerve line is a schematic placement.
