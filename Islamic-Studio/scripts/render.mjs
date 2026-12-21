#!/usr/bin/env node
// Usage: node scripts/render.mjs <compositionId> [--out file] [--props file.json] [--still N] [--frames a-b]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const id = args[0];
if (!id || id.startsWith("--")) { console.error("usage: render.mjs <compositionId>"); process.exit(1); }
const still = opt("--still");
const out = resolve(opt("--out") ?? join(root, still ? "previews" : "renders", `${id}.${still ? "png" : "mp4"}`));
mkdirSync(dirname(out), { recursive: true });
execFileSync("node", [join(root, "scripts/gen-fonts.mjs")], { stdio: "inherit" });
const shell = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell"].find((p) => p && existsSync(p));
const flags = ["--gl=swangle", ...(opt("--frames") ? [`--frames=${opt("--frames")}`] : []), ...(shell ? [`--browser-executable=${shell}`] : []), ...(opt("--props") ? [`--props=${resolve(opt("--props"))}`] : [])];
const cmd = still !== undefined
  ? ["still", "src/index.ts", id, out, `--frame=${still}`]
  : ["render", "src/index.ts", id, out, "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--color-space=bt709", "--muted", "--timeout=120000", "--concurrency=3"];
execFileSync(join(root, "node_modules/.bin/remotion"), [...cmd, ...flags], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
console.log(out);
