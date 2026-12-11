#!/usr/bin/env python3
"""Episode 44 audio: SFX schedule from the same line timeline as the animation + music (build_audio.py) -> audio/mix.wav (-15 LUFS)."""
import json, subprocess, shutil, os
E='../episodes/44-style2-ai-team-meeting/'; FPS=30
tl=json.load(open('public/data/ep44-timeline.json')); L={l['id']:l for l in tl['lines']}
W=lambda f: round(f/FPS,3); S=lambda i: L[i]['sf']; EF=lambda i: L[i]['ef']
total=tl['frames']/FPS; sfx=[]
def add(n,f,g=0.3,**k): sfx.append({'name':n,'t':W(f),'gain':g,**k})
# joins (tiles pop in at 22/38/54/70) + connect
add('power',3,0.3)
for j in (22,38,54,70): add('pop',j,0.4)
add('chime',92,0.18)
# official page capture cues
a=S('l02'); add('whoosh',a-6,0.2); add('click',a+10,0.3)
for w in ('google','builds','beta'):
    ws=[x for x in tl['words'] if x['line']=='l02' and w in x['w'].lower()]
    if ws: add('tick',ws[0]['s']-6,0.4)
add('sparkle',a+30,0.2)
# illustrative workflow label
add('pop',S('l03')+6,0.3); add('whoosh',S('l03')-8,0.18)
# speaker starts: soft click when an agent starts speaking
for i in ('l05','l07','l09','l11'): add('click',S(i)-4,0.28)
# email scene
a=S('l04')
for i in range(5): add('pop',a+8+i*6,0.26)
add('tick',a+90,0.3); add('paper',a+110,0.28)
sfx.append({'name':'type','t':W(a+150),'dur':1.2,'cps':18,'gain':0.2}); add('chime',EF('l05')-6,0.18); add('sparkle',EF('l05')-24,0.22)
# research
a=S('l06'); sfx.append({'name':'type','t':W(a+14),'dur':1.3,'cps':20,'gain':0.22})
for i in range(4): add('pop',a+36+i*12,0.26)
for i in range(4): add('tick',S('l07')+10+i*6,0.3)
add('chime',EF('l07')-6,0.18); add('sparkle',EF('l07')-22,0.22)
# strategy
a=S('l08'); add('whoosh',a-8,0.18)
for i in range(3): add('pop',a+80+i*22,0.3)
add('chime',EF('l09')-6,0.18); add('sparkle',EF('l09')-22,0.22)
# editor
a=S('l10'); sfx.append({'name':'type','t':W(S('l11')+4),'dur':2.0,'cps':22,'gain':0.2})
for i in range(6): add('tick',S('l11')+60+i*8,0.3)
add('paper',a+8,0.25); add('chime',EF('l11')+20,0.2)
# tech
a=S('l12'); add('whoosh',a-8,0.18)
for i in range(4): add('pop',a+20+i*14,0.26)
b=S('l13'); add('whoosh',b-6,0.16)
for i in range(10): add('tick',b+16+i*5,0.28)
add('chime',b+100,0.18)
c=S('l14')
for i in range(4): add('pop',c+14+i*22,0.3)
add('sparkle',c+50+22,0.25); add('chime',c+110,0.2)
# closing
d=S('l15'); add('sparkle',d+6,0.25)
for i in range(4): add('chime',d+10+i*8,0.14)
add('sparkle',EF('l15')+6,0.3); add('chime',EF('l15')+16,0.22)
sfx.sort(key=lambda c:c['t'])
mus=[{'t0':0,'t1':10,'mood':'hook'},{'t0':10,'t1':35,'mood':'disc'},{'t0':35,'t1':70,'mood':'demo'},{'t0':70,'t1':round(total,2),'mood':'result'}]
json.dump({'total':round(total,3),'music':mus,'sfx':sfx},open(E+'episode.json','w'),indent=1)
subprocess.run(['python3','../kit/py/build_audio.py','mix',E+'episode.json'],check=True)
shutil.copy(E+'audio/mix.wav','public/audio/ep44-mix.wav'); os.makedirs('/tmp/pub44/audio',exist_ok=True); shutil.copy(E+'audio/mix.wav','/tmp/pub44/audio/ep44-mix.wav')
print('audio ok',len(sfx),'sfx')
