// Fast checks: types, skills, presets, verification (positive and negative), voice ticks.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
let failed = 0;
const check = (name, ok) => { console.log(ok ? "PASS" : "FAIL", name); failed += !ok; };

execFileSync("node", ["scripts/gen-fonts.mjs"], { cwd: root, stdio: "ignore" });
check("typescript", spawnSync("npx", ["tsc"], { cwd: root }).status === 0);

const skills = join(root, "..", ".claude/skills");
const names = readdirSync(skills).filter((n) => /^(skill-islamic|islamic-|andalus-)/.test(n));
check("12 skills", names.length === 12);
for (const n of names) {
  const s = readFileSync(join(skills, n, "SKILL.md"), "utf8");
  check(`skill ${n}`, s.startsWith(`---\nname: ${n}\ndescription: `) && s.includes("\n---\n"));
}
for (const e of ["moonlight", "rain", "fajr", "sunset", "cordoba", "gardens", "library", "balcony", "market"]) check(`preset ${e}`, json(`environments/${e}/preset.json`).id === ({ cordoba: "cordoba-mosque", gardens: "generalife-gardens" }[e] ?? `andalus-${e}`));
check("registry", json("registry/style-registry.json").entries.length > 0);

const verify = (dir) => spawnSync("python3", ["scripts/verify.py", dir], { cwd: root }).status;
const temp = (claim, shown = claim.arabic) => {
  const d = mkdtempSync(join(tmpdir(), "ep-"));
  writeFileSync(join(d, "episode.json"), JSON.stringify({ props: { phrase: shown } }));
  writeFileSync(join(d, "sources.json"), JSON.stringify({ claims: [{ ...claim, field: "phrase" }] }));
  return d;
};
const bukhari = { type: "hadith", collection: "bukhari", number: 4564, grade: "Sahih al-Bukhari", arabic: "حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ" };
check("verify bukhari 4564", verify(temp(bukhari)) === 0);
check("verify quran 3:173", verify(temp({ type: "quran", surah: 3, ayah: 173, arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ" })) === 0);
check("reject wrong wording", verify(temp({ type: "quran", surah: 3, ayah: 173, arabic: bukhari.arabic })) === 1);
check("reject text differing on screen", verify(temp(bukhari, "نص آخر")) === 1);

const wav = join(mkdtempSync(join(tmpdir(), "a-")), "u.wav");
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "aevalsrc='if(lt(mod(t,2),1),sin(2*PI*300*t),0)':d=6", wav]);
check("voice ticks", execFileSync("python3", ["scripts/ticks.py", wav], { cwd: root }).toString().trim() === "[30, 90, 150]");
process.exit(failed ? 1 : 0);
