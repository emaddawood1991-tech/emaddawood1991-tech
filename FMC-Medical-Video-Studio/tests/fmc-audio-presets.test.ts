import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AUDIO_PRESET, FMC_AUDIO_PRESETS, resolveAudioPreset, requireAudioPreset, isValidSoftFxApproval, SOFT_FX_RULES, softFxGainDb,
  validateSoftFxCues, auditSources, findLoudnessSpikes, findClipping, findAbruptCuts, findNarrationGaps, checkNarrationTiming, footageWithAudio,
  buildMixPlan, planErrors, type SoftFxCue,
} from '../src/components/fmc-audio';
import {FMC_AUDIO, FMC_AUDIO_POLICY, FMC_DEFAULT_AUDIO_PRESET, assertSfxAllowed} from '../src/lib/audioPolicy';

const APPROVAL = {presetId: 'premium-soft-fx', approvalId: 'APPROVAL-2026-0001', approvedBy: 'Emad', approvedOn: '2026-12-01'};
const cue = (o: Partial<SoftFxCue> = {}): SoftFxCue => ({id: 'c1', asset: 'fmc-soft-air-texture.wav', kind: 'airyTexture', atSec: 12.3, durationSec: 3, relDb: -28, reason: 'quiet air under the first anatomy reveal', trigger: 'editorial', ...o});
const scenes = [{id: 's1', file: 'a.wav', startSec: 0, durationSec: 30, lufs: -20}];

test('FMC CALM is the default everywhere and is frozen', () => {
  assert.equal(DEFAULT_AUDIO_PRESET, 'calm'); assert.equal(FMC_DEFAULT_AUDIO_PRESET, 'calm');
  assert.equal(resolveAudioPreset().id, 'calm'); assert.equal(resolveAudioPreset('calm').downgraded, false);
  assert.ok(Object.isFrozen(FMC_AUDIO_PRESETS)); assert.equal(FMC_AUDIO_PRESETS.calm.softFx, false);
  assert.throws(() => { (FMC_AUDIO_PRESETS as any).calm = {}; });
});

test('premium soft FX silently downgrades without approval (resolve) and throws (require)', () => {
  for (const a of [undefined, null, {}, {approvalId: 'short', approvedBy: 'x', approvedOn: '2026-12-01'}, {approvalId: 'APPROVAL-1234', approvedBy: '', approvedOn: '2026-12-01'}, {approvalId: 'APPROVAL-1234', approvedBy: 'E', approvedOn: 'not-a-date'}]) {
    const r = resolveAudioPreset('premium-soft-fx', a as any); assert.equal(r.id, 'calm'); assert.equal(r.downgraded, true);
    assert.throws(() => requireAudioPreset('premium-soft-fx', a as any));
  }
  assert.equal(resolveAudioPreset('unknown-thing').id, 'calm');
  assert.equal(isValidSoftFxApproval(APPROVAL).ok, true);
  assert.equal(resolveAudioPreset('premium-soft-fx', APPROVAL).id, 'premium-soft-fx');
});

test('TEST fixture approvals are rejected unless explicitly allowed', () => {
  const t = {approvalId: 'TEST-FIXTURE-0001', approvedBy: 'fixture', approvedOn: '2026-12-01'};
  assert.equal(isValidSoftFxApproval(t).ok, false);
  assert.equal(isValidSoftFxApproval(t, {allowFixture: true}).ok, true);
});

test('legacy automatic effects stay impossible in every preset', () => {
  assert.equal(FMC_AUDIO.transitionSFX, false); assert.equal(FMC_AUDIO.cameraSFX, false); assert.equal(FMC_AUDIO.autoSoundEffects, false);
  const pol = FMC_AUDIO_POLICY as any;
  for (const k of ['transitionSfxEnabled', 'cameraMovementSfxEnabled', 'automaticWhooshesEnabled']) assert.equal(pol[k], false, k);
  for (const k of ['transition', 'character', 'interface', 'cameraMovement', 'anatomyAnimation', 'automaticWhoosh'] as const) assert.throws(() => assertSfxAllowed(k, 'APPROVAL-2026-0001'), undefined, k);
});

test('calm: any cue is an error and the plan contains no sfx source', () => {
  assert.ok(validateSoftFxCues([cue()], {totalSec: 60, seamsSec: [], preset: 'calm'}).some((i) => i.code === 'calm-has-sfx'));
  const p = buildMixPlan({preset: 'calm', totalSec: 30, scenes, seamsSec: [], musicSourceLufs: -22});
  assert.equal(p.sfx.length, 0); assert.equal(p.sources.filter((s) => s.kind === 'sfx').length, 0); assert.equal(planErrors(p).length, 0);
  assert.throws(() => buildMixPlan({preset: 'premium-soft-fx', totalSec: 30, scenes, seamsSec: [], musicSourceLufs: -22}));
});

