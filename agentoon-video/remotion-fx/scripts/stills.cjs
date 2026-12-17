// Render several stills of one composition from ONE bundle. Usage: node scripts/stills.cjs <CompId> <outDir> <frame,frame,...>
const path = require("path"); const fs = require("fs");
(async () => {
  const { bundle } = require("@remotion/bundler"); const { renderStill, selectComposition } = require("@remotion/renderer");
  const [id, out, fr] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const cands = [process.env.REMOTION_BROWSER, ...(fs.existsSync("/opt/pw-browsers") ? fs.readdirSync("/opt/pw-browsers").filter((d) => d.startsWith("chromium_headless_shell")).flatMap((d) => [`/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`, `/opt/pw-browsers/${d}/chrome-linux/headless_shell`]) : [])].filter(Boolean);
  const browserExecutable = cands.find((p) => fs.existsSync(p));
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
  const comp = await selectComposition({ serveUrl, id, browserExecutable });
  for (const f of fr.split(",").map(Number)) {
    await renderStill({ composition: comp, serveUrl, frame: f, output: path.join(out, `f${String(f).padStart(4, "0")}.png`), browserExecutable, chromiumOptions: { gl: "swangle" } });
    console.log("still", f);
  }
})().catch((e) => { console.error(e); process.exit(1); });
