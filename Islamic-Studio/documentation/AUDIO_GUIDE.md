# Audio
- No music by default. Ambience is synthesised here (`scripts/make_ambience.py`): fountain rain wind birds night room page beads.
- Levels: ambience alone −30 LUFS; narration −16 LUFS with ambience far below; true peak ≤ −1 dBFS.
- Narration: Dawoud voice, Chatterbox Multilingual `ar`. Needs `assets/audio/voices/dawoud.wav` (clean 10–30 s, one speaker, with the owner's consent; git-ignored) and `scripts/setup_voice.sh`.
- Quran: authorised human recitation only.
- Sync: `scripts/ticks.py` (one repetition per utterance). Cleanup and loudness in `scripts/mix.sh`.
- Transcription and word timing: `scripts/transcribe.py` (offline), `scripts/align.py`. A person checks the captions.
