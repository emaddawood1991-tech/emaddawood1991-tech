"""Style 3 cube label textures (PIL). Colour language: YELLOW action/habit, GREEN positive outcome, RED mistake/problem, BLUE analytics, PURPLE strategy.
Usage: python3 make_labels.py <outdir>   -> <outdir>/<slug>.png (512x512, front face of a cube)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

COL = {"yellow": ((242, 201, 76), (38, 30, 8)), "green": ((27, 155, 84), (255, 255, 255)), "red": ((214, 64, 69), (255, 255, 255)), "blue": ((52, 120, 224), (255, 255, 255)), "purple": ((126, 87, 214), (255, 255, 255))}
# Episode 01 cubes (yellow + green only). Text is exactly what the brief prints on the cubes.
CUBES = [("post1", "yellow", "POST EVERY DAY"), ("post2", "yellow", "POST EVERY DAY"), ("post3", "yellow", "POST EVERY DAY"),
         ("teach1", "yellow", "TEACH PEOPLE"), ("teach2", "yellow", "TEACH PEOPLE"), ("story", "yellow", "SHARE YOUR STORY"),
         ("views", "green", "VIEWS"), ("followers", "green", "FOLLOWERS"), ("buyers", "green", "BUYERS")]
FONT = "/usr/share/fonts/opentype/inter/Inter-Black.otf"

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def make(out, slug, col, text, S=512):
    bg, fg = COL[col]; im = Image.new("RGB", (S, S), bg); d = ImageDraw.Draw(im)
    # soft inner panel gives the printed-label look without changing the cube colour language
    d.rounded_rectangle([28, 28, S - 28, S - 28], radius=36, outline=tuple(max(0, c - 28) for c in bg), width=6)
    size = 92
    while size > 30:
        f = ImageFont.truetype(FONT, size); ls = wrap(d, text, f, S - 96)
        if len(ls) * size * 1.12 <= S - 110 and all(d.textlength(l, font=f) <= S - 90 for l in ls): break
        size -= 4
    f = ImageFont.truetype(FONT, size); h = len(ls) * size * 1.12; y = (S - h) / 2
    for l in ls:
        w = d.textlength(l, font=f); d.text(((S - w) / 2, y), l, font=f, fill=fg); y += size * 1.12
    im.save(os.path.join(out, slug + ".png"))

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for s, c, t in CUBES: make(out, s, c, t)
    print("labels:", len(CUBES))
