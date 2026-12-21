#!/usr/bin/env node
// Usage: node render.mjs <video.json> [--out DIR] [--preview-only]
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studio = join(dirname(fileURLToPath(import.meta.url)), "..", "studio");
const args = process.argv.slice(2);
const cfgPath = resolve(args.find((a) => a.endsWith(".json")) ?? join(studio, "videos/hasbiyallah.json"));
const outArg = args.indexOf("--out");
const video = JSON.parse(readFileSync(cfgPath, "utf8"));
const out = resolve(outArg >= 0 ? args[outArg + 1] : join("islamic-videos", video.slug));
const die = (m) => { console.error("ERROR: " + m); process.exit(1); };

// Religious-text gate: nothing renders without a recorded verification.
const v = video.verification;
if (!v || v.status !== "verified" || !v.reference || !v.checkedAgainst) die("video.verification is missing or incomplete (see references/religious-accuracy.md)");
if (video.phraseLines.join(" ") !== v.arabic) die("on-screen phrase differs from the verified Arabic text");
if (!(video.repetitions >= 1 && video.repetitions <= 33)) die("repetitions must be 1-33 (ring layout limit)");
if (video.durationSeconds < 6 + video.repetitions * 0.8) die("duration too short for this repetition count");

const style = JSON.parse(readFileSync(join(studio, "styles", `${video.style}.json`), "utf8"));
mkdirSync(out, { recursive: true });
const props = { video: { ...video }, style };
if (video.audio) { // user-supplied recitation/lecture audio, path relative to the config file
  const src = resolve(dirname(cfgPath), video.audio);
  if (!existsSync(src)) die("audio not found: " + src);
  mkdirSync(join(studio, "public/user"), { recursive: true });
  copyFileSync(src, join(studio, "public/user", basename(src)));
  props.video.audio = `user/${basename(src)}`;
}
const propsFile = join(out, ".props.json");
writeFileSync(propsFile, JSON.stringify(props));

const shell = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell"].find((p) => p && existsSync(p));
const common = [`--props=${propsFile}`, ...(shell ? [`--browser-executable=${shell}`] : [])];
const remotion = (...a) => execFileSync(join(studio, "node_modules/.bin/remotion"), [...a, ...common], { cwd: studio, stdio: ["ignore", "ignore", "inherit"] });
const ffmpeg = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });

// Preview: 4 moments side by side.
const total = video.durationSeconds * 30;
const shots = [0.07, 0.3, 0.62, 0.95].map((p, i) => {
  const f = join(out, `.shot${i}.png`);
  remotion("still", "src/index.ts", video.style, f, `--frame=${Math.round(total * p)}`);
  return f;
});
ffmpeg(...shots.flatMap((s) => ["-i", s]), "-filter_complex", "[0]scale=540:-1[a];[1]scale=540:-1[b];[2]scale=540:-1[c];[3]scale=540:-1[d];[a][b][c][d]hstack=4", "-frames:v", "1", "-q:v", "2", join(out, "preview.jpg"));
copyFileSync(shots[2], join(out, "poster.png"));
shots.forEach((s) => rmSync(s));
console.log("preview:", join(out, "preview.jpg"));

const mp4 = join(out, `${video.slug}.mp4`);
if (!args.includes("--preview-only")) {
  remotion("render", "src/index.ts", video.style, mp4, "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--color-space=bt709", ...(video.audio ? [] : ["--muted"]));
  const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", mp4]));
  const s = info.streams.find((x) => x.codec_type === "video");
  const checks = {
    codec: [s.codec_name, "h264"], pixelFormat: [s.pix_fmt, "yuv420p"], size: [`${s.width}x${s.height}`, "1080x1920"],
    fps: [s.r_frame_rate, "30/1"], frames: [Number(s.nb_read_frames), total],
    audioTracks: [info.streams.filter((x) => x.codec_type === "audio").length, video.audio ? 1 : 0],
  };
  execFileSync("ffmpeg", ["-v", "error", "-xerror", "-i", mp4, "-f", "null", "-"]); // full decode
  const failed = Object.entries(checks).filter(([, [got, want]]) => got !== want);
  const report = { file: basename(mp4), passed: !failed.length, fullDecode: "ok", durationSeconds: Number(info.format.duration), sizeMB: +(info.format.size / 1e6).toFixed(2), checks };
  writeFileSync(join(out, "verification-report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 2));
  if (failed.length) die("export verification failed");
}
rmSync(propsFile);
rmSync(join(studio, "public/user"), { recursive: true, force: true });
if (resolve(out, "config.json") !== cfgPath) copyFileSync(cfgPath, join(out, "config.json"));
