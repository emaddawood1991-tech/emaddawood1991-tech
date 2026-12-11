#!/usr/bin/env python3
"""Episode 45 (Windows + R Part 7) timeline: scene frames from line times, word frames, lip envelope from narration.wav."""
import json, numpy as np, soundfile as sf
E='../episodes/45-windows-run-part7/'; FPS=30; TAIL=3.0
t=json.load(open(E+'audio/dialog_timing.json'))
end=max(l['end'] for l in t['lines']); total=round((end+TAIL)*FPS)
lines=[{'id':l['id'],'sf':round(l['start']*FPS),'ef':round(l['end']*FPS)} for l in t['lines']]
words=[{'w':w['w'],'line':w['line'],'s':round(w['s']*FPS),'e':round(w['e']*FPS)} for w in t['words']]
x,sr=sf.read(E+'audio/narration.wav',dtype='float32'); fps=24; n=int(len(x)/sr*fps)+2
env=np.array([np.sqrt(np.mean(x[int(i*sr/fps):int((i+1)*sr/fps)]**2)+1e-12) if int(i*sr/fps)<len(x) else 1e-6 for i in range(n)]); env=np.convolve(env,[.25,.5,.25],'same'); env=np.clip(env/(np.percentile(env,98)+1e-9),0,1)
json.dump({'fps':FPS,'frames':total,'lines':lines,'words':words,'lip':{'fps':fps,'a':[round(float(v),2) for v in env]}},open('public/data/win7-timeline.json','w'))
print(total,total/30,lines)
