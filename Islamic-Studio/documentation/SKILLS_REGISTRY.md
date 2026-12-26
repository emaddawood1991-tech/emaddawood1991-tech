# Skills registry and tool inventory (2026-12-21)

## Studio skills (project `.claude/skills`, copied to `~/.claude/skills`)
skill-islamic, islamic-reference, andalus-environment, islamic-motion, islamic-typography, islamic-tasbih, islamic-storytelling, islamic-audio, islamic-verification, islamic-render, islamic-style-registry, islamic-video-recreation

## Tools
| Tool | Found | Installed | Used |
|---|---|---|---|
| Remotion 4.0.505 | npm | yes | yes |
| Remotion best-practices skill | synced plugin | already | read as guidance |
| Three.js 0.180.0 | npm | yes | yes |
| Playwright, headless Chromium | preinstalled | already | headless shell renders video |
| FFmpeg 6.1.1, numpy | system | already | yes |
| SVG (React) | built in | - | yes |
| HyperFrames (heygen-com/hyperframes, npm `hyperframes`) | verified exists | no | no (second renderer not needed) |
| GSAP | npm | no | no (frame-based timing instead) |
| Lemo Opuscar (lemomo-ai/lemo-opuscar) | verified exists, no clear licence | no | no |
| Claude Animation Base (JohnHeibel/ClaudeAnimationBase) | verified exists, cartoon style | no | no |
| OneTake (feitangyuan/onetake) | verified exists, no clear licence | no | no |
| Chatterbox TTS | PyPI | no (model hosts blocked) | no |
| yt-dlp, Whisper, Blender | not present | no | no |

## Update 2026-12-22
- Chatterbox multilingual (`chatterbox-tts`, PyPI): installed in `.cache/voice-venv` and tested with the Dawoud voice. Needs huggingface.co and us.aws.cdn.hf.co on first run.
- sherpa-onnx with Whisper large-v3 and Omnilingual CTC (k2-fsa releases): installed and used for Episode 01 transcription and caption timing.
- Where this file says either is missing, this update replaces it.

From Episode 08 the video skills produce bilingual Arabic and English subtitles by default.
