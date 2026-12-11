#!/usr/bin/env python3
"""Episode 43 audio: SFX schedule from the same timeline as the animation + music (build_audio.py) + synthetic rain ambience -> audio/mix.wav (-15 LUFS)."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E='../episodes/43-style1-claude-code-youtube-team/'; FPS=30
tl=json.load(open('public/data/ep43-timeline.json')); L={l['id']:l for l in tl['lines']}
W=lambda f: round(f/FPS,3)
sf_=lambda i: L[i]['sf']
M0={'tasks':0,'repo':sf_('l02')-4,'install':sf_('l04')-6,'hook':sf_('l05')-6,'pkg':sf_('l07')-6,'edit':sf_('l08')-6,'plan':sf_('l09')-6,'viral':sf_('l10')-6,'voice':sf_('l11')-6,'grid':sf_('l12')-6,'final':sf_('l13')-6}
total=tl['frames']/FPS; sfx=[]
def add(n,f,g=0.3,**k): sfx.append({'name':n,'t':W(f),'gain':g,**k})
add('power',2,0.3); 
for i in range(5): add('tick',26+i*5+4,0.4)
add('chime',84,0.2); add('sparkle',60,0.2)
for m,f in M0.items():
    if m!='tasks': add('click',f,0.3)
for m in ('install','hook','edit','grid'): add('whoosh',M0[m]+10,0.2)
for m in ('repo','pkg','plan','viral','voice'): add('pop',M0[m]+10,0.3)
a=M0['install']
for s,e in ((4,48),(58,110),(120,142)): sfx.append({'name':'type','t':W(a+s),'dur':round((e-s)/FPS,2),'cps':20,'gain':0.2})
for i in range(11): add('tick',a+140+i*5,0.3)
for i in range(5): add('tick',M0['hook']+16+i*8,0.35)
add('chime',M0['hook']+60,0.18)
for i in range(4): add('tick',M0['pkg']+8+i*22,0.3)
for i in range(5): add('tick',M0['edit']+8+i*14,0.3)
add('paper',M0['edit']+120,0.3); add('chime',M0['edit']+150,0.18)
for i in range(5): add('pop',M0['plan']+14+i*20,0.28)
for i in range(4): add('pop',M0['viral']+10+i*24,0.28)
for i in range(4): add('tick',M0['voice']+16+i*18,0.3)
for i in range(11): add('tick',M0['grid']+8+i*6,0.28)
add('sparkle',M0['grid']+84,0.25)
add('sparkle',M0['final']+4,0.28); add('chime',M0['final']+20,0.22); add('sparkle',L['l14']['ef']-60,0.3)
sfx.sort(key=lambda c:c['t'])
mus=[{'t0':0,'t1':10,'mood':'hook'},{'t0':10,'t1':50,'mood':'disc'},{'t0':50,'t1':78,'mood':'demo'},{'t0':78,'t1':round(total,2),'mood':'result'}]
json.dump({'total':round(total,3),'music':mus,'sfx':sfx},open(E+'episode.json','w'),indent=1)
subprocess.run(['python3','../kit/py/build_audio.py','mix',E+'episode.json'],check=True)
# rain ambience: band-limited noise with slow swell + sparse drops, ~ -34 dBFS rms
SR=48000; n=int(total*SR); rs=np.random.RandomState(7); x=rs.randn(n).astype(np.float32)
k=np.ones(8)/8; y=np.convolve(x,k,'same'); y=y-np.convolve(y,np.ones(300)/300,'same')
swell=0.75+0.25*np.sin(np.linspace(0,total/6.0*2*np.pi,n)); y=y*swell
drops=np.zeros(n,np.float32)
for t in rs.uniform(0,total,int(total*3)):
    i=int(t*SR); m=min(int(0.02*SR),n-i); drops[i:i+m]+=rs.randn(m).astype(np.float32)*np.exp(-np.arange(m)/(0.004*SR))*0.5
y=y+drops; y=y/np.sqrt(np.mean(y**2))*0.02
sf.write(E+'audio/rain.wav',np.stack([y,y],1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',E+'audio/mix.wav','-i',E+'audio/rain.wav','-filter_complex','[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000',E+'audio/mix_rain.wav'],check=True)
shutil.copy(E+'audio/mix_rain.wav','public/audio/ep43-mix.wav'); os.makedirs('/tmp/pub43/audio',exist_ok=True); shutil.copy(E+'audio/mix_rain.wav','/tmp/pub43/audio/ep43-mix.wav')
print('audio ok',len(sfx),'sfx')
