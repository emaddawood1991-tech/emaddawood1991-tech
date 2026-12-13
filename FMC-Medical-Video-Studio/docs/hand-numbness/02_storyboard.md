# 02 — Scene-by-scene storyboard (as built)

Format 1080×1920 · 30 fps · 73.0 s (2190 frames). Real stock footage (Pexels, free licence) + FMC overlays; **not FMC staff, patients or premises**. Times from the narration-driven timeline.

| # | Scene (time) | Footage (Pexels id) | What happens | FMC components |
|---|---|---|---|---|
| 1 | Hook (0.0–6.0 s) | 8116796 hand, relaxed → gentle fist | Slow push-in toward the hand/wrist; soft orange highlight tracks the knuckles; title *تنميل اليد… من أين يأتي؟* | FMCClinicalZoom, FMCPainMap (mild), FMCAnimatedTitle |
| 2 | Median nerve (5.7–18.7 s) | 7477522 wrists (palpation) → 3D | Turquoise line from the wrist; diagonal wipe from skin to translucent anatomy; labels: carpal bones, flexor tendons, transverse carpal ligament, carpal tunnel, median nerve; amber compression + axial section; camera pulls back to the whole hand; thumb→index→middle→thumb-side ring light up in turn; 2D territory card (little finger never shaded) | FMCPowerTouch, FMCAnatomyReveal, WristHandModel/AxialSection (existing 3D), ClinLabel, FMCSensoryTerritory (new) |
| 3 | Ulnar nerve (18.3–29.3 s) | 9465636 elbow flexed, fist | Lavender nerve path enters from the upper arm, passes behind the medial elbow (amber ring = cubital tunnel), runs along the forearm to the little-finger side; median-vs-ulnar territory comparison card | FMCNervePathway (+anchors/colour/smooth, new route `ulnarMedial`), FMCSensoryTerritory (compare) |
| 4 | Neck (29.0–38.0 s) | 7957233 woman from behind | Schematic C1–T1 column with C5–C8/T1 roots forming the plexus towards the arm; no single root is singled out | FMCCervicalRoots (new) |
| 5 | Assessment (37.7–47.7 s) | 30352916 (physio palpating the forearm) → 30352913 (gel-ball grip test) | Three cards appear with the narration: مكان التنميل · قوة العضلات · حركة المفاصل | FMCMedicalInfoCard ×3 |
| 6 | Physio & rehab (47.3–63.3 s) | 30352916 (support) → 30352919 (finger mesh) → 30352917 (band) → 8463644 (rigid wrist brace) → 30352916 (guided) | Turquoise arrows: neutral-wrist hold; gentle finger flexion; hands stay visible; splint shown as "when needed" | FMCMovementArrows (+3 new hand kinds) |
| 7 | Closing (63.0–73.0 s) | 7580477 clinician with patient | Cross-fade to the branded card: original logo, مركز الفيصل الطبي, Ideal Care – الرعاية المثالية | FMCBrandedOutro |

Chapter bar (white · navy · turquoise, bottom safe band, real scene timing): 01 الأعراض · 02 العصب المتوسط · 03 العصب الزندي (ulnar + neck) · 04 التقييم · 05 التأهيل. It fades before the closing. No red bar, no status banners.

**Brief vs build — honest differences**
- Scene 1: the footage is a relaxed hand curling into a fist (not a clinician-style "close-up of tingling"); the highlight is over the knuckles/back of the hand.
- Scene 3: the clip shows the elbow flexed with a clenched fist; the nerve is *schematic* and its elbow position is hand-keyed, and the clip does not show which side of the elbow is medial (see medical report).
- Scene 4: a woman from behind touching her neck; the cervical roots are an original schematic overlay, not a CT/MRI-accurate model.
- Scene 5: the clinician-and-patient assessment is two stock clips (physiotherapist palpating the forearm, gel-ball grip test). No invented examination results are shown.
- Scene 6: no clip shows a physiotherapist fitting a *wrist splint* on a patient; a rigid wrist brace being fastened (stock) is used for "when needed". Finger mobility and guided-exercise clips are stock too.
- Scene 7: the stock clinician is not an FMC doctor.
