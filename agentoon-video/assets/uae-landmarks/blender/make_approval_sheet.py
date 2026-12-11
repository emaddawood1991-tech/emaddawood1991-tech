#!/usr/bin/env python3
"""Architectural approval sheet: model views vs the supplied reference photos/renders, with an honest accuracy scorecard."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
E=sys.argv[1]; V=E+'/blender/views/'; R=E+'/refs/'
F=lambda s,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''), s)
W,H=1920,3200; img=Image.new('RGB',(W,H),(16,18,22)); d=ImageDraw.Draw(img)
d.text((40,24),"GUGGENHEIM ABU DHABI · ARCHITECTURAL APPROVAL SHEET (model v1)",font=F(40,True),fill=(244,241,234))
d.text((40,76),"VISUAL RECONSTRUCTION from supplied photos/renders · NOT official CAD/BIM · plan dimensions are ESTIMATES · procedural materials (Blender 5.3 Cycles, CPU)",font=F(20),fill=(255,180,84))
cw,ch=620,349; x0,y0=40,130
def tile(path,x,y,label,w=cw,h=ch):
    im=Image.open(path).convert('RGB').resize((w,h)); img.paste(im,(x,y)); d.rectangle((x,y+h-30,x+w,y+h),fill=(0,0,0)); d.text((x+8,y+h-26),label,font=F(18,True),fill=(244,241,234))
views=[('01_front','FRONT'),('02_rear','REAR'),('03_left','LEFT'),('04_right','RIGHT'),('05_aerial','AERIAL'),('06_cones_close','CONES CLOSE-UP'),('07_steel_macro','STEEL PANEL MACRO'),('08_onyx_macro','ONYX + GLASS CONE'),('09_eyelevel_ref','EYE-LEVEL (matches ref 3)')]
for i,(k,l) in enumerate(views):
    r,c=divmod(i,3); tile(V+k+'.png',x0+c*(cw+20),y0+r*(ch+14),'MODEL · '+l)
y=y0+3*(ch+14)+10
d.text((40,y),"COMPARISON: model vs supplied references (left = model, right = reference)",font=F(30,True),fill=(244,241,234)); y+=50
pairs=[('09_eyelevel_ref','ref3-real-photo.jpg','eye-level: model vs real photo (ref 3)'),('01_front','ref1-design-render-sunset.jpg','front: model vs design render (ref 1)'),('05_aerial','ref2-aerial-render.jpg','aerial: model vs aerial render (ref 2)')]
pw=900; ph=506
for i,(m,rf,lab) in enumerate(pairs):
    cx=40+(i%2)*(pw+40); cy=y+(i//2)*(ph+60)
    a=Image.open(V+m+'.png').convert('RGB').resize((pw//2-4,ph//2+80)); b=Image.open(R+rf).convert('RGB').resize((pw//2-4,ph//2+80))
    img.paste(a,(cx,cy)); img.paste(b,(cx+pw//2+4,cy)); d.text((cx,cy+ph//2+86),lab,font=F(18,True),fill=(56,214,245))
y2=y+2*(ph//2+130)+20
sc=["SCORECARD (honest): what matches / what does not",
"MATCHES: 10 cones incl. one gold onyx/glass cone; large front arched cone; star-shaped waterfront platform; stone-clad cubic volumes; timber-gable galleries; rock-armour shoreline; tallest cone ~88 m.",
"DOES NOT MATCH YET: cone positions/angles are ESTIMATED (real cones overlap, lean and are cut by planes); cones are solid panelled steel (real: steel MESH, lattice visible through); no atrium glazing/scrims;",
"  no real site plan (road, docks, terraces approximate); landscaping/people are placeholders; materials procedural (Poly Haven/ambientCG blocked); no HDRI; plan dimensions unverified.",
"VERDICT: recognisable family resemblance, NOT yet an accurate building. Needs your approval or better references (CAD/BIM, site plan, press-kit images) before the full documentary is rendered."]
for i,t in enumerate(sc): d.text((40,y2+i*34),t,font=F(24 if i==0 else 19,i==0),fill=(255,106,92) if i==4 else (244,241,234))
img.crop((0,0,W,y2+len(sc)*34+30)).save(E+'/out/GUGGENHEIM-APPROVAL-SHEET.png'); print('ok')
