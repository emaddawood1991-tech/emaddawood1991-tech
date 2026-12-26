"""Builds episode.json and sources.json from two source clips. Run from Islamic-Studio/."""
import json, subprocess
E = 'episodes/ep09-ehtiram'
CUT1, GAP, CUT2 = 40.0, 2.2, 26.35          # clip 1 ends before its outro; silent card; clip 2 before its outro
OFF = {1: 0.0, 2: CUT1 + GAP}
END = OFF[2] + CUT2                          # end of speech
ref = {v["verse"]: v["text"] for v in json.load(open('.cache/quran-simple.json'))["quran"] if v["chapter"] == 112}
ref[1] = " ".join(ref[1].split()[4:])        # the dataset prefixes the basmala to verse 1
tr = {v["verse"]: v["text"] for v in json.load(open('.cache/quran-en.json'))["quran"] if v["chapter"] == 112}
# Saheeh International punctuation (the dataset drops the closing marks)
for k, end in {1: ",", 2: ".", 3: ",", 4: '."'}.items(): tr[k] = tr[k].rstrip(' ,."') + end
rows = [l.split("|") for l in open(f'{E}/captions.tsv', encoding='utf-8').read().splitlines()]

# CTC timing where it agrees with the hand-checked cue window, else proportional to letters
ctc = {}
for n in (1, 2):
    open(f'/tmp/cap{n}.txt', 'w').write("\n".join(ref[int(r[3][1])] if r[3].startswith("Q") else r[3] for r in rows if int(r[0]) == n))
    subprocess.run(['python3', 'scripts/align.py', f'{E}/s{n}/ctc-tokens.json', f'/tmp/cap{n}.txt', f'/tmp/al{n}.json'], check=True)
    ctc[n] = json.load(open(f'/tmp/al{n}.json'))

lines, verses, used = [], [], {1: 0, 2: 0}
for n, a, b, ar, en in rows:
    n, a, b = int(n), float(a), float(b)
    al = ctc[n][used[n]]["words"]; used[n] += 1
    q = ar.startswith("Q")
    words = (ref[int(ar[1])] if q else ar).split()
    times = [w["t"] for w in al]
    if not (abs(times[0] - a) < 0.35 and times[-1] < b - 0.15 and all(y - x > 0.06 for x, y in zip(times, times[1:]))):
        sizes = [len(w) + 1 for w in words]; total = sum(sizes)
        times = [a + (b - a) * 0.85 * sum(sizes[:i]) / total for i in range(len(words))]
    ws = [{"w": w.lstrip("*"), "t": round(t + OFF[n], 2), **({"gold": True} if w.startswith("*") else {})} for w, t in zip(words, times)]
    ws[0]["t"] = round(a + OFF[n], 2)
    line = {"words": ws, "end": round(b + OFF[n], 2), "en": tr[int(ar[1])] if q else en}
    if q:
        line["hidden"] = True
        k = int(ar[1])
        verses.append({"text": ref[k], "en": tr[k], "reference": f"سورة الإخلاص · الآية {'١٢٣٤'[k-1]}", "at": [a, b], "top": 280})
    lines.append(line)

def S(a, b, v, shade=0.18, env="hall-of-dialogue", move=None): return {"start": round(a, 2), "end": round(b, 2), "environment": env, "vignette": v, "shade": shade, **({"move": move} if move else {})}
o = OFF[2]
sc = [S(0, 2.75, "hallOpening", 0.15, move="throughArches"), S(2.75, 8.05, "hallQuran", 0.35, move="pushIn"),
      S(8.05, 11.9, "hallAsk", move="hallWide"), S(11.9, 17.45, "hallAnswer", move="lateral"),
      S(17.45, 19.0, "hallPurchase", move="pullBack"), S(19.0, 20.65, "hallCongratulate", move="reveal"), S(20.65, 23.25, "hallWedding", move="hallWide"),
      S(23.25, 26.5, "hallMedicine", move="lateral"), S(26.5, 30.05, "hallEngineering", move="pullBack"),
      S(30.05, 34.45, "hallGift", move="hallWide"), S(34.45, 36.85, "hallNeighbours", move="reveal"), S(36.85, 40.0, "hallBalance", 0.35, move="pushIn"),
      S(40.0, o, "hallLibrary", 0.2, "library"),
      S(o, o + 3.5, "hallStudyBoth", 0.3, "library"), S(o + 3.5, o + 6.95, "hallStudyOpen", 0.3, "library", "pushIn"),
      S(o + 6.95, o + 11.6, "hallStudyPoint", 0.3, "library"), S(o + 11.6, o + 13.5, "hallSearch", 0.35, "library", "pushIn"),
      S(o + 13.5, o + 17.35, "hallStudyReply", 0.3, "library", "lateral"), S(o + 17.35, o + 20.05, "hallEvidence", 0.35, "library"),
      S(o + 20.05, o + 22.65, "hallStudyBoth", 0.3, "library", "pullBack"), S(o + 22.65, o + 25.15, "hallEvidence", 0.35, "library", "pushIn"),
      S(o + 25.15, END, "hallCompass", 0.3, "library"), S(END, END + 2.6, "hallEnding", 0.1, move="waterLevel"), S(END + 2.6, END + 6.0, "none", 0.4, move="waterLevel")]
end_at = round(END + 2.6, 2)
ep = {"slug": "ep09-ehtiram", "composition": "story", "style": "09-andalusian-moral-stories", "status": "draft-awaiting-review", "props": {
    "title": "بين احترام الآخرين والثبات على العقيدة", "duration": round(END + 6.0, 2), "scenes": sc, "lines": lines, "verses": verses,
    "brand": "بوصلة الحياة", "endAt": end_at,
    "heading": {"ar": "هل احترام الآخرين يعني موافقتهم؟", "en": "Does respecting others mean agreeing with them?", "at": [0.0, 4.0]},
    "note": "رأي المتحدث · ويرى المسيحيون أن نصوصًا في الإنجيل تدلّ على ألوهية المسيح\n\u2066The speaker's view. Christians hold that Gospel passages affirm Jesus's divinity.\u2069",
    "noteAt": [round(o + 11.6, 2), round(o + 17.3, 2)],
    "reflection": "نحترم الآخرين ونتمسّك بإيماننا", "reflectionEn": "We respect others and remain true to our faith.", "reflectionAt": [round(END, 2), end_at],
    "credit": "بين احترام الآخرين والثبات على العقيدة\nRespecting Others While Staying True to Faith\nالصوت الأصلي: \u2066@occzzx · @sy.lense.ai\u2069"}}
json.dump(ep, open(f'{E}/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [{"type": "quran", "surah": 112, "ayah": k, "arabic": ref[k]} for k in (1, 2, 3, 4)],
           "notes": "Verses checked against the Quran datasets; English is Saheeh International. Everything about greetings, scripture and interpretation is the speakers' own argument. The note about the Christian view and the closing line are editorial."},
          open(f'{E}/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(ep["props"], open('renders/_tmp/a9.json', 'w'), ensure_ascii=False)
open(f'{E}/audio.json', 'w').write(json.dumps({"cut1": CUT1, "gap": GAP, "cut2": CUT2, "duration": ep["props"]["duration"]}))
print("duration", ep["props"]["duration"], "frames", round(ep["props"]["duration"] * 30))
