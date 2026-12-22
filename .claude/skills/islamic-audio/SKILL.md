---
name: islamic-audio
description: Original audio by default; Dawoud-voice Arabic narration (Chatterbox) only on request; authorised recitation, ambience, loudness and sync for Islamic videos.
---

# Audio production

`STUDIO` = `Islamic-Studio/` in this repository. Run commands from inside it. First run: `bash scripts/setup.sh`. Outside the repo, set `ISLAMIC_STUDIO` to a clone of it.

## Instructions
1. Add no voice by default. Only when the user asks for narration, use the authorised "Dawoud" voice: `assets/audio/voices/dawoud.wav`, synthesised with Chatterbox Multilingual (`language_id="ar"`). If the file is missing, ask for a clean 10–30 s recording; never substitute another voice silently.
2. Confirm the voice owner consented before cloning. Never clone a reciter or scholar without authorisation. Never use the Agentoon voice.
3. No AI recitation of Quran. Use only authorised human recitation the user supplies.
4. `python3 scripts/narrate.py --text "..." --out out.wav` (first time: `bash scripts/setup_voice.sh`). Listen or have the user listen before release.
5. Ambience presets: fountain rain wind birds night room page beads, joined with `+`. No music by default.

## Scripts
- `scripts/narrate.py`, `setup_voice.sh`, `make_ambience.py`, `mix.sh`, `ticks.py`

## Reusable components
- Ambience is synthesised, so it carries no third-party licence.

## Input examples
- `python3 scripts/make_ambience.py fountain+night 15 amb.wav`

## Output requirements
- Ambience only −30 LUFS; with voice −16 LUFS and ambience far below; true peak ≤ −1 dBFS

## Quality control checklist
- [ ] Pronunciation checked by a person
- [ ] No clipping
- [ ] Sync checked against frames

## Error recovery
- Chatterbox download refused: the hosts huggingface.co, download.pytorch.org and cas-bridge.xethub.hf.co must be allowed.
- CPU synthesis is slow: keep lines short.
- Words and timing: `scripts/transcribe.py`, then `scripts/align.py`; check captions by ear.
