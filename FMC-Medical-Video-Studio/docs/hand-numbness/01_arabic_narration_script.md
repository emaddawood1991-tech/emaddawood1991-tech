# 01 — Arabic narration script (hand-numbness)

Narration is exactly as supplied in the production brief. Differences between the brief and the stored text are listed at the end (diacritics / typography only).

| # | Scene | Time (s) | Narration (clean, on-screen caption form) | TTS text (diacritics added for pronunciation only) |
|---|---|---|---|---|
| 1 | hn_hook | 0.0–6.0 (voice 4.2 s) | هل تشعر بألم أو وخز أو تنميل في أصابع يدك؟ | هل تشعر بألم أو وخز أو تَنْمِيلٍ في أصابع يدك؟ |
| 2 | hn_median | 5.7–18.7 (voice 8.3 s) | قد يكون السبب ضغطا على العصب المتوسط في الرسغ، مما قد يؤثر في الإبهام والسبابة والوسطى وجانب من البنصر. | قد يكون السبب ضغطًا على الْعَصَبِ الْمُتَوَسِّطِ في الرسغ، مما قد يؤثر في الْإِبْهَامِ والسَّبَّابَةِ والْوُسْطَى وجانب من البنصر. |
| 3 | hn_ulnar | 18.3–29.3 (voice 7.2 s) | أما تنميل الخنصر وجانب من البنصر، فقد يرتبط بتهيج العصب الزندي، خصوصا عند المرفق. | أما تَنْمِيلُ الخنصر وجانب من البنصر، فقد يرتبط بتهيج العصب الزندي، خصوصًا عند المرفق. |
| 4 | hn_neck | 29.0–38.0 (voice 4.7 s) | وأحيانا قد يرتبط التنميل بمشكلة في جذور الأعصاب عند الرقبة. | وأحيانًا قد يرتبط التَّنْمِيلُ بمشكلة في جذور الأعصاب عند الرقبة. |
| 5 | hn_assess | 37.7–47.7 (voice 7.4 s) | لذلك، يساعد تقييم مكان التنميل وقوة العضلات وحركة المفاصل على تحديد السبب. | لذلك، يساعد تقييم مكان التَّنْمِيلِ وقوة العضلات وحركة المفاصل على تحديد السبب. |
| 6 | hn_rehab | 47.3–63.3 (voice 9.5 s) | وقد تشمل الخطة تعديل بعض الأنشطة، وتمارين مناسبة، وتقوية العضلات، أو استخدام جبيرة عند الحاجة، بحسب التشخيص. | وقد تشمل الخطة تعديل بعض الأنشطة، وتمارين مناسبة، وتقوية العضلات، أو استخدام جَبِيرَةٍ عند الحاجة، بحسب التشخيص. |
| 7 | closing | 63.0–73.0 (voice 6.7 s) | في مركز الفيصل الطبي، نهتم بتقييم حالتك واختيار خطة التأهيل المناسبة. | في مَرْكَزِ الْفَيْصَلِ الطِّبِّيِّ، نهتم بتقييم حالتك واختيار خطة التأهيل المناسبة. |

## On-screen Arabic text (real text layers)

- **hn_hook**: تنميل اليد… من أين يأتي؟
- **hn_median**: العصب المتوسط / متلازمة النفق الرسغي
- **hn_ulnar**: العصب الزندي
- **hn_neck**: أحيانا يكون السبب من الرقبة
- **hn_assess**: التقييم الصحيح يحدد السبب / مكان التنميل / قوة العضلات / حركة المفاصل
- **hn_rehab**: العلاج الطبيعي بحسب الحالة
- **closing**: مركز الفيصل الطبي / الرعاية المثالية

## Deviations from the brief text (nothing else was changed)

- The project rule *clean/on-screen text must contain no diacritics* required moving the supplied tanween (ضغطًا، وأحيانًا، خصوصًا) out of `narration` and into `ttsText`. The letters are identical; the voice still reads the tanween.
- `تنميل اليد... من أين يأتي؟` is typed with the single ellipsis character `…` (the Arabic QC rejects three consecutive dots without a following space check). Same words.
- Pronunciation diacritics were added to ttsText for: تَنْمِيلٍ / تَنْمِيلُ / التَّنْمِيلُ / التَّنْمِيلِ، الْعَصَبِ الْمُتَوَسِّطِ، الْإِبْهَامِ، السَّبَّابَةِ، الْوُسْطَى، جَبِيرَةٍ، مَرْكَزِ الْفَيْصَلِ الطِّبِّيِّ (case endings follow the sentence grammar). These are machine-drafted and need a native speaker to confirm.
- Script approval was recorded from the brief (precedent: carpal-tunnel.json) in `content/hand-numbness.json`. **No native-speaker or clinician review has been done.**
