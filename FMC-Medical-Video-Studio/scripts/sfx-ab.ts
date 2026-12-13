/**
 * FMC A/B SOUND PASS — mixes an ALREADY RENDERED picture (never renders video) twice and validates both:
 *   A = FMC CALM (narration + soft bed, no effects)   B = FMC PREMIUM SOFT FX (needs the slug's recorded approval + a cue file)
 *   npm run sfx:ab -- --video <picture.mp4> --slug <slug> --out <dir>/<name>.mp4 [--cues docs/<slug>/sfx-cues.json]
 * Writes <out>_A_calm.mp4 and, only if approved, <out> (B), stems in <outdir>/stems/A_calm and B_premium, validator reports, and a comparison table.
 * The mixer itself refuses B without the approval (src/components/fmc-audio); this script never works around that. It approves nothing.
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, basename} from 'node:path';
import {arg} from '../lib/common';

const video = arg('video'), slug = arg('slug'), out = arg('out'), cues = arg('cues');
if (!video || !slug || !out) throw new Error('usage: npm run sfx:ab -- --video <picture.mp4> --slug <slug> --out <dir/name.mp4> [--cues cues.json]');
if (!existsSync(video)) throw new Error(`picture not found: ${video}`);
const dir = dirname(out), base = basename(out, '.mp4'); mkdirSync(join(dir, 'stems'), {recursive: true});
const run = (args: string[]) => spawnSync('npx', ['tsx', ...args], {encoding: 'utf8', maxBuffer: 1 << 28});
const sum = (stems: string, file: string, name: string) => {
  const r = run(['scripts/audio-validate.ts', '--audio', file, '--slug', slug, '--stems', stems, '--out', join(dir, `audio-validate-${name}.md`)]);
  const t = r.stdout; const m = (re: RegExp) => t.match(re)?.[1]?.trim() ?? 'n/a';
  return {name, result: m(/Result: \*\*(.+?)\*\*/), loud: m(/Integrated (.+?)·/), sfx: (t.match(/- sfx: .+/g) ?? []).length, status: r.status};
};
const rows: any[] = []; const notes: string[] = [];
const aFile = join(dir, `${base}_A_calm.mp4`), aStems = join(dir, 'stems', 'A_calm');
const a = run(['scripts/mix-audio.ts', '--video', video, '--out', aFile, '--slug', slug, '--stems', aStems]);
if (a.status !== 0 && !existsSync(aFile)) throw new Error('Calm mix failed:\n' + a.stderr.slice(-800));
rows.push(sum(aStems, aFile, 'A'));
if (!cues || !existsSync(cues)) notes.push('B skipped: no --cues file.');
else {
  const bStems = join(dir, 'stems', 'B_premium');
  const b = run(['scripts/mix-audio.ts', '--video', video, '--out', out, '--slug', slug, '--preset', 'premium-soft-fx', '--sfx-cues', cues, '--stems', bStems]);
  if (!existsSync(out)) notes.push('B NOT produced (the mixer refused or failed — usually no recorded approval for this slug: `npm run approve -- audio-preset <slug> --by "Name"`): ' + (b.stderr + b.stdout).split('\n').filter((l) => /refus|approv|ERROR/i.test(l)).slice(0, 3).join(' | '));
  else rows.push(sum(bStems, out, 'B'));
}
const md = ['# FMC sound A/B', '', `Picture: \`${video}\` · slug \`${slug}\``, '', '| Version | File | Validator | Loudness / true peak | SFX sources |', '|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.name} | ${r.name === 'A' ? aFile : out} | ${r.result} | ${r.loud} | ${r.sfx} |`), '', ...notes, '', 'Automated checks only. Neither version is approved: listen to both, then choose. If any accent is noticeable, keep A.'].join('\n');
writeFileSync(join(dir, `${base}.sound-ab.md`), md + '\n'); console.log(md);
