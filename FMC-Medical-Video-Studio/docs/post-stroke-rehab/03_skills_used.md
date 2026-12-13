# 03 · Skills / commands actually used
Invoked with the Skill tool this episode: `fmc-video-producer`, `fmc-motion`, `fmc-medical-vfx`, `fmc-soft-sfx`, `remotion-markup`, `motion-broll` (reference only; it is a talking-head HTML engine, not used as a renderer).
Not run: `/hyperframes-registry` and `/lemo-opuscar:lemo-opuscar` (plugins not installed in this container), `/media-use` (forbidden by FMC policy: HeyGen/catalog audio), `/sound-effects` (its default whoosh/click kit conflicts with policy; no assets taken), `remotion-best-practices` / `remotion-captions` (not invoked).
Agentoon source was never accessible. Blender: the `blender` binary is unavailable; the brain was built headless with `bpy` 5.3.1 (`pip install bpy`), script `v7/blender/brain.py`.
Everything else is the existing FMC code: Remotion, `fmc-motion`, `fmc-effects`, `mix-audio`, `audio:validate`, `sfx:ab`.
