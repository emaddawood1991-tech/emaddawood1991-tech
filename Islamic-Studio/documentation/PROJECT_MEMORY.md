# Project memory
- 2026-12-21: Al Andalus studio built (infrastructure phase). All designs pending user review.
- Signature location: The Courtyard of Light. Main style: Andalus Moonlight.
- Narration voice chosen by user: "Dawoud", Chatterbox, Arabic. Recording not yet supplied.
- Legacy campfire/starry renderer kept inside skill-islamic; not part of this identity.
- Demo phrase سبحان الله, 5 optional repetitions, source Sahih Muslim 2137.
- 2026-12-21: EP01 (moral story) produced as Style 09. Keep third-party audio and renders that contain it out of the public repo.
- The Dawoud voice reference exists on branch ccr-c020fdfe-f0dcgo (agentoon-video/assets/style4/voices).

## Voice preference (user request, 2026-12-22)
- Next videos use the user's own voice. Before narrating, check whether the user sent a recording for this video.
- Recording sent: use it as the narration (`episode.mjs render <episode> --narration <file>`).
- No recording: narrate with Chatterbox in the Dawoud voice (`scripts/narrate.py`), then let the user hear it first.
- `assets/audio/voices/dawoud.wav` is not in git. Restore it from branch `ccr-c020fdfe-f0dcgo`, path `agentoon-video/assets/style4/voices/dawoud-chatterbox-reference.wav`, or use a newer sample from the user.
- Never use it for Quran recitation.
