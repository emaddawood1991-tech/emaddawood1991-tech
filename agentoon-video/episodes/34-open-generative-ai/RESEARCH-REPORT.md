# Verified project research — Open Generative AI (checked 2026-12-04)
| Item | Verified value | Source |
|---|---|---|
| Repo | github.com/Anil-matcha/Open-Generative-AI (public) | Playwright capture + Firecrawl scrape |
| Developer | Anil Matcha (owner account Anil-matcha) | repo URL / commits |
| Stars / forks | **37.6k stars, 7.2k forks** (reference video showed 32.2k — NOT reused) | GitHub page capture, 2026-12-04 |
| License | MIT (LICENSE file: "MIT License … Open Generative AI Contributors"; package.json "license": "MIT") | repo files |
| Latest release | **v2.1.0** "Expanded Models & Studio Workflows" (Latest), 3 days before capture | /releases capture |
| Model count | **Inconsistent in the project's own text:** release notes + README header say "600+ models across 14 studios"; README feature list says "200+ models"; GitHub About says "800+". → video says only "hundreds of models"/no number | README, release notes, About |
| Studios | Image, Video, Audio, AI Clipping, Vibe Motion, Lip Sync, Body Swap, Cinema, Marketing, Workflows, Agents, Design Agent, Apps, MCP & CLI (hosted studio nav) | muapi.ai/open-generative-ai capture |
| Desktop installers (v2.1.0) | macOS arm64 .dmg, macOS Intel .dmg, Windows x64 .exe, Linux .AppImage + .deb | Releases page |
| Code signing | README: installers are **not code-signed / notarized** (Windows SmartScreen, macOS Gatekeeper notes) — we do not show disabling protections | README |
| Cloud generation | Powered by Muapi.ai; needs a Muapi API key; credits/charges apply (hosted site: "Enter API Key", Pricing) | README + studio capture |
| Local inference | Desktop app only. **sd.cpp** (bundled, image models SD1.5/SDXL/Z-Image; CPU, Metal, CUDA/Vulkan/ROCm). **Wan2GP** (user-installed; video + large image models; NVIDIA/AMD GPU, e.g. Wan 2.1 1.3B ≈ 8 GB VRAM). 16 GB RAM advised for Z-Image | README "Local Model Inference" |
| Developer setup | `git clone --recurse-submodules https://github.com/Anil-matcha/Open-Generative-AI.git` → `cd` → `npm run setup` → `npm run electron:dev` (or `npm run dev`) | README |
| Subscription prices | Only the README's own "approximate" ranges (Midjourney ~$10–$120, Runway ~$12–$76, Kling ~$10–$92, Luma ~$10–$100+, Pika ~$8–$58 /mo). Vendor pricing pages were not captured (not reachable) → labelled "approximate README ranges" | README table |
| Not verified | Whether any given model is "free"; generation speed/quality (no generation was run) | — |
Content note: the project advertises "no content filters"; the video does not promote that and shows no explicit content.
