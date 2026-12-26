#!/usr/bin/env python3
"""Voice lock check (permanent, 2026-12-26). Run before EVERY render:  python3 kit/py/verify_voices.py <episode dir> [--legacy]
Rules (kit/voices/voices.json 'lock'): Dawoud = owner's own Chatterbox voice + approved Studio Voice; robot = the project's Chatterbox robot voice ('Michelle');
Alan/Adam/Grant/Kokoro are never used for them; nothing is substituted automatically.
Checks: every audio/**/voice_manifest.json (written by kit/py/agentoon_voice.py) matches the registry reference hash and, for Dawoud, shows the Studio chain (raw/ takes exist);
no deprecated voice ids/names in the episode's JSON 'voice' fields. Exit 0 = OK, 1 = violation, 2 = no manifest (unverified). --legacy: pre-lock episodes are reported, not failed."""
import json, sys, hashlib, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]; reg = json.load(open(ROOT / "kit/voices/voices.json"))
ep = pathlib.Path(sys.argv[1]).resolve(); legacy = "--legacy" in sys.argv; bad = []; ok = []; manifests = sorted(ep.glob("audio/**/voice_manifest.json"))
sha = lambda rel: hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()
for m in manifests:
    j = json.load(open(m)); who = j.get("speaker"); v = reg["voices"].get(who); tag = f"{m.parent.relative_to(ep)} [{who}]"
    if not v: bad.append(f"{tag}: unknown speaker"); continue
    if j.get("engine") != "chatterbox": bad.append(f"{tag}: engine {j.get('engine')} is not chatterbox")
    if j.get("reference_sha256") != sha(v["reference"]): bad.append(f"{tag}: reference voice differs from the registry ({v['reference']})")
    if who == "dawoud":
        pp = v.get("post_processing", {}).get("name")
        if not j.get("studio_chain_applied") or j.get("post_processing") != pp: bad.append(f"{tag}: Dawoud Studio Voice not applied")
        for lid in j.get("lines", []):
            if not (m.parent / "raw" / f"{lid}.wav").exists() or not (m.parent / f"{lid}.wav").exists(): bad.append(f"{tag}: line {lid} missing (final or raw)")
    else:
        for lid in j.get("lines", []):
            if not (m.parent / f"{lid}.wav").exists(): bad.append(f"{tag}: line {lid} missing")
    if not [b for b in bad if b.startswith(tag)]: ok.append(f"{tag}: {len(j.get('lines', []))} lines = registry voice '{v['label']}'" + (" + Studio Voice" if who == "dawoud" else "") + (" (recorded retroactively)" if j.get("recorded_retroactively") else ""))
FORBID = re.compile(r'"(?:voice|voice_id|who_voice)"\s*:\s*"(?:am_adam|am_michael|af_[a-z]+|nia4v8gpciXL8QXq9Q3K|pNInz6obpgDQGcFmaJgB|uul2KsESjcZ9vnXYlxbZ|ljX1ZrXuDIIRVcmiVSyR|Alan|Adam|Grant)"', re.I)
for jf in list(ep.glob("*.json")) + list(ep.glob("audio/*.json")) + list(ep.glob("data/*.json")):
    t = jf.read_text(errors="ignore")
    if FORBID.search(t) and not re.search(r'"kokoro_ok"\s*:\s*"(?:claude-mascot|legacy)"', t): bad.append(f"{jf.relative_to(ep)}: deprecated voice id/name in a voice field")
print("VOICE LOCK", reg.get("lock", {}).get("id"), "·", ep.name)
for o in ok: print("  OK   ", o)
for w in ("dawoud", "robot"):
    if manifests and not any(json.load(open(m)).get("speaker") == w for m in manifests): print(f"  NOTE  {w}: no spoken lines in this episode (nothing to check)")
for b in bad: print("  FAIL ", b)
if bad: print("RESULT: FAIL - fix the audio (replace only the affected speaker's lines) and re-time; do not render."); sys.exit(1)
if not manifests:
    print("RESULT: UNVERIFIED - no voice_manifest.json (run kit/py/agentoon_voice.py for each speaker)" + (" · LEGACY episode, not checked" if legacy else "")); sys.exit(0 if legacy else 2)
print("RESULT: OK"); sys.exit(0)
