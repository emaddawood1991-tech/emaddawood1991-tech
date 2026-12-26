"""Builds episode.json and sources.json. Run from Islamic-Studio/."""
import json
lines = json.load(open('episodes/ep08-najjini/lines.json'))
en = open('episodes/ep08-najjini/captions-en.txt').read().splitlines()
assert len(en) == len(lines), "every Arabic caption needs its English translation"
for l, t in zip(lines, en):
    l["en"] = t
lines[-1]["end"] = 34.2
def S(a, b, v, shade=0.3, env="library", move=None): return {"start": a, "end": b, "environment": env, "vignette": v, "shade": shade, **({"move": move} if move else {})}
sc = [S(0, 4.5, "dlgAsk", move="pullBack"), S(4.5, 6.4, "dlgReply"), S(6.4, 8.55, "dlgQuestion", 0.4), S(8.55, 10.3, "dlgReply"),
      S(10.3, 12.1, "dlgAsk"), S(12.1, 13.55, "dlgReply"), S(13.55, 15.3, "dlgDebate"), S(15.3, 20.3, "dlgWritten", 0.35, move="pushIn"),
      S(20.3, 24.2, "dlgEnvoy", 0.3, "gardens"), S(24.2, 28.7, "dlgTask", 0.3, "gardens"), S(28.7, 30.85, "dlgDebate"), S(30.85, 32.75, "dlgCrossroads", 0.35, "cordoba"),
      S(32.75, 34.6, "dlgAnswer"), S(34.6, 38.8, "none", 0.4)]
ep = {"slug": "ep08-najjini", "composition": "story", "style": "09-andalusian-moral-stories", "status": "draft-awaiting-review", "props": {
    "title": "لماذا كان يدعو الله أن ينجيه؟", "duration": 38.8, "scenes": sc, "lines": lines, "brand": "بوصلة الحياة", "endAt": 34.6,
    "heading": {"ar": "لماذا كان يدعو الله أن ينجيه؟", "en": "Why Did He Ask God to Save Him?", "at": [0.2, 6.3]},
    "note": "حوار بين متحاورين، والآراء تعبّر عن أصحابها\n\u2066A discussion: the views are the speakers' own.\u2069", "noteAt": [8.7, 14.5],
    "credit": "الصوت الأصلي: الشيخ زين خير الله مع كرم حلوم · برنامج الغرفة ٧\n\u2066Original audio: Sheikh Zain Khairallah with Karam Halloum\u2069"}}
json.dump(ep, open('episodes/ep08-najjini/episode.json', 'w'), ensure_ascii=False, indent=1)
json.dump({"claims": [], "no_quotations": True, "notes": "The clip quotes no Quran verse or hadith; none is displayed. The argument and its analogy are the speakers' own, from an interfaith discussion. No scripture is added on screen."},
          open('episodes/ep08-najjini/sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump(ep["props"], open('renders/_tmp/a8.json', 'w'), ensure_ascii=False)
