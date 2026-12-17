# Motion Canvas (V4 proof)
`@motion-canvas/*` 3.17.2 (MIT). One scene (`src/scenes/flow.tsx`): a 4-step workflow diagram, 1080x1920, 30 fps, 5 s.
## Render headlessly (verified 2026-12-17, 151 PNG frames)
```
cd agentoon-video/motion-canvas && npm install
npx vite --port 9000 --host 127.0.0.1 &        # editor / render server
node render.cjs                                  # Playwright clicks Render; frames land in output/project/
ffmpeg -framerate 30 -i output/project/%06d.png -frames:v 150 -c:v libx264 -crf 12 -pix_fmt yuv420p ../remotion-fx/public/v4/mc-flow.mp4
```
Notes: the editor tries to load assets from unpkg.com (blocked in the sandbox); rendering still works. `vite.config.ts` uses a CJS interop for the plugin default export.
