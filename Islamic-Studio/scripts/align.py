#!/usr/bin/env python3
"""Time each caption word against CTC character timestamps.
Usage: align.py <tokens.json [[char,sec],...]> <lines.txt> <out.json>
lines.txt: one caption per line; a leading * on a word marks golden emphasis."""
import difflib, json, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from verify import skeleton

def norm(s):
    return skeleton(s).replace("ة", "ه").replace(" ", "")

tokens = [(norm(t), s) for t, s in json.load(open(sys.argv[1]))]
hyp = "".join(t for t, _ in tokens)
times = [s for t, s in tokens for _ in t]
lines = [l.split() for l in open(sys.argv[2], encoding="utf-8").read().splitlines() if l.strip()]
ref, owner = "", []
words = [w for l in lines for w in l]
for i, w in enumerate(words):
    n = norm(w.lstrip("*")); ref += n; owner += [i] * len(n)
first, matched = {}, 0
for a, b, n in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_matching_blocks():
    matched += n
    for k in range(n):
        first.setdefault(owner[a + k], times[b + k])
# unmatched words are interpolated between their neighbours
known = sorted(first)
t = [first.get(i) for i in range(len(words))]
for i in range(len(words)):
    if t[i] is None:
        lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
        a = first[lo] if lo is not None else 0; b = first[hi] if hi is not None else a + 0.4
        t[i] = a + (b - a) * (i - (lo if lo is not None else -1)) / ((hi if hi is not None else i + 1) - (lo if lo is not None else -1))
out, i = [], 0
for l in lines:
    ws = []
    for w in l:
        ws.append({"w": w.lstrip("*"), "t": round(max(t[i], ws[-1]["t"] + 0.08 if ws else 0), 2), **({"gold": True} if w.startswith("*") else {})}); i += 1
    out.append({"words": ws})
for n, l in enumerate(out):
    nxt = out[n + 1]["words"][0]["t"] if n + 1 < len(out) else l["words"][-1]["t"] + 1.6
    l["end"] = round(min(nxt - 0.05, l["words"][-1]["t"] + 1.8), 2)
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
print(f"{len(words)} words, {matched / max(len(ref), 1):.0%} of characters matched to audio")
