#!/usr/bin/env python3
"""Episode 61 audio: SFX schedule from the same timeline as the animation + music (build_audio.py) + synthetic rain ambience that fades with the weather change -> audio/mix_rain.wav (-15 LUFS)."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E='../episodes/61-style1-offline-apps/'; FPS=30
tl=json.load(open('public/data/ep61-timeline.json')); L={l['id']:l for l in tl['lines']}; Wd=tl['words']
W=lambda f: round(f/FPS,3)
S=lambda i: L[i]['sf']; EN=lambda i: L[i]['ef']
def cue(i,w):
    m=[x for x in Wd if x['line']==i and w in x['w'].lower()]; return (m[0] if m else {'s':S(i)})['s']
M0={'kiwix':S('l03')-6,'pocket':S('l06')-4,'maps':S('l08')-6,'translate':S('l09')-6,'bitchat':S('l11')-6,'end':S('l12')-4}
INS=[(S('l03')+8,S('l06')-6),(S('l07')+2,S('l08')-4),(S('l08')+4,S('l09')-4),(S('l10')-2,S('l11')-6),(S('l11')+2,S('l12')-6),(S('l12')-2,EN('l12')+24)]
total=tl['frames']/FPS; sfx=[]
def add(n,f,g=0.3,**k): sfx.append({'name':n,'t':W(f),'gain':g,**k})
add('power',2,0.3)
w0=cue('l01','losing')
for i in range(3): add('tick',w0+i*9,0.3)                                 # Wi-Fi arcs go out
add('pop',w0+26,0.35)                                                    # "No internet"
for i in range(5): add('pop',S('l02')+i*5,0.3)                           # five app tiles
add('sparkle',S('l02'),0.25)
for m,f in M0.items(): add('click',f,0.3)
for a,b in INS: add('whoosh',a,0.2)
# 01 Kiwix: archive rows + count-up + download highlight
r0=cue('l03','wikipedia')-4
for i in range(5):
    add('paper',r0+i*12,0.22)
    for k in range(4): add('tick',r0+i*12+k*5,0.16)
add('tick',cue('l03','download'),0.4); add('chime',cue('l03','carry')+40,0.18)
# 02 PocketPal: lines + processor pulse
for k in ('directly','download','airplane'): add('pop',cue('l07',k)-4,0.3)
for i in range(10): add('tick',cue('l07','directly')+i*14,0.14)
add('chime',cue('l07','airplane')+10,0.2)
# 03 Maps: city rises, route, highlights
for i in range(7): add('tick',M0['maps']+10+i*6,0.14)
add('whoosh',cue('l08','tap')-10,0.15)
for k in ('profile','offline','download'): add('click',cue('l08',k),0.35)
add('pop',cue('l08','area'),0.3); add('chime',cue('l08','travel')+4,0.18)
# 04 Translate: word swaps, steps
for i in range(6): add('tick',M0['translate']+i*22,0.14)
add('click',cue('l10','download'),0.35); add('pop',cue('l10','offline'),0.3); add('chime',EN('l10')-4,0.2)
# 05 Bitchat: mesh hops
mh=cue('l11','mesh')-6
for i in range(5): add('pop',mh+i*24,0.22)
for i in range(3): add('tick',cue('l11','bluetooth')+i*8,0.2)
add('chime',EN('l11')-6,0.18)
# recap
for i in range(5): add('pop',M0['end']+12+i*10,0.25); add('chime',M0['end']+40+i*10,0.12)
add('sparkle',S('l12'),0.3); add('chime',EN('l12')+30,0.2)
sfx.append({'name':'type','t':W(S('l08')+40),'dur':0.6,'cps':10,'gain':0.18})
sfx.sort(key=lambda c:c['t'])
wx_start=S('l06')/FPS
mus=[{'t0':0,'t1':6,'mood':'hook'},{'t0':6,'t1':round(wx_start,2),'mood':'disc'},{'t0':round(wx_start,2),'t1':round(S('l11')/FPS,2),'mood':'demo'},{'t0':round(S('l11')/FPS,2),'t1':round(total,2),'mood':'result'}]
json.dump({'total':round(total,3),'music':mus,'sfx':sfx},open(E+'episode.json','w'),indent=1)
subprocess.run(['python3','../kit/py/build_audio.py','mix',E+'episode.json'],check=True)
# rain ambience: full at the start, fades out with the weather change (rain 1 -> 0 over ~11 s from the "What about AI?" line); a very soft morning bed fades in
SR=48000; n=int(total*SR); rs=np.random.RandomState(7); x=rs.randn(n).astype(np.float32)
k=np.ones(8)/8; y=np.convolve(x,k,'same'); y=y-np.convolve(y,np.ones(300)/300,'same')
y=y*(0.75+0.25*np.sin(np.linspace(0,total/6.0*2*np.pi,n)))
drops=np.zeros(n,np.float32)
for t in rs.uniform(0,total,int(total*3)):
    i=int(t*SR); m=min(int(0.02*SR),n-i); drops[i:i+m]+=rs.randn(m).astype(np.float32)*np.exp(-np.arange(m)/(0.004*SR))*0.5
y=y+drops; y=y/np.sqrt(np.mean(y**2))*0.02
tt=np.arange(n)/SR; sm=lambda a,b: np.clip((tt-a)/(b-a),0,1)**2*(3-2*np.clip((tt-a)/(b-a),0,1))
y=y*(1-sm(wx_start,wx_start+10.5)).astype(np.float32)
bed=np.zeros(n,np.float32)
for f0,g in ((261.6,1.0),(329.6,.8),(392.0,.7),(523.3,.35)):                  # soft morning pad (C major add9-ish, very quiet)
    bed+=np.sin(2*np.pi*f0*tt+0.4*np.sin(2*np.pi*0.2*tt))*g
bed=bed/np.max(np.abs(bed))*0.012*sm(wx_start+4,wx_start+14)
sf.write(E+'audio/rain.wav',np.stack([y+bed,y+bed],1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',E+'audio/mix.wav','-i',E+'audio/rain.wav','-filter_complex','[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000',E+'audio/mix_rain.wav'],check=True)
os.makedirs('public/audio',exist_ok=True); shutil.copy(E+'audio/mix_rain.wav','public/audio/ep61-mix.wav')
print('audio ok',len(sfx),'sfx',round(total,1),'s')
