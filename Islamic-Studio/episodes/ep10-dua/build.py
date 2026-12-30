"""Builds episode.json and sources.json. Run from Islamic-Studio/."""
import json
phrases = [
    {"ar": "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا", "en": "O Allah, I ask You for beneficial knowledge,", "from": 90, "to": 270, "symbol": "manuscript"},
    {"ar": "وَرِزْقًا طَيِّبًا", "en": "wholesome provision,", "from": 270, "to": 420, "symbol": "olive"},
    {"ar": "وَعَمَلًا مُتَقَبَّلًا", "en": "and deeds that You accept.", "from": 420, "to": 570, "symbol": "light"},
]
full = " ".join(p["ar"] for p in phrases)
props = {"environment": "fajr", "title": "دعاء العلم النافع", "titleEn": "A Supplication for Beneficial Knowledge",
         "header": "دعاء بعد صلاة الفجر  ·  A supplication after Fajr prayer", "phrase": full, "phrases": phrases,
         "source": "سنن ابن ماجه ٩٢٥ · صححه الألباني", "pulseAt": 600, "closing": "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ",
         "closingEn": "May Allah accept from us and from you.", "closingAt": 630, "durationFrames": 720}
json.dump({"slug": "ep10-dua", "composition": "guided-dua", "status": "draft-awaiting-review", "props": props}, open('episodes/ep10-dua/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [{"type": "hadith", "collection": "ibnmajah", "number": 925, "arabic": full, "grade": "Sahih (al-Albani; Abd al-Baqi). Zubair Ali Zai graded it weak.", "field": "phrase"}],
           "notes": "Umm Salamah: said after the salam of the Fajr prayer. No repetition count is mentioned, so none is shown. The closing line is a general wish, not part of the narration."},
          open('episodes/ep10-dua/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(props, open('renders/_tmp/b10.json', 'w'), ensure_ascii=False)
