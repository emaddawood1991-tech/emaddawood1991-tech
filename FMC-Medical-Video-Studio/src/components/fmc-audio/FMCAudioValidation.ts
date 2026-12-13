/**
 * FMC AUDIO VALIDATION — pure functions (no I/O) so they can be unit-tested; scripts/audio-validate.ts feeds them real measurements.
 * What they CAN find: duplicated/overlapping cues, forbidden kinds and triggers, automatic seam-aligned effects, too many/too loud/too close cues,
 * missing reasons, loudness spikes, clipping, abrupt edges, silence inside narration, timing offsets, audio streams inside stock footage,
 * SFX sources in the Calm preset. What they CANNOT judge: listening comfort, pronunciation, whether a cue is tasteful.
 */
import {FORBIDDEN_FX_PATTERNS, FORBIDDEN_TRIGGERS, FMC_AUDIO_PRESETS, SOFT_FX_KINDS, SOFT_FX_RULES, type FMCAudioPresetId} from './FMCAudioPresets';

export type SoftFxCue = {id: string; asset: string; kind: string; atSec: number; durationSec: number; relDb: number; reason: string; trigger: string; humanReviewed?: boolean};
export type Issue = {level: 'ERROR' | 'WARN'; code: string; msg: string};

/** File names use - _ . as separators; word-boundary patterns need spaces. */
const norm = (s: string) => s.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[-_.\/]+/g, ' ');

export type SpacingOverride = {minGapSec: number; reason: string};
export const validateSoftFxCues = (cues: SoftFxCue[], ctx: {totalSec: number; seamsSec: number[]; preset: FMCAudioPresetId; spacingOverride?: SpacingOverride | null}): Issue[] => {
  const out: Issue[] = [];
  const E = (code: string, msg: string) => out.push({level: 'ERROR', code, msg});
  const W = (code: string, msg: string) => out.push({level: 'WARN', code, msg});
  if (ctx.preset === 'calm') { if (cues.length) E('calm-has-sfx', `FMC CALM must contain no sound effects but ${cues.length} cue(s) were supplied`); return out; }
  const R = SOFT_FX_RULES;
  // Default spacing = 10 s. An episode may shorten it only through an explicit, reasoned override (never below the floor); the override is reported, never silent.
  let gap: number = R.minGapSec;
  if (ctx.spacingOverride) {
    const o = ctx.spacingOverride;
    if (!o.reason || o.reason.trim().length < R.minOverrideReasonChars) E('spacing-override', `spacing override needs a specific reason (≥ ${R.minOverrideReasonChars} characters)`);
    else if (!(o.minGapSec >= R.overrideFloorSec)) E('spacing-override', `spacing override ${o.minGapSec}s is below the ${R.overrideFloorSec}s floor`);
    else { gap = Math.min(R.minGapSec, o.minGapSec); W('spacing-override', `cue spacing shortened from ${R.minGapSec}s to ${gap}s by episode override: ${o.reason.trim()}`); }
  }
  const per60 = ctx.totalSec > 0 ? (cues.length / ctx.totalSec) * 60 : cues.length;
  if (per60 > R.maxCuesPer60s + 1e-9) E('too-many', `${cues.length} cues in ${ctx.totalSec.toFixed(1)} s (${per60.toFixed(1)}/min) — limit is ${R.maxCuesPer60s} per 60 s`);
  const ids = new Set<string>();
  for (const c of cues) {
    if (ids.has(c.id)) E('duplicate-id', `cue id "${c.id}" appears more than once`); ids.add(c.id);
    if (!(SOFT_FX_KINDS as readonly string[]).includes(c.kind)) E('kind', `cue ${c.id}: kind "${c.kind}" is not permitted (allowed: ${SOFT_FX_KINDS.join(', ')})`);
    if (FORBIDDEN_FX_PATTERNS.some((r) => r.test(norm(c.asset)) || r.test(norm(c.id)))) E('forbidden-sound', `cue ${c.id}: asset "${c.asset}" looks like a forbidden sound family (whoosh/impact/metallic/beep/piano/cartoon/sci-fi…)`);
    if ((FORBIDDEN_TRIGGERS as readonly string[]).includes(c.trigger)) E('automatic-trigger', `cue ${c.id}: trigger "${c.trigger}" — effects may not be triggered by transitions, camera moves, text or anatomy changes`);
    if (c.trigger !== 'editorial') E('trigger', `cue ${c.id}: trigger must be "editorial" (a deliberate creative decision), got "${c.trigger}"`);
    if (!c.reason || c.reason.trim().length < R.minReasonChars) E('reason', `cue ${c.id}: a specific creative reason (≥ ${R.minReasonChars} characters) is required`);
    if (c.durationSec > R.maxDurationSec) E('long', `cue ${c.id}: ${c.durationSec}s exceeds ${R.maxDurationSec}s`);
    if (c.relDb > R.relativeToNarrationDb.max || c.relDb < R.relativeToNarrationDb.min) E('level', `cue ${c.id}: ${c.relDb} dB re narration is outside ${R.relativeToNarrationDb.min}…${R.relativeToNarrationDb.max} dB (start at ${R.relativeToNarrationDb.default} and adjust by listening)`);
    if (c.atSec < 0.5 || c.atSec + c.durationSec > ctx.totalSec - 1.0) E('timing', `cue ${c.id}: ${c.atSec}s +${c.durationSec}s leaves the safe window (0.5 s … end−1 s)`);
    if (!c.humanReviewed) W('unreviewed', `cue ${c.id}: asset not yet reviewed by listening`);
  }
  const s = [...cues].sort((a, b) => a.atSec - b.atSec);
  for (let i = 1; i < s.length; i++) {
    if (s[i].asset === s[i - 1].asset && s[i].atSec - s[i - 1].atSec < gap * 1.5) E('duplicate', `cues ${s[i - 1].id} and ${s[i].id} repeat the same asset ${(s[i].atSec - s[i - 1].atSec).toFixed(1)} s apart`);
    if (s[i].atSec - (s[i - 1].atSec + s[i - 1].durationSec) < gap) E('too-close', `cues ${s[i - 1].id} and ${s[i].id} are closer than ${gap} s`);
  }
  const aligned = cues.filter((c) => ctx.seamsSec.some((t) => Math.abs(t - c.atSec) <= R.seamWindowSec));
  if (cues.length >= 2 && aligned.length / cues.length > R.maxSeamAlignedFraction) E('seam-aligned', `${aligned.length}/${cues.length} cues sit on scene seams (±${R.seamWindowSec} s) — this behaves like an automatic transition sound`);
  return out;
};

