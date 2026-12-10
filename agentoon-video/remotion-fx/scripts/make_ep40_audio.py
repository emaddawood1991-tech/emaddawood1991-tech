#!/usr/bin/env python3
"""Ep40 sound design: quiet SFX on the same anchors as the animation + music beds -> episode.json, then
  python3 scripts/make_ep40_audio.py && python3 ../kit/py/build_audio.py mix ../episodes/40-style2-stop-humanize-claude/episode.json && cp ../episodes/40-style2-stop-humanize-claude/audio/mix.wav public/audio/ep40-mix.wav"""
import json
E = "../episodes/40-style2-stop-humanize-claude/"; TL = json.load(open("public/data/ep40-timeline.json")); F = 30
L = {l["id"]: l for l in TL["lines"]}; W = TL["words"]; total = TL["frames"] / F
def wa(i, n): return [w for w in W if w["line"] == i][n]["s"] / F
def wf(i, word): return next((w["s"] for w in W if w["line"] == i and w["w"].lower().strip(".,?!:'\"") == word), L[i]["sf"]) / F
def sa(scene): return (min(l["sf"] for l in TL["lines"] if l["scene"] == scene) - 4) / F
S = []; add = lambda n, t, g=0.4, **k: S.append({"name": n, "t": round(t, 3), "gain": g, **k})
# hook: soft impact, scanning ticks on the red highlights, typing "humanize", strike
add("pop", 0.1, 0.45)
for a in (6, 20, 34, 48): add("tick", a / F, 0.3)
th = wf("h1", "humanize") - 4 / F; add("type", th, 0.22, dur=0.3, cps=28); add("paper", wf("h1", "humanize") + 12 / F, 0.2); add("pop", wf("h1", "humanize") + 24 / F, 0.25)
# wiki: browser opens, prompt typed, headings scanned, thread to Claude
a = sa("wiki"); add("pop", a + 10 / F, 0.3); add("pop", a + 30 / F, 0.28)
add("type", wa("w1", 0) + 4 / F, 0.22, dur=150 / 36, cps=36)
for i in range(3): add("tick", a + (50 + i * 12) / F, 0.24)
add("chime", L["w2"]["sf"] / F + 0.6, 0.26)
# patterns: checklist rows pop, comparison swaps
for w in ("repetitive", "exaggerated", "predictable", "unnecessary"): add("pop", wf("p1", w), 0.26); add("tick", wf("p1", w) + 0.12, 0.2)
for i in range(3): add("click", L["p2"]["sf"] / F + i * 1.0 + 0.5, 0.26)
add("chime", L["p3"]["sf"] / F + 0.5, 0.24)
# skill: terminal typing, folder tree, file lines, slash command, ready
add("type", L["s1"]["sf"] / F + 0.2, 0.2, dur=min(4.2, 300 / 52), cps=52)
ta = L["s2"]["sf"] / F - 0.2
for i in range(4): add("pop", ta + 0.5 + i * 0.27, 0.22)
fa = wa("s2", 2)
for i in range(9): add("tick", fa + i * 0.2, 0.18)
sl = L["s3"]["sf"] / F + 0.67; add("click", sl, 0.34); add("pop", sl + 0.1, 0.28); add("chime", sl + 0.75, 0.34)
# before / after: red highlights, strike removal, typed result, green confirm
b = L["b2"]["sf"] / F
for i in range(4): add("tick", b - 1.0 + i * 0.3, 0.24)
for i in range(4): add("paper", b + 2.3 + i * 0.13, 0.16)
add("type", b + 4.35, 0.22, dur=len("Consistency means more than posting content. It means showing up as yourself, and over time that builds growth and a community.") / 30, cps=30)
add("chime", L["b3"]["sf"] / F + 0.5, 0.32)
# use cases: cards in, each card lit as the robot passes
u = sa("use")
for i in range(3): add("pop", u + 0.3 + i * 0.27, 0.26)
for t in (20, 85, 150): add("tick", u + t / F, 0.26); add("pop", u + (t + 3) / F, 0.2)
for i in range(7): add("step", u + 0.8 + i * 0.526, 0.2)
# CTA: flow steps, save + follow
c = sa("cta")
for i in range(5): add("pop", c + (14 + i * 10) / F, 0.24)
add("chime", c + 1.4, 0.3); add("sparkle", L["c3"]["sf"] / F, 0.14); add("chime", wf("c3", "follow") + 0.1, 0.28)
json.dump({"total": round(total, 2), "music": [{"t0": 0, "t1": round(sa("wiki"), 2), "mood": "hook"}, {"t0": round(sa("wiki"), 2), "t1": round(sa("cta"), 2), "mood": "demo"}, {"t0": round(sa("cta"), 2), "t1": round(total, 2), "mood": "result"}], "sfx": sorted(S, key=lambda x: x["t"])}, open(E + "episode.json", "w"), indent=1)
print(len(S), "sfx")
