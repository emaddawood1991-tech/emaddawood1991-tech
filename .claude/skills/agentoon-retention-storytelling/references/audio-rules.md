# Audio rules for retention (extends `/agentoon-audio`; nothing here replaces it)
- **Voice:** the approved voice for the style (Adam for the robot/Style 2-4 narration once the owner's MP3s exist; a local Kokoro stand-in is always labelled as such). Natural, confident delivery. Never silently swap voices.
- **Pace:** about 155-170 words per minute while speaking; no dead air over about 1 s; sections back to back; cut filler pauses. Measure with `validate-render.sh <mp4> <word_count>` (it reports speaking-only pace separately).
- **Start immediately:** narration begins within the first second of the hook.
- **Meaningful audio throughout:** music bed under the voice (18-24 dB below), mood changes at BOOST->VALUE and at PAYOFF; no stretch of silence or of unchanged sound for more than about 8 s without a quiet event (type, tick, pop, step).
- **Sync SFX to the visual event** from the same schedule/word cue as the animation (`wf()`/cue lists): mouse click on the cursor frame, typing for the typing window, soft pop when a card builds, tick on a counter step, soft impact on a payoff reveal. One SFX per 0.5 s at most; whooshes only on real transitions; no glitch/riser spam.
- **Levels:** about -15 LUFS integrated, true peak <= -1 dBTP, voice always dominant. Fix a low render with loudnorm without re-rendering the video.
- **Subtitles:** word-timed, the active word highlighted (colour = the scene's accent), 4-5 words per chunk, away from the interface/code being discussed, inside the platform-safe area; "dot A I" is spoken text only, the screen shows `.ai`.
