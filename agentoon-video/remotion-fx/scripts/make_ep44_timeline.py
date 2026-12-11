#!/usr/bin/env python3
"""Episode 44 timeline: dialogue lines (frames), word times, lip envelope for the robot (speakerA.wav) and a speech-level envelope PER SPEAKER from narration.wav (drives each agent's waveform/active-speaker)."""
import json, numpy as np, soundfile as sf
E='../episodes/44-style2-ai-team-meeting/'; FPS=30; TAIL=3.4   # seconds of end card after the last line
t=json.load(open(E+'audio/dialog_timing.json'))
end=max(l['end'] for l in t['lines']); total=round((end+TAIL)*FPS)
lines=[{'id':l['id'],'who':l['who'],'scene':l['scene'],'sf':round(l['start']*FPS),'ef':round(l['end']*FPS)} for l in t['lines']]
words=[{'w':w['w'],'who':w['who'],'line':w['line'],'s':round(w['s']*FPS),'e':round(w['e']*FPS)} for w in t['words']]
def env(x,sr,fps=30):
    n=int(len(x)/sr*fps)+2
    e=np.array([np.sqrt(np.mean(x[int(i*sr/fps):int((i+1)*sr/fps)]**2)+1e-12) if int(i*sr/fps)<len(x) else 1e-6 for i in range(n)]); e=np.convolve(e,[.25,.5,.25],'same'); return np.clip(e/(np.percentile(e,98)+1e-9),0,1)
a,sr=sf.read(E+'audio/speakerA.wav',dtype='float32'); lipA=env(a,sr,24)
nar,sr2=sf.read(E+'audio/narration.wav',dtype='float32'); full=env(nar,sr2,30)
spk={}
for w in ['E','R','S','D']:
    arr=np.zeros(len(full))
    for l in lines:
        if l['who']==w: arr[l['sf']:l['ef']+2]=full[l['sf']:l['ef']+2]
    spk[w]=[round(float(v),2) for v in arr]
json.dump({'fps':FPS,'frames':total,'lines':lines,'words':words,'lipA':{'fps':24,'a':[round(float(v),2) for v in lipA]},'spk':spk},open('public/data/ep44-timeline.json','w'))
print(total,total/30)
