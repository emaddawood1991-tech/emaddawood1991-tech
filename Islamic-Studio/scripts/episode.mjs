#!/usr/bin/env node
// new:    node scripts/episode.mjs new <slug>
// render: node scripts/episode.mjs render <slug> [--narration voice.wav]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [cmd, slug, ...rest] = process.argv.slice(2);
if (!["new", "render"].includes(cmd) || !/^[a-z0-9-]+$/.test(slug ?? "")) { console.error("usage: episode.mjs new|render <slug>"); process.exit(1); }
const dir = join(root, "episodes", slug);
const sh = (bin, a) => execFileSync(bin, a, { cwd: root, stdio: "inherit" });
if (cmd === "new") {
  if (existsSync(dir)) { console.error("episode exists; not overwriting"); process.exit(1); }
  mkdirSync(dir, { recursive: true });
  const t = JSON.parse(readFileSync(join(root, "presets/episode.template.json"), "utf8"));
  writeFileSync(join(dir, "episode.json"), JSON.stringify({ ...t, slug }, null, 2));
  writeFileSync(join(dir, "sources.json"), JSON.stringify({ claims: [], notes: "" }, null, 2));
  writeFileSync(join(dir, "storyboard.md"), `# ${slug}\n\n| Time | Environment / camera | On screen (verified text only) | Audio |\n|---|---|---|---|\n`);
  console.log("created", dir);
} else {
  const ep = JSON.parse(readFileSync(join(dir, "episode.json"), "utf8"));
  sh("python3", ["scripts/verify.py", dir]); // throws (blocks the render) if any claim fails
  const i = rest.indexOf("--narration");
  const narration = i >= 0 ? resolve(rest[i + 1]) : null;
  mkdirSync(join(root, "renders/_tmp"), { recursive: true });
  const props = join(root, "renders/_tmp", `${slug}.props.json`);
  // Narration drives the beads: one tick per spoken repetition.
  const ticks = narration && ep.composition.startsWith("dhikr")
    ? JSON.parse(execFileSync("python3", ["scripts/ticks.py", narration, "--expect", String(ep.props.repetitions)], { cwd: root }).toString())
    : undefined;
  writeFileSync(props, JSON.stringify({ ...ep.props, ...(ticks ? { ticks } : {}) }));
  const silent = join(root, "renders/_tmp", `${slug}.mp4`), out = join(root, "renders", `${slug}.mp4`);
  sh("node", ["scripts/render.mjs", ep.composition, "--props", props, "--out", silent]);
  const env = JSON.parse(readFileSync(join(root, "environments", ep.props.environment, "preset.json"), "utf8"));
  const amb = join(root, "renders/_tmp", `${slug}.ambience.wav`);
  const secs = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", silent]).toString().trim();
  // beadSound: optional soft click layer, off unless the episode asks for it.
  sh("python3", ["scripts/make_ambience.py", env.ambience + (ep.beadSound ? "+beads" : ""), secs, amb]);
  sh("bash", ["scripts/mix.sh", silent, out, amb, ...(narration ? [narration] : [])]);
  sh("python3", ["scripts/qa.py", out, ...(ep.composition.endsWith("-wide") ? ["--wide"] : [])]);
  rmSync(join(root, "renders/_tmp"), { recursive: true, force: true });
}
