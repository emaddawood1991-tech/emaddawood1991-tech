#!/usr/bin/env python3
"""Export Arabic and English SRT files. Fails if any caption lacks its English translation.
Usage: srt.py <episode.json> <out-basename>   -> <out-basename>.ar.srt and .en.srt"""
import json, sys

def stamp(s):
    ms = round(s * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

lines = json.load(open(sys.argv[1], encoding="utf-8"))["props"]["lines"]
missing = [i + 1 for i, l in enumerate(lines) if not l.get("en", "").strip()]
if missing:
    sys.exit(f"bilingual is the default: captions {missing} have no English translation")
for lang, text in (("ar", lambda l: " ".join(w["w"] for w in l["words"])), ("en", lambda l: l["en"])):
    cues = [f"{i + 1}\n{stamp(l['words'][0]['t'])} --> {stamp(l['end'])}\n{text(l)}\n" for i, l in enumerate(lines)]
    open(f"{sys.argv[2]}.{lang}.srt", "w", encoding="utf-8").write("\n".join(cues))
print(f"{len(lines)} cues -> {sys.argv[2]}.ar.srt, .en.srt")
