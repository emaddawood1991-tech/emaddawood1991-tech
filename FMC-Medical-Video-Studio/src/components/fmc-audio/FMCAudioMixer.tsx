/**
 * FMC AUDIO MIXER — plan + Remotion component.
 *
 *  buildMixPlan()   pure: turns (preset, narration scenes, cues) into the exact gains / filter chains the post-mix stage (scripts/mix-audio.ts) runs,
 *                   plus an audit list of the sources the mix will contain. Calm → no SFX source can exist in the plan.
 *  <FMCAudioMixer/> renders ONLY the narration inside Remotion (through <NarrationAudio/>); music and optional effects are mixed in post so that
 *                   ducking, loudness and true-peak are measured on the real signal. It refuses a premium preset without a valid approval.
 *
 * Starting references (to be replaced by listening, never trusted blindly): narration −18 LUFS, music bed −34 LUFS (≈16 dB under), effects ≈ −28 dB re narration,
 * final −16 LUFS, true-peak ceiling −1.5 dBTP, music ducked by a speech-driven sidechain.
 */
import React from 'react';
import {FMC_AUDIO_TARGETS, NarrationAudio} from '../../lib/audioPolicy';
import {requireAudioPreset, softFxGainDb, type FMCAudioPresetId, type PresetApproval} from './FMCAudioPresets';
import {auditSources, validateSoftFxCues, type Issue, type SoftFxCue, type SourceItem, type SpacingOverride} from './FMCAudioValidation';

export type NarrationScene = {id: string; file: string; startSec: number; durationSec: number; lufs: number};

/** Narration bus per-scene chain: resample, high-pass, gentle presence/boxiness EQ, static gain to the common loudness, exact placement. */
export const narrationChain = (index: number, gainDb: number, delayMs: number) =>
  `[${index}:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=75,equalizer=f=260:t=q:w=1.0:g=-1,equalizer=f=3200:t=q:w=1.2:g=1,volume=${gainDb.toFixed(2)}dB,adelay=${delayMs}|${delayMs}`;
/** Gentle leveller (controlled dynamic range): 2:1 with a slow release; no limiter here. */
export const NARRATION_LEVELLER = 'acompressor=threshold=-22dB:ratio=2:attack=25:release=300:makeup=1.5dB';
/** Music bed chain: band-limit and carve the speech band slightly so narration stays intelligible, then static gain and fades. */
export const musicChain = (gainDb: number, totalSec: number, fadeInSec = FMC_AUDIO_TARGETS.musicFadeInSec, fadeOutSec = FMC_AUDIO_TARGETS.musicFadeOutSec) =>
  `highpass=f=55,lowpass=f=9500,equalizer=f=2600:t=q:w=1.2:g=-3,volume=${gainDb.toFixed(2)}dB,afade=t=in:st=0:d=${fadeInSec},afade=t=out:st=${(totalSec - fadeOutSec).toFixed(2)}:d=${fadeOutSec}`;
/** Speech-aware ducking: the narration bus is the sidechain key; the bed (music + optional FX) is compressed when speech is present. */
export const DUCK_FILTER = 'sidechaincompress=threshold=0.03:ratio=3.2:attack=60:release=1100';

export type MixPlanInput = {
  preset?: FMCAudioPresetId | string | null;
  approval?: PresetApproval | null;
  allowFixtureApproval?: boolean;
  totalSec: number;
  scenes: NarrationScene[];
  seamsSec: number[];
  musicLufs?: number;
  musicSourceLufs: number;
  cues?: SoftFxCue[];
  assetLufs?: Record<string, number>;
  footageAudioFiles?: string[];
  /** Optional, reasoned per-episode shortening of the cue spacing (see SOFT_FX_RULES.overrideFloorSec). */
  spacingOverride?: SpacingOverride | null;
};
export type MixPlan = {
  preset: FMCAudioPresetId; presetReason: string; totalSec: number;
  narration: Array<{id: string; gainDb: number; delayMs: number}>;
  music: {gainDb: number; chain: string};
  duck: string;
  sfx: Array<{id: string; asset: string; kind: string; atSec: number; gainDb: number; delayMs: number}>;
  final: {lufs: number; truePeakCeilingDb: number};
  sources: SourceItem[];
  issues: Issue[];
  spacingOverride: SpacingOverride | null;
};

export const buildMixPlan = (i: MixPlanInput): MixPlan => {
  const res = requireAudioPreset(i.preset, i.approval, {allowFixture: i.allowFixtureApproval});
  const cues = i.cues ?? [];
  const issues = validateSoftFxCues(cues, {totalSec: i.totalSec, seamsSec: i.seamsSec, preset: res.id, spacingOverride: i.spacingOverride});
  const narration = i.scenes.map((s) => ({id: s.id, gainDb: FMC_AUDIO_TARGETS.narrationLufs - s.lufs, delayMs: Math.round(s.startSec * 1000)}));
  const musicGain = (i.musicLufs ?? FMC_AUDIO_TARGETS.musicLufs) - i.musicSourceLufs;
  const sfx = res.id === 'calm' ? [] : cues.map((c) => ({id: c.id, asset: c.asset, kind: c.kind, atSec: c.atSec, delayMs: Math.round(c.atSec * 1000), gainDb: softFxGainDb(FMC_AUDIO_TARGETS.narrationLufs, i.assetLufs?.[c.asset] ?? -30, c.relDb)}));
  const sources: SourceItem[] = [
    {kind: 'narration', name: `${i.scenes.length} narration scene(s)`, present: i.scenes.length > 0},
    {kind: 'music', name: 'ambient bed', present: true},
    ...sfx.map((s) => ({kind: 'sfx' as const, name: s.asset, present: true, note: `${s.kind} @ ${s.atSec}s`})),
    ...(i.footageAudioFiles ?? []).map((f) => ({kind: 'footage-audio' as const, name: f, present: true})),
  ];
  issues.push(...auditSources(res.id, sources));
  return {preset: res.id, presetReason: res.reason, totalSec: i.totalSec, narration, music: {gainDb: musicGain, chain: musicChain(musicGain, i.totalSec)}, duck: DUCK_FILTER, sfx,
    final: {lufs: FMC_AUDIO_TARGETS.finalLufs, truePeakCeilingDb: FMC_AUDIO_TARGETS.truePeakCeilingDb}, sources, issues, spacingOverride: i.spacingOverride ?? null};
};

export const planErrors = (p: MixPlan) => p.issues.filter((x) => x.level === 'ERROR');

/** Narration-only renderer. Throws (render fails) if a non-Calm preset is requested without a valid approval — a silent downgrade would hide the mistake. */
export const FMCAudioMixer: React.FC<{narration: Array<{file: string; from: number; frames: number}>; preset?: FMCAudioPresetId | string | null; approval?: PresetApproval | null}> = ({narration, preset, approval}) => {
  requireAudioPreset(preset, approval);
  return <>{narration.map((n, k) => <NarrationAudio key={k} file={n.file} from={n.from} frames={n.frames} />)}</>;
};
