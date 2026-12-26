"""Builds episode.json and sources.json. Run from Islamic-Studio/."""
import json
lines = json.load(open('episodes/ep07-siyam/lines.json'))
def S(a, b, env, v, shade, move=None): return {"start": a, "end": b, "environment": env, "vignette": v, "shade": shade, **({"move": move} if move else {})}
sc = [S(0, 7.1, "ramadan-night", "ramOpening", 0.18, "pullBack"), S(7.1, 10.6, "ramadan-fajr", "ramSharing", 0.2), S(10.6, 16.6, "ramadan-night", "ramQuran", 0.4, "pushIn"),
      S(16.6, 22.3, "ramadan-sunrise", "ramPath", 0.22), S(22.3, 36.5, "market", "ramPact", 0.25, "souqDrift"), S(36.5, 47.5, "ramadan-fajr", "ramSchool", 0.42),
      S(47.5, 56.5, "ramadan-day", "ramRestraint", 0.22), S(56.5, 67.2, "ramadan-afternoon", "ramChoices", 0.15), S(67.2, 74.8, "ramadan-day", "ramWater", 0.15),
      S(74.8, 81.4, "ramadan-maghrib", "ramCharacter", 0.2), S(81.4, 86.4, "ramadan-night", "ramIftar", 0.12), S(86.4, 90, "ramadan-night", "none", 0.4)]
Q = {(v["chapter"], v["verse"]): v["text"] for v in json.load(open('.cache/quran-simple.json'))['quran']}
full = Q[(9, 7)]
v97 = full[full.index("فَمَا"):]  # excerpt: the second half of the verse, taken from the dataset itself
cards = [{"text": Q[(2, 183)], "reference": "سورة البقرة · الآية ١٨٣", "at": [10.7, 16.6], "top": 600},
         {"text": Q[(8, 56)], "reference": "سورة الأنفال · الآية ٥٦", "at": [23.8, 28.8], "top": 560},
         {"text": v97, "reference": "سورة التوبة · من الآية ٧", "at": [32.2, 36.4], "top": 560}]
ep = {"slug": "ep07-siyam", "composition": "story", "style": "09-andalusian-moral-stories", "status": "draft-awaiting-review", "props": {
    "title": "لماذا فرض الله علينا الصيام؟", "duration": 90, "scenes": sc, "lines": lines, "brand": "بوصلة الحياة", "endAt": 86.4, "verses": cards,
    "credit": "الصوت الأصلي من مقطع منشور عبر \u2066@boslat.alhaya\u2069"}}
json.dump(ep, open('episodes/ep07-siyam/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [{"type": "quran", "surah": s, "ayah": a, "arabic": t} for s, a, t in ((2, 183, Q[(2, 183)]), (8, 56, Q[(8, 56)]), (9, 7, v97))],
           "notes": "The explanation of taqwa and of fasting as training is the speaker's own. 9:7 is an excerpt and labelled so. The source's trailing caption 'انه لا يكفي' is not audible and is not used."},
          open('episodes/ep07-siyam/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(ep["props"], open('renders/_tmp/a7.json', 'w'), ensure_ascii=False)
