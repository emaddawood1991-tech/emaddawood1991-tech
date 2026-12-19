#!/usr/bin/env python3
"""Lint an Agentoon.ai retention map (episodes/NN-*/data/retention-map.json) BEFORE production.
Finds structural errors and BORING sections (long stretches with no new reason to continue, no visual change, silent or idle rows).
The map is a creative hypothesis, not analytics. Exit 1 on errors; warnings and BORING rows are reported (fix them before rendering).
Usage: python3 retention-lint.py <retention-map.json>"""
import json, re, sys

PHASES = ["HOOK", "BOOST", "VALUE", "REHOOK", "PROOF", "PAYOFF", "CTA"]
HOOK_TYPES = ("result first", "problem first", "surprising number", "unexpected comparison", "common mistake", "confound", "challenge",
              "fact", "before/after", "before-after", "unexpected demo", "question", "statistic", "preview",
              "new information", "surprising feature", "real demonstration", "transformation", "new question", "unexpected result",
              "problem then solution", "comparison", "reaction", "command", "technique", "step change")
STATUS = {"verified", "illustrative", "hypothetical", "simulated", "recreated", "reported"}
err, warn, boring = [], [], []

def main(path):
    m = json.load(open(path)); meta = m.get("meta", {}); rows = m.get("rows", [])
    if not rows: sys.exit("FAIL: no rows")
    dur = float(meta.get("duration_s", rows[-1]["t1"]))
    if not meta.get("promise"): err.append("meta.promise missing (the hook's promise that PAYOFF delivers)")
    if dur > 110: err.append(f"duration {dur}s > 110 s maximum (needs owner approval)")
    elif dur > 90: warn.append(f"duration {dur}s > 90 s: confirm the subject needs it")
    prev_end = 0.0; order = []
    for i, r in enumerate(rows):
        tag = f"row {i + 1} [{r.get('t0')}-{r.get('t1')} {r.get('phase')}]"
        for k in ("t0", "t1", "phase", "narration", "information", "visual", "motion", "robot", "risk"):
            if r.get(k) in (None, ""): err.append(f"{tag}: missing '{k}'")
        if r.get("t0") is None or r.get("t1") is None: continue
        t0, t1 = float(r["t0"]), float(r["t1"]); ph = str(r.get("phase", "")).upper().replace("-", "").replace(" ", "")
        if ph not in PHASES: err.append(f"{tag}: phase must be one of {PHASES}"); continue
        order.append(ph)
        if t1 <= t0: err.append(f"{tag}: t1 <= t0")
        if t0 - prev_end > 0.6: err.append(f"{tag}: {t0 - prev_end:.1f}s gap after the previous row (silent or uncovered time)")
        prev_end = max(prev_end, t1); span = t1 - t0
        if span > 6 and int(r.get("changes", 1)) < 2: boring.append(f"{tag}: {span:.1f}s with fewer than 2 visual changes")
        elif span > 4 and int(r.get("changes", 1)) < 1: boring.append(f"{tag}: {span:.1f}s with no visual change")
        if str(r.get("risk", "")).lower() == "high": boring.append(f"{tag}: marked HIGH attention risk -> {r.get('information', '')[:70]}")
        robot = str(r.get("robot", "")).lower()
        if robot not in ("none", "n/a") and r.get("legs_visible") is not True: err.append(f"{tag}: robot appears but legs_visible is not true (permanent rule: legs must show)")
        if ph in ("HOOK", "BOOST", "REHOOK") and not r.get("hook"): err.append(f"{tag}: {ph} row needs a 'hook' type from hook-library.md")
        if ph == "REHOOK" and (not r.get("information") or len(str(r.get("information"))) < 8): err.append(f"{tag}: a re-hook must ADVANCE the story: fill 'information' with the new content")
        if r.get("hook") and not any(h in str(r["hook"]).lower() for h in HOOK_TYPES): warn.append(f"{tag}: hook type '{r['hook']}' is not in the library list (add it to hook-library.md if it is a real new pattern)")
        if re.search(r"\b(transition|whip|pulse|wipe)\b", str(r.get("hook", "")).lower()) and not re.search(r"\binfo|new|result|demo|question\b", str(r.get("information", "")).lower()):
            warn.append(f"{tag}: re-hook looks like a transition only; it must carry information")
        for c in r.get("claims", []):
            if c.get("status") not in STATUS: err.append(f"{tag}: claim '{str(c.get('text'))[:40]}' needs status in {sorted(STATUS)}")
            if c.get("status") == "verified" and not c.get("source"): err.append(f"{tag}: verified claim '{str(c.get('text'))[:40]}' has no source")
        if re.search(r"\b(guarantee|guaranteed|always works|100%|will make you)\b", str(r.get("narration", "")).lower()): warn.append(f"{tag}: guarantee-style wording in narration")
    # structure
    if order[0] != "HOOK": err.append("first row must be HOOK")
    if order[-1] != "CTA": err.append("last row must be CTA")
    if "PAYOFF" not in order: err.append("no PAYOFF row")
    elif "CTA" in order and order.index("PAYOFF") > len(order) - 1 - order[::-1].index("CTA"): err.append("PAYOFF must come before CTA")
    for need in ("BOOST", "VALUE", "PROOF"):
        if need not in order: err.append(f"no {need} row")
    hk = [r for r in rows if str(r.get("phase", "")).upper().replace("-", "") == "HOOK"]
    if hk and float(hk[0]["t0"]) > 0.05: err.append("HOOK must start at 0 s")
    if hk and float(hk[-1]["t1"]) > 3.6: err.append(f"HOOK ends at {hk[-1]['t1']}s: complete it by 3 s")
    bo = [r for r in rows if str(r.get("phase", "")).upper() == "BOOST"]
    if bo and (float(bo[0]["t0"]) > 3.6 or float(bo[0]["t1"]) > 10.6): err.append("BOOST must sit inside 3-10 s")
    cta = [r for r in rows if str(r.get("phase", "")).upper() == "CTA"]
    if cta and float(cta[-1]["t1"]) - float(cta[0]["t0"]) > 8: warn.append("CTA/ending longer than 8 s: keep it short")
    rh = sum(1 for o in order if o == "REHOOK")
    need = max(2, int(dur // 9) - 1)
    if rh < need: err.append(f"only {rh} RE-HOOK rows; a {dur:.0f}s video needs about {need}+ (one every 5-8 s)")
    # reason-to-continue gaps
    ev = sorted(float(r["t0"]) for r in rows if r.get("hook") or str(r.get("phase", "")).upper() == "PAYOFF")
    end_t = float(cta[0]["t0"]) if cta else dur       # the CTA tail is not a gap to fill
    for a, b in zip(ev, ev[1:] + [end_t]):
        if b - a > 8.6: boring.append(f"{a:.0f}s -> {b:.0f}s: {b - a:.0f}s with no new reason to continue (needs a re-hook every 5-8 s)")
    pay = [r for r in rows if str(r.get("phase", "")).upper() == "PAYOFF"]
    if pay and not pay[-1].get("delivers_promise"): err.append("PAYOFF row must set delivers_promise: true and actually deliver meta.promise")
    # pace estimate
    words = sum(len(str(r.get("narration", "")).split()) for r in rows)
    wpm = words / (dur / 60) if dur else 0
    if wpm < 130 or wpm > 185: warn.append(f"estimated {wpm:.0f} wpm over the whole map (target speaking pace 155-170; whole-video average is lower because of CTA/silence)")
    print(f"retention map: {path}\n  rows {len(rows)}  duration {dur:.0f}s  re-hooks {rh}  words {words}  ~{wpm:.0f} wpm")
    for e in err: print("ERROR  ", e)
    for w in warn: print("WARN   ", w)
    for b in boring: print("BORING ", b)
    if not (err or warn or boring): print("PASS   no structural errors, no boring sections")
    elif not err: print(f"RESULT {len(warn)} warning(s), {len(boring)} boring section(s): fix BORING rows before rendering")
    else: print(f"RESULT FAIL: {len(err)} error(s)")
    sys.exit(1 if err else 0)

if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
