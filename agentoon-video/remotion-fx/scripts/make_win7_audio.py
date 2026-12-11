#!/usr/bin/env python3
"""Episode 45 audio: SFX scheduled from the same timeline/constants as the composition (Win+R key presses, typing, Enter, window open, highlights) + music -> audio/mix.wav (-15 LUFS)."""
import json, subprocess, shutil, os, math
E='../episodes/45-windows-run-part7/'; FPS=30; PAD=60; TYP0=34; TYPE_FR=2.2
tl=json.load(open('public/data/win7-timeline.json')); L={l['id']:l for l in tl['lines']}
W=lambda f: round(f/FPS,3); total=tl['frames']/FPS; sfx=[]
def add(n,f,g=0.3,**k): sfx.append({'name':n,'t':W(f),'gain':g,**k})
CMD={'c51':'ms-settings:recovery','c52':'cmd /k ipconfig /flushdns','c53':'shell:recent','c54':'ms-settings:windowsdefender','c55':'charmap'}
words=tl['words']
def cue(lid,w):
    m=[x for x in words if x['line']==lid and w in x['w'].lower()]; return m[0]['s'] if m else L[lid]['sf']+30
CUES={'c51':['recovery','advanced','reset'],'c52':['cache','connection','administrator'],'c53':['shortcuts','recently','deleted'],'c54':['protection','security','off'],'c55':['symbol','special','documents']}
# hook: keys + impact + montage ticks
add('power',2,0.32); add('whoosh',40,0.2)
for i in range(5): add('tick',i*9+2,0.3)
add('pop',52,0.3); add('click',68,0.35); add('click',86,0.35); add('chime',100,0.2)
for lid,cmd in CMD.items():
    s0=L[lid]['sf']-PAD; n=len(cmd); te=TYP0+math.ceil(n*TYPE_FR); en=te+8; op=te+14
    add('whoosh',s0+2,0.2); add('pop',s0+10,0.34)               # number reveal
    add('click',s0+8,0.38); add('click',s0+15,0.38)               # Win, R key presses
    add('chime',s0+28,0.16)                                      # Run dialog appears
    sfx.append({'name':'type','t':W(s0+TYP0),'dur':round(n*TYPE_FR/FPS,2),'cps':round(FPS/TYPE_FR,1),'gain':0.26})
    add('click',s0+en,0.4)                                        # Enter
    add('pop',s0+op,0.3); add('sparkle',s0+op+6,0.2)             # window opens
    for w in CUES[lid]: add('tick',cue(lid,w)-4,0.34)           # highlights follow narration
    add('pop',s0+PAD+40,0.26)                                    # identity card
    if lid=='c52': add('paper',s0+op+30,0.2)
    if lid=='c55': add('click',cue(lid,'special')+14,0.3); add('chime',cue(lid,'documents')+12,0.2)
c=L['close']['sf']
for i in range(5): add('pop',c+2+8+i*14,0.28)
add('sparkle',cue('close','save')-4,0.28); add('chime',cue('close','follow')+10,0.22); add('sparkle',L['close']['ef']+8,0.3)
sfx.sort(key=lambda x:x['t'])
mus=[{'t0':0,'t1':6,'mood':'hook'},{'t0':6,'t1':45,'mood':'demo'},{'t0':45,'t1':round(L['close']['sf']/FPS,2),'mood':'disc'},{'t0':round(L['close']['sf']/FPS,2),'t1':round(total,2),'mood':'result'}]
json.dump({'total':round(total,3),'music':mus,'sfx':sfx},open(E+'episode.json','w'),indent=1)
subprocess.run(['python3','../kit/py/build_audio.py','mix',E+'episode.json'],check=True)
shutil.copy(E+'audio/mix.wav','public/audio/win7-mix.wav'); os.makedirs('/tmp/pub45/audio',exist_ok=True); shutil.copy(E+'audio/mix.wav','/tmp/pub45/audio/win7-mix.wav')
print('audio ok',len(sfx),'sfx')
