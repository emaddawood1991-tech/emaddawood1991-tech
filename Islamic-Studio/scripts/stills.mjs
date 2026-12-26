#!/usr/bin/env node
// Usage: node scripts/stills.mjs <compositionId> <props.json> <outdir> <frame,frame,...>  (one bundle, many frames)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const [id, props, dir, frames] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
execFileSync("node", ["scripts/gen-fonts.mjs"]);
const browserExecutable = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell"].find((p) => p && existsSync(p));
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const inputProps = JSON.parse(readFileSync(props, "utf8"));
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, chromiumOptions });
for (const f of frames.split(",").map(Number)) {
  await renderStill({ serveUrl, composition, inputProps, frame: f, output: `${dir}/f${String(f).padStart(5, "0")}.png`, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000 });
  console.log(f);
}
