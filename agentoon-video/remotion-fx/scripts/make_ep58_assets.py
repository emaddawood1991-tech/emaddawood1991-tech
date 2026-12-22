#!/usr/bin/env python3
"""Ep58 (Class 05) real-asset crops. Inputs (not committed): full-page screenshots of the official Claude help articles + claude.com/download captured with Firecrawl on 2026-12-22,
and the PNG renders (LibreOffice) of the example Excel/Word files built from the demo data (episodes/58-*/resources/demo). Outputs: public/ep58/src (committed)."""
from PIL import Image
import sys
IN = sys.argv[1] if len(sys.argv) > 1 else "/tmp/c5"; OUT = "public/ep58/src/"
def crop(src, box, name):
    im = Image.open(f"{IN}/{src}.png").convert("RGB"); c = im.crop(box); c.save(OUT + name); print(name, c.size)
crop("start", (320, 345, 890, 745), "art-avail.png")        # Availability: paid plans, desktop download
crop("start", (320, 2950, 890, 3460), "art-runs.png")       # How Claude Cowork runs your tasks (the five steps)
crop("start", (320, 3555, 890, 3790), "art-req.png")        # Requirements: paid subscription, desktop for local files
crop("start", (320, 3820, 890, 3975), "art-note.png")       # Start a Cowork session note (new experience)
crop("download", (320, 548, 860, 1165), "art-download.png") # claude.com/download: desktop + mobile cards
crop("unified", (320, 4690, 890, 4895), "art-usage.png")    # How usage works
crop("unified", (320, 4905, 890, 5150), "art-brief.png")    # Get started: outcome, format, inputs
crop("unified", (320, 3215, 890, 3580), "art-steer.png")    # Choose how much Claude checks with you
crop("unified", (320, 2490, 890, 2625), "art-del.png")      # asks before permanently deleting files
# tracker: detect the table geometry in the render (header band, column lines, row lines) so highlights always line up
import numpy as np, json
tim = Image.open(f"{IN}/img/tracker-1.png").convert("RGB"); ta = np.array(tim).astype(int)
navy = (abs(ta[:, :, 0] - 0x1F) < 8) & (abs(ta[:, :, 1] - 0x3A) < 8) & (abs(ta[:, :, 2] - 0x5F) < 8); ys, xs = np.where(navy)
gray = (abs(ta[:, :, 0] - 0xBB) < 12) & (abs(ta[:, :, 1] - 0xBB) < 12) & (abs(ta[:, :, 2] - 0xBB) < 12)
st = (abs(ta[:, :, 0] - 0xC6) < 6) & (abs(ta[:, :, 1] - 0xEF) < 6) | (abs(ta[:, :, 0] - 0xE7) < 6) & (abs(ta[:, :, 1] - 0xE6) < 6); ys2, _ = np.where(st); bottom = ys2.max()
hh = bottom - ys.min(); vl = [x for x in range(tim.width) if gray[ys.min():bottom, x].sum() > 0.6 * hh]; hl_ = [y for y in range(tim.height) if gray[y, xs.min():xs.max()].sum() > 0.6 * (xs.max() - xs.min())]
def merge(v): o = []; [o.append(x) for x in v if not o or x - o[-1] > 3]; return o
vl = merge(vl); hl_ = merge(hl_); x0, y0 = xs.min() - 12, ys.min() - 10; x1, y1 = xs.max() + 14, hl_[-1] + 12
box = (x0, y0, x1, y1); crop("img/tracker-1", box, "tracker.png")
cols = [v - x0 for v in vl]; rows = [h - y0 for h in hl_]
geom = {"w": int(x1 - x0), "h": int(y1 - y0), "cols": [int(c) for c in cols], "head": [int(ys.min() - y0), int(ys.max() + 1 - y0)], "row0": int(rows[0]), "rowH": int(round((rows[-1] - rows[0]) / (len(rows) - 1)))}
json.dump(geom, open("public/data/ep58-trk.json", "w")); print(geom)
# usage + deletion crops stacked into one tall image for the monitor insert (usage heading + key sentence, then the "asks before permanently deleting" sentence)
u = Image.open(OUT + "art-usage.png").crop((0, 0, 570, 150)); d = Image.open(OUT + "art-del.png").crop((0, 8, 570, 102)); st_ = Image.new("RGB", (570, 150 + 6 + 94), "#F6F1E7"); st_.paste(u, (0, 0)); st_.paste(d, (0, 156)); st_.save(OUT + "art-usage2.png"); print("art-usage2.png", st_.size)
crop("img/report-1", (70, 60, 1040, 1130), "report.png")
