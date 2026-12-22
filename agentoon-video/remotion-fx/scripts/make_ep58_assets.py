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
crop("img/tracker-1", (100, 140, 1190, 760), "tracker.png")   # 1090x620; columns (local x): 12|104|416|520|659|763|902|1076, header y 10-59, rows 50 px from y 59
crop("img/report-1", (70, 60, 1040, 1130), "report.png")
