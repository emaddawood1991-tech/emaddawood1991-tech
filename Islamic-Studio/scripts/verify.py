#!/usr/bin/env python3
"""Check an episode's religious text against source datasets.
Usage: verify.py <episode-dir>     exit 0 = every claim matched, 1 = blocked.
sources.json: {"claims":[{"type":"quran","surah":3,"ayah":173,"arabic":"..","field":"phrase"},
                         {"type":"hadith","collection":"bukhari","number":4564,"arabic":"..","grade":"..","field":"phrase"}]}
"""
import json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache"
BASE = "https://raw.githubusercontent.com/fawazahmed0"
QURAN = f"{BASE}/quran-api/1/editions/ara-quranuthmanienc.min.json"

def fetch(url, name):
    CACHE.mkdir(exist_ok=True)
    f = CACHE / name
    if not f.exists():
        urllib.request.urlretrieve(url, f)
    return json.loads(f.read_text(encoding="utf-8"))

def skeleton(s):
    """Letters only: drops tashkeel/Quran marks and unifies spelling variants between editions."""
    s = s.replace("\u0670", "")
    s = re.sub(r"[\u0610-\u061a\u064b-\u065f\u06d6-\u06ed\u08d3-\u08ff\u0640\u200c-\u200f]", "", s)
    s = s.replace("\u0621\u064e\u0627", "\u0627").replace("\u0621\u0627", "\u0627")  # Uthmani "hamza + alef" = آ
    s = s.translate(str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ی": "ي", "ى": "ي", "ک": "ك"}))
    return " ".join(re.sub(r"[^\u0621-\u064a ]", " ", s).split())

SIMPLE = f"{BASE}/quran-api/1/editions/ara-quransimple.min.json"  # everyday spelling, as shown on screen

def source_text(c):
    if c["type"] == "quran":
        for url, name in ((QURAN, "quran.json"), (SIMPLE, "quran-simple.json")):
            for v in fetch(url, name)["quran"]:
                if v["chapter"] == c["surah"] and v["verse"] == c["ayah"] and skeleton(c["arabic"]) in skeleton(v["text"]):
                    return v["text"]
    elif c["type"] == "hadith":
        col = c["collection"]
        for h in fetch(f"{BASE}/hadith-api/1/editions/ara-{col}.min.json", f"{col}.json")["hadiths"]:
            # arabicnumber is the conventional numbering (e.g. Muslim 2137 = 2137.0x)
            if int(float(h.get("arabicnumber") or 0)) == c["number"] and skeleton(c["arabic"]) in skeleton(h["text"]):
                return h["text"]
    return None

def main(ep):
    ep = Path(ep)
    episode = json.loads((ep / "episode.json").read_text(encoding="utf-8"))
    sources = json.loads((ep / "sources.json").read_text(encoding="utf-8"))
    claims = sources.get("claims", [])
    # a talk that quotes nothing must say so explicitly, and may not show a verse card
    none = not claims and sources.get("no_quotations") is True and not episode["props"].get("verse")
    results, ok = [], bool(claims) or none
    for c in claims:
        src = source_text(c)
        match = bool(src) and skeleton(c["arabic"]) in skeleton(src)
        if match and c["type"] == "hadith" and not c.get("grade"):
            match = False
        shown = episode["props"].get(c.get("field", ""), "")
        if c.get("field") and shown != c["arabic"]:
            match = False
        ok &= match
        ref = f"Quran {c.get('surah')}:{c.get('ayah')}" if c["type"] == "quran" else f"{c.get('collection')} {c.get('number')}"
        results.append({"reference": ref, "matched": match, "sourceExcerpt": (src or "")[-400:]})
    if none:
        results.append({"reference": "no Quran or hadith quoted or displayed", "matched": True})
    elif not claims:
        results.append({"error": "no claims listed: add every religious text to sources.json"})
    (ep / "verification.json").write_text(json.dumps({"passed": ok, "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    for r in results:
        print("PASS" if r.get("matched") else "FAIL", r.get("reference", r.get("error")))
    return 0 if ok else 1

if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
