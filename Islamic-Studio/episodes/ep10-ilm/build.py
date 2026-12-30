"""Builds episode.json and sources.json. Run from Islamic-Studio/."""
import json, subprocess
E = 'episodes/ep10-ilm'
SPEECH_END, END = 75.3, 77.3
AYAH = json.load(open('.cache/quran-simple.json'))["quran"]
ayah = next(v["text"] for v in AYAH if v["chapter"] == 30 and v["verse"] == 7)
cut = ayah.index("وَهُمْ")
parts = {"Q1": ayah[:cut].strip(), "Q2": ayah[cut:].strip()}
MEANING = {"Q1": "They know the outward aspects of worldly life,", "Q2": "yet they are heedless of the Hereafter."}
rows = [l.split("|") for l in open(f'{E}/captions.tsv', encoding='utf-8').read().splitlines()]
open('/tmp/cap10.txt', 'w').write("\n".join(parts.get(r[2], r[2]) for r in rows))
subprocess.run(['python3', 'scripts/align.py', f'{E}/a/ctc-tokens.json', '/tmp/cap10.txt', '/tmp/al10.json'], check=True)
al = json.load(open('/tmp/al10.json'))
lines = []
for (a, b, ar, en), m in zip(rows, al):
    a, b = float(a), float(b)
    words = parts.get(ar, ar).split()
    times = [w["t"] for w in m["words"]]
    # keep the measured timing only where it agrees with the checked cue window
    if not (abs(times[0] - a) < 0.4 and times[-1] < b - 0.15 and all(y - x > 0.06 for x, y in zip(times, times[1:]))):
        sizes = [len(w) + 1 for w in words]; total = sum(sizes)
        times = [a + (b - a) * 0.85 * sum(sizes[:i]) / total for i in range(len(words))]
    ws = [{"w": w.lstrip("*"), "t": round(t, 2), **({"gold": True} if w.startswith("*") else {})} for w, t in zip(words, times)]
    ws[0]["t"] = a
    line = {"words": ws, "end": b, "en": MEANING.get(ar, en)}
    if ar in parts or ar == "قال":
        line["hidden"] = True   # the verse card shows this; kept for the subtitle files
    lines.append(line)
def S(a, b, v, shade=0.22, env="house-of-knowledge", move=None): return {"start": a, "end": b, "environment": env, "vignette": v, "shade": shade, **({"move": move} if move else {})}
sc = [S(0, 2.4, "kAstrolabe", 0.45, "library", "pushIn"), S(2.4, 5.5, "kScales", 0.25, move="pullBack"),
      S(5.5, 9.4, "kMap", 0.35, "library"), S(9.4, 13.7, "kVerse", 0.35, move="pushIn"),
      S(13.7, 19.85, "kOpen", 0.3, "library", "lateral"), S(19.85, 25.85, "kPaths", 0.45, move="elevate"),
      S(25.85, 29.7, "kParallel", 0.25, move="hallWide"), S(29.7, 37.0, "kWriting", 0.3, "library", "pushIn"),
      S(37.0, 41.75, "kDistance", 0.2, move="reveal"), S(41.75, 43.4, "kStairs", 0.2, move="lateral"),
      S(43.4, 50.0, "kRanking", 0.35, "library"), S(50.0, 56.45, "kService", 0.2, move="pullBack"),
      S(56.45, 63.35, "kGathering", 0.2, "hall-of-dialogue", "lateral"), S(63.35, 66.55, "kPrivileges", 0.3, "hall-of-dialogue", "pushIn"),
      S(66.55, 69.05, "kEmpty", 0.4, "library", "pullBack"), S(69.05, 73.45, "kWeight", 0.35, move="elevate"),
      S(73.45, SPEECH_END, "kTwo", 0.35, "library"), S(SPEECH_END, END, "kReturn", 0.25, move="waterLevel"), S(END, 80.3, "none", 0.4, move="waterLevel")]
ep = {"slug": "ep10-ilm", "composition": "story", "style": "09-andalusian-moral-stories", "status": "draft-awaiting-review", "props": {
    "title": "هل العلم مكانة أم مسؤولية؟", "duration": 80.3, "scenes": sc, "lines": lines, "brand": "بوصلة الحياة", "endAt": END,
    "heading": {"ar": "هل العلم مكانة أم مسؤولية؟", "en": "Is Knowledge a Status or a Responsibility?", "at": [0.0, 5.4]},
    "verses": [{"text": ayah, "en": " ".join(MEANING.values()), "reference": "سورة الروم · الآية ٧", "at": [9.4, 13.7], "top": 270}],
    "note": "ربط الآية بالحضارة البيزنطية من تفسير المتحدث\n\u2066The link to Byzantine civilization is the speaker's reading.\u2069", "noteAt": [5.6, 9.3],
    "reflection": "ماذا فعلتَ بما تعلّمت؟", "reflectionEn": "What have you done with what you learned?", "reflectionAt": [SPEECH_END, END],
    "credit": "الصوت الأصلي: د. نايف بن نهار\n\u2066Original audio: Dr. Nayef bin Nahar\u2069\n\u2066@boslat.alhaya\u2069"}}
json.dump(ep, open(f'{E}/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [{"type": "quran", "surah": 30, "ayah": 7, "arabic": ayah}],
           "notes": "English is a meaning translation. The reading of the verse as addressed to Byzantine civilization, and the views on academics and rankings, are the speaker's own. The closing question is editorial."},
          open(f'{E}/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(ep["props"], open('renders/_tmp/a10.json', 'w'), ensure_ascii=False)
