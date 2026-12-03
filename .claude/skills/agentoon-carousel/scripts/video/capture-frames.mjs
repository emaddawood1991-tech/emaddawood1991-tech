#!/usr/bin/env node
// Deterministic HTML → PNG frame capture for the carousel's video slide (Remotion-style, no extra install).
// Usage: node capture-frames.mjs --scene <scene.template.html> --out <frames-dir> [--duration 8] [--fps 30]
//        [--index 1 --total 9] [--poster <t> <file.png>] [--only <t1,t2,..>]
// The scene must define window.renderFrame(t) (t in seconds) and may read ?nofooter. Placeholders in the template:
//   <!--SPRITE-->  → Agentoon sprite.svg (mascot + icons)     <!--FOOTER--> → standard carousel footer
// Safe-area check (100 top / 180 bottom / 70 sides, i.e. x 70–1010, y 100–1170): every element with class "crit" or data-crit
// that is visible (opacity>.5) must sit inside it; results are written to <out>/../video-safe-area-report.json. Exit 1 on violations.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(here, "..", "..");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i >= 0 ? process.argv[i + 1] : d; };
const scenePath = path.resolve(arg("scene")); const outDir = path.resolve(arg("out"));
const duration = +arg("duration", 8), fps = +arg("fps", 30), index = +arg("index", 1), total = +arg("total", 9);
const posterI = process.argv.indexOf("--poster");
const only = arg("only", null);
const checkEvery = +arg("check-every", 5);
fs.mkdirSync(outDir, { recursive: true });
const sprite = fs.readFileSync(path.join(skillRoot, "assets", "sprite.svg"), "utf8");
const p2 = (n) => String(n).padStart(2, "0");
const footer = `<div class="footer"><div class="brand"><svg class="mascot" viewBox="0 0 200 230" width="38" height="44" data-decor><use href="#mascot-happy"/></svg><span>agentoon<b>.ai</b></span></div><div class="pg"><i>${p2(index)}</i> / ${p2(total)}</div><div>@agentoon.ai</div></div>`;
let html = fs.readFileSync(scenePath, "utf8").replace("<!--SPRITE-->", sprite).replace("<!--FOOTER-->", footer);
const built = path.join(path.dirname(scenePath), "scene.html");
fs.writeFileSync(built, html);
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
const url = pathToFileURL(built).href;
await page.goto(url); await page.evaluate(() => document.fonts.ready);
const N = Math.round(duration * fps);
const SAFE = { l: 70, t: 100, r: 1010, b: 1170 };
const viol = [];
const times = only ? only.split(",").map(Number) : Array.from({ length: N }, (_, i) => i / fps);
for (let k = 0; k < times.length; k++) {
  const t = times[k]; const i = only ? k : Math.round(t * fps);
  await page.evaluate((t) => window.renderFrame(t), t);
  if (!only && i % checkEvery === 0) {
    const bad = await page.evaluate((S) => [...document.querySelectorAll(".crit,[data-crit]")].map((e) => {
      const cs = getComputedStyle(e); let o = parseFloat(cs.opacity); let p = e.parentElement; while (p && p !== document.body) { o *= parseFloat(getComputedStyle(p).opacity); p = p.parentElement; }
      const r = e.getBoundingClientRect(); return { id: e.id || e.className, o, l: r.left, t: r.top, r: r.right, b: r.bottom };
    }).filter((x) => x.o > 0.5 && (x.l < S.l - 0.5 || x.t < S.t - 0.5 || x.r > S.r + 0.5 || x.b > S.b + 0.5)), SAFE);
    for (const b of bad) viol.push({ frame: i, time: +t.toFixed(2), el: b.id, opacity: +b.o.toFixed(2), left: +b.l.toFixed(1), top: +b.t.toFixed(1), right: +b.r.toFixed(1), bottom: +b.b.toFixed(1) });
  }
  await page.screenshot({ path: path.join(outDir, `f${String(i).padStart(4, "0")}.png`) });
  if (i % 30 === 0) process.stdout.write(`frame ${i}/${N}\n`);
}
if (posterI >= 0) {
  const pt = +process.argv[posterI + 1], pf = path.resolve(process.argv[posterI + 2]);
  await page.goto(url + "?nofooter"); await page.evaluate(() => document.fonts.ready); await page.evaluate((t) => window.renderFrame(t), pt);
  await page.screenshot({ path: pf }); console.log("poster →", pf);
}
await browser.close();
fs.writeFileSync(path.join(outDir, "..", "video-safe-area-report.json"), JSON.stringify({ safe: SAFE, violations: viol }, null, 1));
console.log(viol.length ? `✗ ${viol.length} safe-area violations (see video-safe-area-report.json)` : `✓ video safe area: all .crit elements inside x70–1010, y100–1170 (checked every ${checkEvery} frame(s))`);
process.exit(viol.length ? 1 : 0);
