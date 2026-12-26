#!/usr/bin/env python3
"""Episode 60 audio: SFX schedule from the same timeline as the animation + music (build_audio.py) + synthetic rain ambience + comedic boing/buzz -> audio/mix_rain.wav (-15 LUFS)."""
import json, subprocess, numpy as np, soundfile as sf, shutil, os
E='../episodes/60-style1-opus-56-budget/'; FPS=30
tl=json.load(open('public/data/ep60-timeline.json')); L={l['id']:l for l in tl['lines']}; Wd=tl['words']
W=lambda f: round(f/FPS,3)
S=lambda i: L[i]['sf']; EN=lambda i: L[i]['ef']
def cue(i,w):
    m=[x for x in Wd if x['line']==i and w in x['w'].lower()]; return (m[0] if m else {'s':S(i)})['s']
M0={'ann':S('l04')-6,'pipe':S('l06')-6,'fifty':S('l07')-6,'model':S('l09')-6,'price':cue('l09','ones')+8,'out':EN('l09')+10,'end':S('l11')}
INS=[(S('l04')+10,S('l05')-4),(S('l06')+10,S('l07')-4),(S('l07')+6,S('l08')-4),(S('l09')+4,S('l11')-4)]
total=tl['frames']/FPS; sfx=[]
def add(n,f,g=0.3,**k): sfx.append({'name':n,'t':W(f),'gain':g,**k})
add('power',2,0.3)
for i in range(5): add('pop',S('l01')+14+i*5,0.3)                       # task cards fly in
sfx.append({'name':'type','t':W(8),'dur':2.6,'cps':16,'gain':0.2})       # Claude operates the computer
add('sparkle',S('l02'),0.3)
for m,f in M0.items(): add('click',f,0.3)
for a,b in INS: add('whoosh',a,0.2)
add('whoosh',S('l07')-4,0.15)
for k in ('opus','long','visual'): add('tick',cue('l04',k),0.35)         # highlight boxes on the real page
for i in range(5): add('pop',M0['pipe']+6+i*12,0.28)
for i in range(6): add('paper',M0['pipe']+40+i*20,0.25)
for i in range(12): add('tick',M0['fifty']+8+i*3,0.3)                    # 50 counter
add('pop',M0['fifty']+40,0.4)                                            # slam (boing layered below)
for i in range(4): add('tick',S('l08')+18+i*10,0.35)                     # calculator keys
sfx.append({'name':'type','t':W(M0['model']+4),'dur':0.7,'cps':9,'gain':0.22})
add('tick',cue('l09','sonnet'),0.4); add('tick',cue('l09','opus'),0.4)
add('pop',M0['price']+4,0.3); add('pop',M0['price']+22,0.3)
for i in range(6): add('tick',M0['price']+8+i*5,0.25)
sfx.append({'name':'type','t':W(M0['out']+3),'dur':1.0,'cps':40,'gain':0.22})
add('chime',S('l10')-4,0.22)
for i in range(3): add('pop',S('l10')-4+i*12,0.28)
add('sparkle',S('l11'),0.3); add('sparkle',S('l12'),0.3); add('chime',S('l12')+30,0.2)
sfx.sort(key=lambda c:c['t'])
mus=[{'t0':0,'t1':6,'mood':'hook'},{'t0':6,'t1':32,'mood':'disc'},{'t0':32,'t1':47,'mood':'demo'},{'t0':47,'t1':round(total,2),'mood':'result'}]
json.dump({'total':round(total,3),'music':mus,'sfx':sfx},open(E+'episode.json','w'),indent=1)
subprocess.run(['python3','../kit/py/build_audio.py','mix',E+'episode.json'],check=True)
# rain ambience (~ -34 dBFS rms) + comedic layer
SR=48000; n=int(total*SR); rs=np.random.RandomState(7); x=rs.randn(n).astype(np.float32)
k=np.ones(8)/8; y=np.convolve(x,k,'same'); y=y-np.convolve(y,np.ones(300)/300,'same')
y=y*(0.75+0.25*np.sin(np.linspace(0,total/6.0*2*np.pi,n)))
drops=np.zeros(n,np.float32)
for t in rs.uniform(0,total,int(total*3)):
    i=int(t*SR); m=min(int(0.02*SR),n-i); drops[i:i+m]+=rs.randn(m).astype(np.float32)*np.exp(-np.arange(m)/(0.004*SR))*0.5
y=y+drops; y=y/np.sqrt(np.mean(y**2))*0.02
def boing(t0):   # short comic "boing": rising then wobbling sine, quiet
    d=int(0.42*SR); tt=np.arange(d)/SR; f=220+520*np.minimum(tt/0.12,1)*(1-0.35*np.minimum(tt/0.42,1)); ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph+0.6*np.sin(2*np.pi*14*tt))*np.exp(-tt*6.5)*0.09; i=int(t0*SR); y[i:i+d]+=s[:max(0,min(d,n-i))].astype(np.float32)
def buzz(t0):    # calculator error buzz
    d=int(0.34*SR); tt=np.arange(d)/SR; s=(np.sign(np.sin(2*np.pi*130*tt))*0.5+np.sin(2*np.pi*260*tt)*0.3)*np.exp(-tt*5)*0.05; i=int(t0*SR); y[i:i+d]+=s[:max(0,min(d,n-i))].astype(np.float32)
boing(W(M0['fifty']+40)); buzz(W(EN('l08')+4))
sf.write(E+'audio/rain.wav',np.stack([y,y],1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',E+'audio/mix.wav','-i',E+'audio/rain.wav','-filter_complex','[0][1]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000',E+'audio/mix_rain.wav'],check=True)
os.makedirs('public/audio',exist_ok=True); shutil.copy(E+'audio/mix_rain.wav','public/audio/ep60-mix.wav')
print('audio ok',len(sfx),'sfx',round(total,1),'s')
