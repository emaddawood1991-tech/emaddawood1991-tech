/**
 * FMC SOFT-SFX SCREEN — measures every file of a sound library against the FMC "soft" rules and writes a shortlist. Read-only; never copies or mixes.
 *   npm run sfx:screen -- [--lib .claude/skills/sound-effects/sfx] [--out docs/sfx-screen.md]
 * The library must have a manifest.json (the Barty-Bart/motion-graphics layout: bundled[] with file, category, license, attribution).
 * A file is a CANDIDATE only if: licence is CC0, category is not a hard-banned type, and the measurements are soft:
 *   attack (10%→90% of the 20 ms envelope) ≥ 150 ms · crest (peak−RMS) ≤ 15 dB · spectral centroid ≤ 2500 Hz · sub-100 Hz energy ≤ 40 % · 0.8–6 s.
 * Measurements flag candidates; they cannot judge comfort. A human must still listen (Premium Soft FX needs the user's approval).
 */
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {arg} from '../lib/common';

export const BANNED_CATEGORIES = ['whoosh', 'click', 'tick', 'pop', 'impact', 'glitch', 'typing', 'riser', 'transition', 'ui-blip', 'ding'];
export const SOFT_LIMITS = {minAttackMs: 150, maxCrestDb: 15, maxCentroidHz: 2500, maxSubBassShare: 0.4, minSec: 0.8, maxSec: 6};
const SR = 22050;

export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) {
      const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
}

export type Measure = {sec: number; peakDb: number; crestDb: number; attackMs: number; centroidHz: number; subBassShare: number};
export function measure(x: Float32Array): Measure {
  const sec = x.length / SR;
  let peak = 0, sq = 0; for (const v of x) { peak = Math.max(peak, Math.abs(v)); sq += v * v; }
  const rms = Math.sqrt(sq / Math.max(1, x.length));
  const hop = Math.round(SR * 0.02), env: number[] = [];
  for (let i = 0; i + hop <= x.length; i += hop) { let s = 0; for (let j = 0; j < hop; j++) s += x[i + j] ** 2; env.push(Math.sqrt(s / hop)); }
  const emax = Math.max(...env, 1e-9); const first = (th: number) => env.findIndex((e) => e >= th * emax);
  const attackMs = Math.max(0, (first(0.9) - first(0.1)) * 20);
  const N = 2048, re = new Float64Array(N), im = new Float64Array(N); let num = 0, den = 0, sub = 0, frames = 0;
  for (let s = 0; s + N <= x.length; s += N * 2) {
    for (let i = 0; i < N; i++) { re[i] = x[s + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0; }
    fft(re, im); frames++;
    for (let k = 1; k < N / 2; k++) { const m = re[k] ** 2 + im[k] ** 2, f = (k * SR) / N; num += f * m; den += m; if (f < 100) sub += m; }
  }
  return {sec, peakDb: 20 * Math.log10(peak + 1e-9), crestDb: 20 * Math.log10((peak + 1e-9) / (rms + 1e-9)), attackMs, centroidHz: den ? num / den : 0, subBassShare: den ? sub / den : 0};
}
export function softVerdict(category: string, license: string, m: Measure): string[] {
  const why: string[] = [];
  if (!/CC0/i.test(license)) why.push(`licence "${license}" is not CC0`);
  if (BANNED_CATEGORIES.includes(category)) why.push(`category "${category}" is on the FMC banned list`);
  if (m.attackMs < SOFT_LIMITS.minAttackMs) why.push(`attack ${m.attackMs.toFixed(0)} ms < ${SOFT_LIMITS.minAttackMs}`);
  if (m.crestDb > SOFT_LIMITS.maxCrestDb) why.push(`crest ${m.crestDb.toFixed(1)} dB > ${SOFT_LIMITS.maxCrestDb}`);
  if (m.centroidHz > SOFT_LIMITS.maxCentroidHz) why.push(`centroid ${m.centroidHz.toFixed(0)} Hz > ${SOFT_LIMITS.maxCentroidHz}`);
  if (m.subBassShare > SOFT_LIMITS.maxSubBassShare) why.push(`sub-100 Hz share ${(m.subBassShare * 100).toFixed(0)} % > 40`);
  if (m.sec < SOFT_LIMITS.minSec || m.sec > SOFT_LIMITS.maxSec) why.push(`duration ${m.sec.toFixed(2)} s outside ${SOFT_LIMITS.minSec}–${SOFT_LIMITS.maxSec}`);
  return why;
}
function decode(file: string): Float32Array {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], {maxBuffer: 1 << 28});
  return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4));
}

if (process.argv[1]?.endsWith('sfx-screen.ts')) {
  const lib = arg('lib', '../.claude/skills/sound-effects/sfx')!;
  const manifestFile = join(lib, 'manifest.json');
  if (!existsSync(manifestFile)) throw new Error(`no manifest.json in ${lib}: install the sound-effects skill (npx skills add Barty-Bart/motion-graphics) or pass --lib`);
  const items: any[] = JSON.parse(readFileSync(manifestFile, 'utf8')).bundled ?? [];
  const rows = items.filter((i) => existsSync(join(lib, i.file))).map((i) => {
    const m = measure(decode(join(lib, i.file))); return {file: i.file, category: i.category, license: i.license, attribution: i.attribution, m, why: softVerdict(i.category, i.license, m)};
  });
  const ok = rows.filter((r) => r.why.length === 0);
  const md = [`# FMC soft-SFX screen`, '', `Library: \`${lib}\` — ${rows.length} files measured, **${ok.length} candidate(s)**.`, `Limits: ${JSON.stringify(SOFT_LIMITS)}; banned categories: ${BANNED_CATEGORIES.join(', ')}.`, '', '| File | Cat | Licence | Attack ms | Crest dB | Centroid Hz | Sub-bass | Verdict |', '|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.file} | ${r.category} | ${r.license} | ${r.m.attackMs.toFixed(0)} | ${r.m.crestDb.toFixed(1)} | ${r.m.centroidHz.toFixed(0)} | ${(r.m.subBassShare * 100).toFixed(0)} % | ${r.why.length ? 'reject: ' + r.why.join('; ') : '**candidate (listen first)**'} |`),
    '', 'Candidates are measurements only; none is approved until a human listens (and Premium Soft FX is approved for the slug).'].join('\n');
  const out = arg('out'); if (out) writeFileSync(out, md + '\n');
  console.log(md);
}
