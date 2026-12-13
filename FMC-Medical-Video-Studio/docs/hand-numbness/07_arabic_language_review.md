# 07 — Arabic language review (automated checks + my reading; **no native-speaker or clinician review**)

Automated: `npm run arabic:check -- hand-numbness` → 0 errors (see QC report for the run on the final text). ASR round-trip on the generated voice: char-error 0 for 6 scenes and 0.015 for the closing.

My reading of the supplied text (a native editor must confirm):
- Grammar/spelling: sentences are correct MSA. «ضغطًا على العصب المتوسط» ✓ · «تنميل الخنصر وجانب من البنصر» (subject) ✓ · «تهيج العصب الزندي» ✓ · «جذور الأعصاب» ✓ (the brief lists «جذور الأعصاب العنقية» as a key term; the narration says «جذور الأعصاب عند الرقبة», and the on-screen label says «جذور الأعصاب العنقية») · «تقييم مكان التنميل وقوة العضلات وحركة المفاصل» ✓.
- «العصب المتوسط» vs «العصب الأوسط»: «المتوسط» is the common clinical Arabic term for the median nerve; «الأوسط» also occurs. Kept as supplied.
- «البنصر» / «الخنصر» are the standard names for ring and little fingers.
- Title «أحيانا يكون السبب من الرقبة» is typed without tanween on screen (project rule); the voice says «أَحْيَانًا».
- RTL: all text is real RTL layers (`dir="rtl"`, IBM Plex Sans Arabic); words are animated whole (never letter-by-letter); checked on rendered stills for cut-off, collisions and safe zones.
- Pronunciation: diacritics were added only to the listed terms (see 01_arabic_narration_script.md). The lexicon entries are machine-drafted (`humanReviewed:false`). **Nobody has listened to the narration yet** — pronunciation approval is still open.