export type SourceItem = {kind: 'narration' | 'music' | 'sfx' | 'footage-audio'; name: string; present: boolean; note?: string};
/** Which sources a given mix contains, as an audit list. For Calm, any SFX/footage-audio source is an ERROR. */
export const auditSources = (preset: FMCAudioPresetId, sources: SourceItem[]): Issue[] => {
  const out: Issue[] = [];
  const P = FMC_AUDIO_PRESETS[preset];
  for (const s of sources.filter((x) => x.present)) {
    if (s.kind === 'footage-audio') out.push({level: 'ERROR', code: 'footage-audio', msg: `embedded footage audio is present in the mix: ${s.name}`});
    if (s.kind === 'sfx' && !P.softFx) out.push({level: 'ERROR', code: 'sfx-in-calm', msg: `FMC CALM must not contain SFX but "${s.name}" is present${s.note ? ` (${s.note})` : ''}`});
  }
  if (!sources.some((s) => s.kind === 'narration' && s.present)) out.push({level: 'ERROR', code: 'no-narration', msg: 'no narration source in the mix'});
  if (!sources.some((s) => s.kind === 'music' && s.present)) out.push({level: 'ERROR', code: 'no-music', msg: 'no music bed in the mix'});
  return out;
};

/** Sudden loudness jumps in a short-term loudness series (LUFS per `stepSec`). A jump of ≥ `maxJumpDb` inside one step is flagged. */
export const findLoudnessSpikes = (series: number[], stepSec: number, maxJumpDb = 9) =>
  series.flatMap((v, i) => (i > 0 && isFinite(v) && isFinite(series[i - 1]) && v - series[i - 1] >= maxJumpDb ? [{atSec: +(i * stepSec).toFixed(2), jumpDb: +(v - series[i - 1]).toFixed(1)}] : []));

export const findClipping = (peakDb: number, truePeakCeilingDb: number, clippedSamples: number): Issue[] => [
  ...(clippedSamples > 0 ? [{level: 'ERROR' as const, code: 'clipping', msg: `${clippedSamples} clipped sample(s)`}] : []),
  ...(peakDb > truePeakCeilingDb + 0.2 ? [{level: 'ERROR' as const, code: 'true-peak', msg: `true peak ${peakDb} dBTP exceeds ${truePeakCeilingDb} dBTP`}] : []),
];

/** Abrupt audio cuts: an RMS step of ≥ `jumpDb` between two adjacent 10 ms windows that is not inside narration speech onset (caller supplies windows to ignore). */
export const findAbruptCuts = (envDb10ms: number[], ignore: Array<[number, number]> = [], jumpDb = 24) => {
  const hits: number[] = [];
  for (let i = 1; i < envDb10ms.length; i++) {
    const t = i / 100;
    if (ignore.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05)) continue;
    if (Math.abs(envDb10ms[i] - envDb10ms[i - 1]) >= jumpDb && Math.max(envDb10ms[i], envDb10ms[i - 1]) > -60) hits.push(+t.toFixed(2));
  }
  return hits;
};

/** Silence inside a narration scene window: silencedetect intervals [start,end] that fall inside [sceneA, sceneB] and last ≥ maxGapSec. */
export const findNarrationGaps = (silences: Array<[number, number]>, speechWindows: Array<[number, number]>, maxGapSec = 1.2) =>
  silences.filter(([a, b]) => b - a >= maxGapSec && speechWindows.some(([s, e]) => a >= s - 0.05 && b <= e + 0.05));

/** Narration placed on the wrong frame: compares planned start (frames) with the measured first-sound time (s). */
export const checkNarrationTiming = (planned: Array<{id: string; startFrame: number}>, measured: Array<{id: string; firstSoundSec: number}>, fps = 30, tolSec = 0.15): Issue[] =>
  planned.flatMap((p): Issue[] => {
    const m = measured.find((x) => x.id === p.id);
    if (!m) return [{level: 'WARN', code: 'timing-missing', msg: `no measurement for ${p.id}`}];
    const d = m.firstSoundSec - p.startFrame / fps;
    return d < -tolSec || d > 0.6 + tolSec ? [{level: 'ERROR', code: 'timing', msg: `${p.id}: narration first sound ${m.firstSoundSec.toFixed(2)} s vs planned ${(p.startFrame / fps).toFixed(2)} s (Δ ${d.toFixed(2)} s)`}] : [];
  });

/** Footage files that carry an audio stream (a mix must never include them). */
export const footageWithAudio = (probe: Array<{file: string; hasAudio: boolean}>) => probe.filter((x) => x.hasAudio).map((x) => x.file);
