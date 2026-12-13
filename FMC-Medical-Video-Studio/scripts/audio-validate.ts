/**
 * FMC AUDIO VALIDATION (measurements on a mix that already exists — never renders video):
 *   npm run audio:validate -- --audio <mp4|wav> --slug <slug> [--stems dir] [--preset calm|premium-soft-fx] [--out report.md]
 *
 * Checks (functions in src/components/fmc-audio/FMCAudioValidation.ts):
 *   sources included (narration / music / SFX / footage audio) · SFX in Calm · duplicate / automatic / seam-aligned cues (from mix-report.json) ·
 *   audio embedded in stock footage · sudden loudness spikes (short-term LUFS) · clipping + true peak · abrupt cuts · silence inside narration ·
 *   narration start vs planned timeline.
 * It reports; it cannot judge comfort or pronunciation. Exit 1 on any ERROR.
 */
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {arg, loadContent, p} from '../lib/common';
import {loudness} from '../lib/audio-metrics';
import {FMC_AUDIO_TARGETS} from '../src/lib/audioPolicy';
import {computeTimeline, FPS} from '../src/lib/timeline';
import {ManifestSchema} from '../src/lib/schema';
import {auditSources, checkNarrationTiming, findAbruptCuts, findClipping, findLoudnessSpikes, findNarrationGaps, footageWithAudio, validateSoftFxCues, type Issue, type SourceItem} from '../src/components/fmc-audio/FMCAudioValidation';
import type {FMCAudioPresetId} from '../src/components/fmc-audio/FMCAudioPresets';

const audio = arg('audio') ?? arg('video');
if (!audio || !existsSync(audio)) throw new Error('--audio <file> (mp4 or wav) is required');
const slug = arg('slug', 'lower-back-pain')!;
const stems = arg('stems');
const issues: Issue[] = [];
const info: string[] = [];
const add = (i: Issue[]) => issues.push(...i);

