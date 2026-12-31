"""Builds episode.json, sources.json and render props. Run from Islamic-Studio/."""
import json, subprocess
E = 'episodes/ep11-waqt'
TALK, DUA_FROM, END_FROM, TOTAL = 56.2, 1668, 2208, 2358   # seconds, then frames
rows = [l.split("|") for l in open(f'{E}/captions.tsv', encoding='utf-8').read().splitlines()]
open('/tmp/cap11.txt', 'w').write("\n".join(r[2] for r in rows))
subprocess.run(['python3', 'scripts/align.py', f'{E}/a/ctc-tokens.json', '/tmp/cap11.txt', '/tmp/al11.json'], check=True)
lines = []
for (a, b, ar, en), m in zip(rows, json.load(open('/tmp/al11.json'))):
    a, b = float(a), float(b)
    words = ar.split()
    times = [w["t"] for w in m["words"]]
    if not (abs(times[0] - a) < 0.4 and times[-1] < b - 0.15 and all(y - x > 0.06 for x, y in zip(times, times[1:]))):
        sizes = [len(w) + 1 for w in words]; total = sum(sizes)
        times = [a + (b - a) * 0.85 * sum(sizes[:i]) / total for i in range(len(words))]
    ws = [{"w": w.lstrip("*"), "t": round(t, 2), **({"gold": True} if w.startswith("*") else {})} for w, t in zip(words, times)]
    ws[0]["t"] = a
    lines.append({"words": ws, "end": b, "en": en})
def S(a, b, v, shade=0.3, env="moonlight", move=None): return {"start": a, "end": b, "environment": env, "vignette": v, "shade": shade, **({"move": move} if move else {})}
scenes = [S(0, 4.7, "wClock", 0.2, "balcony", "pushIn"), S(4.7, 9.3, "wGather", 0.3, "market", "elevate"),
          S(9.3, 16.0, "wRooms", 0.55, "market", "lateral"), S(16.0, 18.5, "wOuting", 0.3, "gardens", "lateral"),
          S(18.5, 23.0, "wWords", 0.55, "cordoba", "pushIn"), S(23.0, 28.05, "wWise", 0.25, "moonlight", "pullBack"),
          S(28.05, 34.4, "wWindows", 0.4, "balcony", "lateral"), S(34.4, 37.4, "wCafe", 0.45, "market", "pushIn"),
          S(37.4, 43.3, "wScreen", 0.55, "library", "pushIn"), S(43.3, 49.7, "wSteps", 0.6, "cordoba", "pullBack"),
          S(49.7, 51.75, "wGarden", 0.15, "gardens", "pushIn"), S(51.75, TALK, "wMosque", 0.3, "moonlight", "elevate")]
story = {"title": "كيف تغتنم وقتك؟", "duration": TALK, "scenes": scenes, "lines": lines, "brand": "بوصلة الحياة", "endAt": 200, "credit": "",
         "heading": {"ar": "كيف تغتنم وقتك؟", "en": "How Do You Spend Your Time?", "at": [0.0, 4.6]},
         "note": "وصف «أكثر ليلة» و«أكثر أهل الأرض» رأي المتحدث، وليس نصًّا شرعيًّا\n\u2066The “most” comparisons are the speaker’s own view, not scripture.\u2069", "noteAt": [28.1, 34.3]}
phrases = [{"ar": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى", "en": "O Allah, I ask You for guidance,", "from": 105, "to": 285},
           {"ar": "وَالتُّقَى وَالْعَفَافَ وَالْغِنَى", "en": "piety, chastity and freedom from need.", "from": 285, "to": 465}]
full = " ".join(p["ar"] for p in phrases)
dua = {"environment": "moonlight", "title": "لِنَدْعُ اللهَ مَعًا", "titleEn": "Let us pray together.", "header": "دعاء من السنّة  ·  A supplication from the Sunnah",
       "phrase": full, "phrases": phrases, "source": "صحيح مسلم ٢٧٢١  ·  \u2066Sahih Muslim 2721a\u2069", "pulseAt": 474, "closing": "", "closingEn": "",
       "closingAt": END_FROM + 18 - DUA_FROM, "durationFrames": END_FROM + 20 - DUA_FROM, "lively": True, "noDip": True}
props = {"phrase": full, "story": story, "dua": dua, "duaFrom": DUA_FROM, "endingFrom": END_FROM, "durationFrames": TOTAL,
         "ending": {"name": "بوصلة الحياة", "ar": "وَاجْعَلْ فِي يَوْمِكَ وَقْتًا لِذِكْرِ اللهِ", "en": "Make time in your day to remember Allah."}}
json.dump({"slug": "ep11-waqt", "composition": "combined", "style": "09-andalusian-moral-stories", "status": "draft-awaiting-review", "props": props}, open(f'{E}/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [{"type": "hadith", "collection": "muslim", "number": 2721, "arabic": full, "grade": "Sahih Muslim", "field": "phrase"}],
           "notes": "No repetition count in the narration, so none is shown; not specific to New Year's Eve. The talk quotes no verse or hadith; its comparisons about the night are the speaker's own view. The closing message is editorial."},
          open(f'{E}/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(props, open('renders/_tmp/c11.json', 'w'), ensure_ascii=False)