test('premium cue rules: count, spacing, length, gain range, trigger, forbidden sounds, reason, seams', () => {
  const ctx = {totalSec: 60, seamsSec: [30], preset: 'premium-soft-fx' as const};
  const codes = (cs: SoftFxCue[]) => validateSoftFxCues(cs, ctx).filter((i) => i.level === 'ERROR').map((i) => i.code);
  assert.deepEqual(codes([cue()]), []);
  assert.ok(codes([1, 2, 3, 4, 5].map((n) => cue({id: `c${n}`, atSec: n * 11}))).includes('too-many'));
  assert.ok(codes([cue({id: 'a', atSec: 10}), cue({id: 'b', atSec: 14})]).length > 0, 'cues < 10 s apart');
  assert.ok(codes([cue({kind: 'whoosh'})]).includes('kind'));
  assert.ok(codes([cue({asset: 'sharp-whoosh-01.wav'})]).includes('forbidden-sound'));
  assert.ok(codes([cue({trigger: 'transition'})]).includes('automatic-trigger'));
  assert.ok(codes([cue({reason: 'x'})]).includes('reason'));
  assert.ok(validateSoftFxCues([cue({relDb: -10})], ctx).some((i) => i.level === 'ERROR'), 'gain above range');
  assert.ok(validateSoftFxCues([cue({durationSec: 6})], ctx).some((i) => i.level === 'ERROR'), 'too long');
  assert.ok(softFxGainDb(-18, -12) < 0 && SOFT_FX_RULES.relativeToNarrationDb.default === -28);
});

test('approved premium plan carries the cue gains; unapproved one cannot be built', () => {
  const p = buildMixPlan({preset: 'premium-soft-fx', approval: APPROVAL, totalSec: 60, scenes, seamsSec: [], musicSourceLufs: -22, cues: [cue()], assetLufs: {'fmc-soft-air-texture.wav': -26}});
  assert.equal(p.preset, 'premium-soft-fx'); assert.equal(p.sfx.length, 1); assert.equal(planErrors(p).length, 0);
  assert.ok(p.sfx[0].gainDb < -10);
});

test('source audit flags footage audio and sfx in calm', () => {
  const bad = auditSources('calm', [{kind: 'narration', name: 'n', present: true}, {kind: 'sfx', name: 's.wav', present: true}, {kind: 'footage-audio', name: 'clip.mp4', present: true}]);
  assert.ok(bad.some((i) => i.level === 'ERROR'));
  assert.deepEqual(footageWithAudio([{file: 'a.mp4', hasAudio: true}, {file: 'b.mp4', hasAudio: false}]), ['a.mp4']);
});

test('measurement validators: spikes, clipping, abrupt cuts, narration gaps, narration timing', () => {
  assert.equal(findLoudnessSpikes([-20, -20, -19, -8, -20], 3).length > 0, true);
  assert.equal(findLoudnessSpikes([-20, -21, -19, -20], 3).length, 0);
  assert.ok(findClipping(-0.1, -1.5, 0).some((i) => i.level === 'ERROR'));
  assert.equal(findClipping(-6, -1.5, 0).filter((i) => i.level === 'ERROR').length, 0);
  const env = Array(100).fill(-40); env[50] = -5;
  assert.ok(findAbruptCuts(env).length > 0);
  assert.ok(findNarrationGaps([[10, 12.5]], [[0, 30]]).length > 0);
  assert.equal(findNarrationGaps([[10, 10.4]], [[0, 30]]).length, 0);
  assert.equal(checkNarrationTiming([{id: 'a', startFrame: 30}], [{id: 'a', firstSoundSec: 1.02}]).length, 0);
  assert.ok(checkNarrationTiming([{id: 'a', startFrame: 30}], [{id: 'a', firstSoundSec: 1.8}]).length > 0);
});

test('spacing override: explicit + reasoned + floored; default 10 s rule unchanged for every other video', () => {
  const mk = (atSec: number, id: string): SoftFxCue => ({id, asset: `a${id}.wav`, kind: 'softTonal', atSec, durationSec: 3, relDb: -28, reason: 'a specific editorial reason here', trigger: 'editorial', humanReviewed: false});
  const cs = [mk(0.5, 'a'), mk(7.0, 'b')];
  const base = {totalSec: 70, seamsSec: [] as number[], preset: 'premium-soft-fx' as const};
  const errs = (o?: {minGapSec: number; reason: string}) => validateSoftFxCues(cs, {...base, spacingOverride: o}).filter((i) => i.level === 'ERROR').map((i) => i.code);
  assert.ok(errs().includes('too-close'), 'default 10 s rule still refuses 3.5 s of clear space');
  assert.deepEqual(errs({minGapSec: 3, reason: 'the brief fixes the opening and anatomy accents at these story points'}), []);
  assert.ok(errs({minGapSec: 3, reason: 'short'}).includes('spacing-override'), 'reason required');
  assert.ok(errs({minGapSec: 1, reason: 'the brief fixes the opening and anatomy accents at these story points'}).includes('spacing-override'), 'floor enforced');
  assert.ok(validateSoftFxCues(cs, {...base, spacingOverride: {minGapSec: 3, reason: 'the brief fixes the opening and anatomy accents at these story points'}}).some((i) => i.code === 'spacing-override' && i.level === 'WARN'), 'override is always reported');
});
