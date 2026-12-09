#!/usr/bin/env python3
"""Ep39 sound design: episode.json for kit/py/build_audio.py mix (quiet SFX synced to the same anchors as the animation + music beds).
  python3 scripts/make_ep39_audio.py && python3 ../kit/py/build_audio.py mix ../episodes/39-style2-google-alone-not-enough/episode.json"""
import json
E = "../episodes/39-style2-google-alone-not-enough/"; TL = json.load(open("public/data/ep39-timeline.json")); F = 30
L = {l["id"]: l for l in TL["lines"]}; W = TL["words"]; total = TL["frames"] / F
def wa(i, n): return [w for w in W if w["line"] == i][n]["s"] / F
def wf(i, word): return next((w["s"] for w in W if w["line"] == i and w["w"].lower().strip(".,?!:'") == word), L[i]["sf"]) / F
def sa(scene): return (min(l["sf"] for l in TL["lines"] if l["scene"] == scene) - 4) / F
S = []; add = lambda n, t, g=0.4, **k: S.append({"name": n, "t": round(t, 3), "gain": g, **k})
# hook: soft impact, steps, ghost branches, pointing
add("pop", 0.1, 0.5); add("paper", 0.25, 0.14)
for k in range(5): add("step", 0.15 + k * 0.526, 0.22)
for i in range(4): add("tick", 0.85 + i * 0.12, 0.26)
t4 = wf("s1c", "four")
for i in range(4): add("tick", t4 + i * 16 / F, 0.3)
# eco: three searches + diagram
for q, a in (("best restaurant near me", wf("s2a", "maps") - 40 / F), ("physiotherapy clinic near me", wf("s2a", "search") - 30 / F), ("best local car wash", wf("s2a", "ai") - 40 / F)):
    add("pop", a, 0.32); add("type", a + 8 / F, 0.22, dur=len(q) / 16, cps=16); add("click", a + 8 / F + len(q) / 16 + 0.1, 0.3); add("pop", a + 8 / F + len(q) / 16 + 0.3, 0.26)
d0 = L["s2b"]["sf"] / F + 4 / F
for i in range(4): add("pop", d0 + i * 8 / F, 0.24)
add("chime", d0 + 1.5, 0.3)
# dives (dark transitions)
for sc in ("apple", "nap", "cta"): add("whoosh", sa(sc) - 14 / F, 0.28); add("paper", sa(sc) + 14 / F, 0.12)
# platforms: card in, chips/typing, root grows, connection chime on completion
add("pop", sa("apple") + 12 / F, 0.3)
for i in range(4): add("tick", L["s3b"]["sf"] / F + 8 / F + i * 7.5 / F * 4, 0.26)
add("pop", sa("bing") + 10 / F, 0.3); add("type", sa("bing") + 24 / F, 0.22, dur=len("physiotherapy clinic near me") / 15, cps=15); add("click", sa("bing") + 24 / F + 1.95, 0.3); add("pop", sa("bing") + 24 / F + 2.2, 0.26)
add("pop", sa("yelp") + 10 / F, 0.3)
for i in range(5): add("tick", sa("yelp") + (24 + i * 6.8) / F, 0.22)
for i in range(3): add("pop", sa("yelp") + (40 + i * 14) / F, 0.2)
add("pop", sa("bbb") + 10 / F, 0.3)
for i in range(3): add("tick", sa("bbb") + (18 + i * 10) / F, 0.24)
add("pop", sa("bbb") + 34 / F, 0.24)
for sc, ln, wi in (("apple", "s3a", 3), ("bing", "s4a", 1), ("yelp", "s5a", 1), ("bbb", "s6a", 2)):
    t = wa(ln, wi) - 4 / F; add("sparkle", t, 0.1); add("chime", t + 44 / F + 0.05, 0.34)       # root grows (44 f), then the node confirms
# NAP: red mismatches flash, corrections, green checks
nf = [max(sa("nap") * F + 60 + i * 34, wa("s7c", 0) * F - 150 + i * 40) for i in range(4)]
for i in range(4): add("tick", sa("nap") + (14 + i * 6 + 14) / F, 0.2)
for t in nf: add("click", t / F + 0.0, 0.34); add("chime", t / F + 0.45, 0.26)
# CTA: everything connected, save/follow
add("chime", sa("cta") + 0.9, 0.3); add("sparkle", sa("cta") + 1.2, 0.14); add("pop", L["s8c"]["sf"] / F, 0.3); add("chime", wf("s8c", "follow") + 0.1, 0.28)
json.dump({"total": round(total, 2), "music": [{"t0": 0, "t1": round(sa("apple"), 2), "mood": "hook"}, {"t0": round(sa("apple"), 2), "t1": round(sa("nap"), 2), "mood": "demo"}, {"t0": round(sa("nap"), 2), "t1": round(total, 2), "mood": "result"}], "sfx": sorted(S, key=lambda c: c["t"])}, open(E + "episode.json", "w"), indent=1)
print(len(S), "sfx")
