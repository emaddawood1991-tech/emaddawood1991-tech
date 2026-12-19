#!/usr/bin/env python3
"""Pull per-frame measured data (angle, tracked anchors, chapter) out of the skill's own build/data.js for each film we built with make.py."""
import json, os, sys
S = os.environ.get("ANATOMY_OUT", "/tmp/claude-0/s/737012913194/scratchpad/anat/out"); out = {}
for m, key in (("biceps-curl", "biceps"), ("push-up", "pushup"), ("calf-raise", "calf")):
    p = f"{S}/{m}/build/data.js"
    if not os.path.exists(p): print("missing", m); continue
    t = open(p).read(); D = json.loads(t[t.index("{"):t.rindex("}") + 1])
    fr = D["frames"]; ks = [k for k in fr[0] if k not in ("bg", "anchors", "path", "log", "comp", "tissue", "div", "mover", "moverSub", "tempo")]
    anc = sorted(fr[0].get("anchors", {}))
    out[key] = {"ks": ks, "anchorKeys": anc, "chapters": [{"t0": c["t0"], "t1": c["t1"], "title": c.get("title", ""), "view": c.get("view", "")} for c in D["chapters"]],
                "ang": [round(f["ang"], 1) for f in fr], "chap": [f["chap"] for f in fr],
                "anchors": {k: [([round(f["anchors"][k][0]), round(f["anchors"][k][1])] if f["anchors"].get(k) else None) for f in fr] for k in anc}, "extra": {k: [f.get(k) for f in fr] for k in ks if k not in ("ang", "chap") and isinstance(fr[0].get(k), (int, float))}}
    print(key, "frames", len(fr), "keys", ks, "anchors", anc, "ang", min(out[key]["ang"]), max(out[key]["ang"]))
json.dump(out, open("public/data/ep51-anatomy.json", "w"))
