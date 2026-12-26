#!/usr/bin/env python3
"""Unified Agentoon.ai voice generator (permanent, all four styles). Reads kit/voices/voices.json.
Usage:  agentoon_voice.py <robot|dawoud> lines.json outdir      lines.json = [{"id":"l1","text":"..."}, ...]
Local Chatterbox only (free, MIT, CPU ~5x slower than real time). Dawoud lines are automatically passed through his approved Studio chain (registry post_processing; raw kept in outdir/raw/). Outputs outdir/<id>.wav (24 kHz) carrying Chatterbox's inaudible Perth watermark.
Setup: see kit/py/dawoud_voice.py header (Python 3.11 venv; chatterbox-tts; setuptools<81)."""
import json, sys, pathlib, subprocess, hashlib, datetime, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ROOT = pathlib.Path(__file__).resolve().parents[2]
reg = json.load(open(ROOT / "kit/voices/voices.json")); who = sys.argv[1]; v = reg["voices"][who]
lines = json.load(open(sys.argv[2])); out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
pp = v.get("post_processing")   # Dawoud: approved Studio chain (registry); the robot has none
if pp: (out / "raw").mkdir(exist_ok=True)
def studio(src, dst):           # ffmpeg built-ins only; same sample rate and mono, so every episode script keeps working
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", ",".join(pp["ffmpeg_chain"]), "-ac", "1", "-c:a", "pcm_s16le", str(dst)], check=True)
m = ChatterboxTTS.from_pretrained(device="cpu")
import re
LEX = sorted(reg.get("pronunciation", {}).get("replace", {}).items(), key=lambda kv: -len(kv[0]))   # brand pronunciation, longest key first
def say(t):
    for k, v in LEX: t = re.sub(re.escape(k), v, t, flags=re.I)
    return t
for l in lines:
    w = m.generate(say(l["text"]), audio_prompt_path=str(ROOT / v["reference"]), exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"])
    final = out / f'{l["id"]}.wav'
    if pp:
        ta.save(str(out / "raw" / f'{l["id"]}.wav'), w, m.sr); studio(out / "raw" / f'{l["id"]}.wav', final)
    else:
        ta.save(str(final), w, m.sr)
    print(who, l["id"], round(w.shape[-1] / m.sr, 1), "s", "(studio)" if pp else "", flush=True)

# voice manifest: lets kit/py/verify_voices.py prove which registry voice made these lines (voice lock 2026-12-26)
(out / "voice_manifest.json").write_text(json.dumps({"speaker": who, "label": v["label"], "engine": "chatterbox", "reference": v["reference"],
    "reference_sha256": hashlib.sha256((ROOT / v["reference"]).read_bytes()).hexdigest(), "post_processing": pp["name"] if pp else None, "studio_chain_applied": bool(pp),
    "lock": reg.get("lock", {}).get("id"), "lines": [l["id"] for l in lines], "generated_utc": datetime.datetime.utcnow().isoformat(timespec="seconds") + "Z"}, indent=1))