// ── 1) preset + sources from the mix report written by mix-audio.ts ──
const reportFile = stems && existsSync(join(stems, 'mix-report.json')) ? join(stems, 'mix-report.json') : null;
const mixReport = reportFile ? JSON.parse(readFileSync(reportFile, 'utf8')) : null;
const requested = arg('preset') ?? mixReport?.preset ?? 'calm';
const preset: FMCAudioPresetId = requested === 'premium-soft-fx' ? 'premium-soft-fx' : 'calm';
info.push(`preset: ${preset}${mixReport ? ' (from mix-report.json)' : ' (no mix-report.json — assumed from --preset / default)'}`);
const sfxStemPresent = (() => {
  if (!stems || !existsSync(join(stems, 'sound_effects.wav'))) return null;
  const x = new Int16Array(execFileSync('ffmpeg', ['-v', 'error', '-i', join(stems, 'sound_effects.wav'), '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], {maxBuffer: 1 << 29}).buffer);
  let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  return 20 * Math.log10(m / 32768 + 1e-9) > -80;
})();
const sources: SourceItem[] = [
  {kind: 'narration', name: 'narration bus', present: true},
  {kind: 'music', name: 'ambient bed', present: true},
  ...((mixReport?.sfxCues ?? []) as any[]).map((c) => ({kind: 'sfx' as const, name: c.asset, present: true, note: `${c.kind} @ ${c.atSec}s`})),
  ...(sfxStemPresent ? [{kind: 'sfx' as const, name: 'sound_effects stem (non-silent)', present: true}] : []),
];
add(auditSources(preset, sources));
if (sfxStemPresent === null) info.push('no sound_effects stem supplied — cannot prove the SFX stem is silent');
// ── 2) stock footage with embedded audio (reported; the render mutes it) ──
const walk = (d: string, o: string[] = []) => { if (!existsSync(d)) return o; for (const n of readdirSync(d)) { const f = join(d, n); statSync(f).isDirectory() ? walk(f, o) : /\.(mp4|mov|webm|mkv)$/i.test(n) && o.push(f); } return o; };
const probes = walk(p('assets', 'footage')).map((f) => ({file: relative(p(), f), hasAudio: !!spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', f], {encoding: 'utf8'}).stdout.trim()}));
const fa = footageWithAudio(probes);
if (fa.length) info.push(`${fa.length} stock clip(s) carry an audio stream (muted by policy in every render, never mixed): ${fa.slice(0, 4).join(', ')}${fa.length > 4 ? '…' : ''}`);
// ── 3) timeline windows ──
const c = loadContent(slug);
const mf = p('assets', 'audio', slug, 'manifest.json');
const tl = existsSync(mf) ? computeTimeline(c, ManifestSchema.parse(JSON.parse(readFileSync(mf, 'utf8')))) : [];
const speech = tl.filter((t) => t.audioFile).map((t) => [(t.from + t.audioFrom) / FPS, (t.from + t.audioFrom + t.audioFrames) / FPS] as [number, number]);
const seams = tl.slice(1).map((t) => t.from / FPS);
// ── 4) cues (duplicates / automatic / seam aligned) ──
if (mixReport) add(validateSoftFxCues(mixReport.sfxCues?.map((x: any) => ({id: x.id, asset: x.asset, kind: x.kind, atSec: x.atSec, durationSec: x.durationSec ?? 2, relDb: x.relDb ?? -28, reason: x.reason ?? 'recorded in mix plan', trigger: x.trigger ?? 'editorial', humanReviewed: x.humanReviewed})) ?? [], {totalSec: mixReport.totalSec, seamsSec: seams, preset, spacingOverride: mixReport.spacingOverride ?? null}));
// ── 5) loudness, peak, clipping ──
const lu = loudness(audio);
if (Math.abs(lu.lufs - FMC_AUDIO_TARGETS.finalLufs) > 1.5) issues.push({level: 'WARN', code: 'loudness', msg: `integrated ${lu.lufs} LUFS (target ${FMC_AUDIO_TARGETS.finalLufs} ±1.5)`});
const decode = (af?: string) => { const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', audio, '-vn', ...(af ? ['-af', af] : []), '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], {maxBuffer: 1 << 29}); return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 2)); };
const pcm = decode();
let clipped = 0; for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) >= 32700) clipped++;
add(findClipping(lu.truePeakDb, FMC_AUDIO_TARGETS.truePeakCeilingDb, clipped));
// short-term loudness series (3 s window, 1 s hop) via ebur128 log
{
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-v', 'verbose', '-i', audio, '-vn', '-af', 'ebur128=framelog=verbose', '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 28});
  const rows = [...r.stderr.matchAll(/t:\s*([\d.]+)\s+TARGET:[^\n]*?M:\s*(-?[\d.inf]+)\s+S:\s*(-?[\d.inf]+)/g)].map((m) => ({t: +m[1], s: parseFloat(m[3])}));
  const oneHz: number[] = []; let next = 0; for (const x of rows) if (x.t >= next) { oneHz.push(x.s); next += 1; }
  const sp = findLoudnessSpikes(oneHz.filter((v) => isFinite(v) && v > -70), 1, 9);
  if (sp.length) issues.push({level: 'WARN', code: 'loudness-spike', msg: `short-term loudness jumps ≥ 9 dB at ${sp.map((s) => `${s.atSec}s (+${s.jumpDb})`).join(', ')}`});
  info.push(`short-term loudness: ${oneHz.filter((v) => isFinite(v)).length} samples, range ${Math.min(...oneHz.filter(isFinite)).toFixed(1)}…${Math.max(...oneHz.filter(isFinite)).toFixed(1)} LUFS`);
}
// ── 6) abrupt cuts + silence in narration + timing ──
{
  const hop = 480, n = Math.floor(pcm.length / hop), env: number[] = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) { const v = pcm[i * hop + j] / 32768; s += v * v; } env.push(10 * Math.log10(s / hop + 1e-12)); }
  const cuts = findAbruptCuts(env, speech);
  if (cuts.length) issues.push({level: 'WARN', code: 'abrupt-cut', msg: `abrupt level step (≥24 dB in 10 ms) outside narration at ${cuts.slice(0, 8).join(', ')} s`});
  const sil = spawnSync('ffmpeg', ['-hide_banner', '-i', audio, '-vn', '-af', 'silencedetect=n=-45dB:d=1.2', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  const starts = [...sil.matchAll(/silence_start:\s*(-?[\d.]+)/g)].map((m) => +m[1]), ends = [...sil.matchAll(/silence_end:\s*(-?[\d.]+)/g)].map((m) => +m[1]);
  const gaps = findNarrationGaps(starts.map((s, i) => [s, ends[i] ?? s + 1.2] as [number, number]), speech, 1.2);
  if (gaps.length) issues.push({level: 'WARN', code: 'narration-silence', msg: `silence ≥ 1.2 s inside narration windows at ${gaps.map((g) => g[0].toFixed(1) + 's').join(', ')}`});
  if (stems && existsSync(join(stems, 'narration.wav'))) {
    const nx = new Int16Array(execFileSync('ffmpeg', ['-v', 'error', '-i', join(stems, 'narration.wav'), '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], {maxBuffer: 1 << 29}).buffer);
    const measured = tl.filter((t) => t.audioFile).map((t) => { const a = Math.floor(((t.from + t.audioFrom) / FPS - 0.3) * 48000), b = Math.floor(((t.from + t.audioFrom) / FPS + 1.5) * 48000); let k = Math.max(0, a); for (; k < Math.min(b, nx.length); k++) if (Math.abs(nx[k]) > 600) break; return {id: t.id as string, firstSoundSec: k / 48000}; });
    add(checkNarrationTiming(tl.filter((t) => t.audioFile).map((t) => ({id: t.id as string, startFrame: t.from + t.audioFrom})), measured, FPS));
  } else info.push('no narration stem supplied — narration timing not measured');
}
// ── report ──
const errs = issues.filter((i) => i.level === 'ERROR').length;
const md = `# FMC audio validation\n\n- File: ${audio}\n- Preset: **${preset}**\n- Result: **${errs ? 'FAIL' : 'PASS (automated checks only)'}** — ${errs} error(s), ${issues.length - errs} warning(s)\n- Integrated ${lu.lufs} LUFS · true peak ${lu.truePeakDb} dBTP · ${clipped} clipped samples\n\n## Sources included\n${sources.filter((s) => s.present).map((s) => `- ${s.kind}: ${s.name}${s.note ? ` (${s.note})` : ''}`).join('\n')}\n${preset === 'calm' ? '- (Calm preset: no SFX source expected or found)\n' : ''}\n## Findings\n${issues.map((i) => `- **${i.level}** [${i.code}] ${i.msg}`).join('\n') || '- none'}\n\n## Notes\n${info.map((s) => `- ${s}`).join('\n')}\n\n_Not an approval: a human must listen to the mix (pronunciation, comfort, music/voice balance)._\n`;
console.log(md);
if (arg('out')) writeFileSync(arg('out')!, md);
process.exit(errs ? 1 : 0);
