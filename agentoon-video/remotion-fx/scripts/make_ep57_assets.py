#!/usr/bin/env python3
"""Ep57 (Class 04) real-asset crops. Inputs (not committed): full-page screenshots of three official Claude help articles and five claude.ai/directory connector pages,
captured with Firecrawl on 2026-12-22 (see episodes/57-*/data/OFFICIAL-SOURCES.md). Outputs go to public/ep57/src (committed)."""
from PIL import Image
import sys
IN = sys.argv[1] if len(sys.argv) > 1 else "/tmp/c4"; OUT = "public/ep57/src/"
def crop(src, box, name):
    im = Image.open(f"{IN}/{src}.png").convert("RGB"); c = im.crop(box); c.save(OUT + name); print(name, c.size)
crop("conn", (300, 1300, 1000, 2130), "art-conn-a.png")       # browse (from a chat) + connect from the directory
crop("conn", (300, 4940, 1000, 5260), "art-conn-c.png")       # use connected services
crop("conn", (300, 6240, 1000, 6790), "art-conn-d.png")       # custom connectors: Add > Custom > Web
crop("gws", (300, 1325, 1000, 1530), "art-gws-drive.png")     # Drive: Claude can change only files it created
crop("gws", (300, 2190, 1000, 2510), "art-gws-cite.png")      # approval + citations
crop("mcp", (300, 5820, 1000, 6160), "art-mcp-sec.png")       # remote MCP: trust, permissions, prompt injection
for app in ("drive", "gmail", "cal", "slack", "notion"):
    im = Image.open(f"{IN}/{app}.png").convert("RGB")
    im.crop((470, 108, 880, 172)).resize((1025, 160), Image.LANCZOS).save(OUT + f"card-{app}.png")
    im.crop((475, 116, 555, 196)).resize((240, 240), Image.LANCZOS).save("public/ep57/logos/" + f"{app}.png")
Image.open(f"{IN}/home.png").convert("RGB").crop((420, 40, 1500, 620)).save(OUT + "dir-home.png")
