import json,sys
from faster_whisper import WhisperModel
m=WhisperModel("medium",device="cpu",compute_type="int8")
import numpy as np,wave
w=wave.open("ref_audio.wav");a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
seg,info=m.transcribe(a,word_timestamps=True,language=None)
out=[]
for s in seg:
    out.append({"start":s.start,"end":s.end,"text":s.text,"words":[{"w":w.word,"s":w.start,"e":w.end} for w in (s.words or [])]})
json.dump({"lang":info.language,"segments":out},open("transcript.json","w"),ensure_ascii=False,indent=1)
print(info.language)
for s in out: print(round(s["start"],1),round(s["end"],1),s["text"])
