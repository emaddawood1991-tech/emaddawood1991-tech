"""Builds episode.json and sources.json from verified texts. Run from Islamic-Studio/."""
import json, unicodedata
from pathlib import Path
HERE = Path(__file__).parent
Q = {(v["chapter"], v["verse"]): v["text"] for v in json.loads(Path(".cache/quran-simple.json").read_text())["quran"]}
BASMALA = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
# the dataset prefixes the basmala (4 words) to verse 1; it is shown on its own line
def sura(n, count): return [" ".join(Q[(n, a)].split()[4 if a == 1 else 0:]) for a in range(1, count + 1)]
claims = []
def hadith(col, num, text, grade): claims.append({"type": "hadith", "collection": col, "number": num, "arabic": text, "grade": grade})

items = []
def item(pages, source, count=1, per=1.7, size=78, label=None):
    items.append({"pages": pages, "source": source, "count": count, "per": per, "size": size,
                  "label": label or {1: "مرة واحدة", 3: "ثلاث مرات", 33: "ثلاثا وثلاثين"}[count]})

hadith("muslim", 591, "أَسْتَغْفِرُ اللَّهَ", "Sahih (Muslim)")
item([["أَسْتَغْفِرُ اللَّهَ"]], "صحيح مسلم ٥٩١", 3, 2.8, 112)
t = "اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ تَبَارَكْتَ ذَا الْجَلاَلِ وَالإِكْرَامِ"
hadith("muslim", 591, t, "Sahih (Muslim)")
item([["اللَّهُمَّ أَنْتَ السَّلاَمُ", "وَمِنْكَ السَّلاَمُ", "تَبَارَكْتَ ذَا الْجَلاَلِ وَالإِكْرَامِ"]], "صحيح مسلم ٥٩١", per=10, size=76)
a = ["لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ", "لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", "وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ"]
b = ["اللَّهُمَّ لاَ مَانِعَ لِمَا أَعْطَيْتَ", "وَلاَ مُعْطِيَ لِمَا مَنَعْتَ", "وَلاَ يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ"]
hadith("muslim", 593, " ".join(a + b), "Sahih (al-Bukhari 844, Muslim 593)")
item([a + b], "البخاري ٨٤٤ · مسلم ٥٩٣", per=18, size=58)
c = ["لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ", "لاَ إِلَهَ إِلاَّ اللَّهُ وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ", "لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ", "وَلَهُ الثَّنَاءُ الْحَسَنُ", "لاَ إِلَهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ", "وَلَوْ كَرِهَ الْكَافِرُونَ"]
hadith("muslim", 594, " ".join(a + c), "Sahih (Muslim)")
item([a, c], "صحيح مسلم ٥٩٤", per=30, size=62)
t = "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ"
hadith("abudawud", 1522, t, "Sahih (al-Albani)")
item([["اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ", "وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ"]], "أبو داود ١٥٢٢ · صحيح", per=9, size=76)
for t in ("سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "اللَّهُ أَكْبَرُ"):
    item([[t]], "صحيح مسلم ٥٩٧", 33, 1.7, 120)
hadith("muslim", 597, " ".join(a), "Sahih (Muslim)")
item([a], "تمام المائة · صحيح مسلم ٥٩٧", per=12, size=68, label="تمام المائة")
kursi = Q[(2, 255)]
claims.append({"type": "quran", "surah": 2, "ayah": 255, "arabic": kursi})
kl = ["اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ", "لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ", "لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ",
      "مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ", "يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ",
      "وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ", "وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ",
      "وَلَا يَئُودُهُ حِفْظُهُمَا", "وَهُوَ الْعَلِيُّ الْعَظِيمُ"]
norm = lambda s: unicodedata.normalize("NFD", "".join(ch for ch in s if ch not in "ۚۖۗ "))  # mark order differs between editions
assert norm("".join(kl)) == norm(kursi), "Ayat al-Kursi lines differ from the source"
item([kl[:5], kl[5:]], "آية الكرسي · البقرة ٢٥٥ · النسائي في الكبرى، صححه الألباني", per=50, size=60)
for n, count, name in ((112, 4, "سورة الإخلاص"), (113, 5, "سورة الفلق"), (114, 6, "سورة الناس")):
    v = sura(n, count)
    for i, t in enumerate(v):
        claims.append({"type": "quran", "surah": n, "ayah": i + 1, "arabic": t})
    lines = v if n != 114 else [v[0], v[1] + " " + v[2]] + v[3:]
    item([[BASMALA] + lines], f"{name} · أبو داود ١٥٢٣", per={112: 15, 113: 20, 114: 24}[n], size={112: 66, 113: 58, 114: 54}[n])

FPS, INTRO = 30, 90
at, ticks_all = INTRO, []
for it in items:  # text block must stay between the header and the counter
    it["size"] = min(it["size"], int(500 / (1.75 * max(len(p) for p in it["pages"]))))
for it in items:
    step = round(it.pop("per") * FPS)
    local = [30 + step * (k + 1) for k in range(it.pop("count"))]
    it.update(start=at, duration=local[-1] + 30, ticks=local)
    ticks_all += [at + x for x in local]
    at += it["duration"]
total = at + 150
ep = {"slug": "ep07-adhkar", "composition": "adhkar", "status": "draft-awaiting-review", "props": {
    "title": "أذكار ما بعد الصلاة", "items": items, "introFrames": INTRO, "endStart": at, "durationFrames": total,
    "plate": "plates/moonlight.mp4", "plateFrames": 600}}
(HERE / "episode.json").write_text(json.dumps(ep, ensure_ascii=False, indent=1))
(HERE / "sources.json").write_text(json.dumps({"claims": claims, "notes": "After every obligatory prayer. No reward statements shown. Fajr/Maghrib-only additions are not included. Scholars differ whether 'اللهم أعني' is said before or after salam."}, ensure_ascii=False, indent=1))
(HERE / "ticks.json").write_text(json.dumps({"props": {"ticks": ticks_all}}))
print(len(items), "items", len(ticks_all), "ticks", total / FPS, "s")
