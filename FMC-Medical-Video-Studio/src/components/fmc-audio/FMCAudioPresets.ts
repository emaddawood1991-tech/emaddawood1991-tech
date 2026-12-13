/**
 * FMC AUDIO PRESETS — the only place that decides which sound sources an FMC video may contain.
 *
 *   PRESET A  "calm"             DEFAULT. Arabic narration + ONE extremely soft ambient bed. No SFX of any kind.
 *   PRESET B  "premium-soft-fx"  OPTIONAL. Same, plus a few purposeful, very quiet textures. Needs an explicit, recorded approval from the user.
 *
 * Enforcement (code, not documentation):
 *   - resolveAudioPreset() returns "calm" for anything that is not a valid, attributable approval of preset B.
 *   - validateSoftFxCues() refuses cues that are automatic (tied to transitions/camera/text), too many, too loud, too close together,
 *     of a forbidden kind, or lacking a creative reason.
 *   - scripts/mix-audio.ts calls both before it will synthesise an effect stem; <FMCAudioMixer/> calls them before rendering any cue.
 * Legacy effect kinds (transition, character, interface, cameraMovement, anatomyAnimation, automaticWhoosh) stay forbidden in BOTH presets
 * (src/lib/audioPolicy.tsx → assertSfxAllowed always throws for them).
 */

export type FMCAudioPresetId = 'calm' | 'premium-soft-fx';
export const DEFAULT_AUDIO_PRESET: FMCAudioPresetId = 'calm';

/** The only effect kinds preset B may use. */
export const SOFT_FX_KINDS = ['airyTexture', 'softTonal', 'atmosphericEmphasis'] as const;
export type SoftFxKind = (typeof SOFT_FX_KINDS)[number];

/** Sound families that are never allowed, in any preset (also used to screen asset file names). */
export const FORBIDDEN_FX_PATTERNS: readonly RegExp[] = Object.freeze([
  /\b(whoosh|swoosh|swish|whoosh(es)?)\b/i, /\b(metal|metallic|clang|clink)\b/i, /\b(beep|bleep|blip|ui|click|tick|notification)\b/i, /\b(impact|hit|slam|thud|boom)\b/i,
  /\bbass[ _-]?drop\b/i, /\bpiano\b/i, /\b(cartoon|boing|pop|whistle)\b/i, /\b(sci[ _-]?fi|laser|zap|glitch|robot)\b/i, /\b(ding|chime|bell)\b/i,
]);

/** Cue triggers that would make an effect "automatic". Cues must be editorial (a human creative decision with a reason). */
export const FORBIDDEN_TRIGGERS = ['transition', 'camera', 'cameraMove', 'textAppear', 'titleAppear', 'anatomyChange', 'sceneChange', 'auto', 'automatic'] as const;

export const SOFT_FX_RULES = Object.freeze({
  /** Initial mixing reference relative to the levelled narration; the real value must come from a listening review. */
  relativeToNarrationDb: Object.freeze({default: -28, min: -32, max: -24}),
  maxCuesPer60s: 4,
  minGapSec: 10,
  /** An episode may shorten the spacing ONLY with an explicit, reasoned override written in its cue sheet (e.g. the user fixed the accent positions in the brief). Never below this floor. */
  overrideFloorSec: 3,
  minOverrideReasonChars: 30,
  maxDurationSec: 3.5,
  /** A cue closer than this to a scene seam counts as "seam aligned". */
  seamWindowSec: 0.3,
  /** At most this fraction of cues may be seam aligned (effects must not become automatic transition sounds). */
  maxSeamAlignedFraction: 0.34,
  minReasonChars: 12,
});

type Common = {
  id: FMCAudioPresetId;
  label: string;
  narration: true;
  backgroundMusic: true;
  musicStyle: 'ultra-soft-medical-ambient';
  musicLufs: number;
  piano: false; percussion: false; vocals: false;
  footageAudio: false;
  /** Legacy effect families: false in every preset. */
  transitionSFX: false; cameraSFX: false; characterSFX: false; interfaceSFX: false; anatomySFX: false; autoSoundEffects: false;
};
export type FMCAudioPreset = Common & {softFx: false} | (Common & {softFx: true; softFxKinds: readonly SoftFxKind[]; requiresApproval: true});

const COMMON = {narration: true, backgroundMusic: true, musicStyle: 'ultra-soft-medical-ambient', musicLufs: -34, piano: false, percussion: false, vocals: false, footageAudio: false,
  transitionSFX: false, cameraSFX: false, characterSFX: false, interfaceSFX: false, anatomySFX: false, autoSoundEffects: false} as const;

export const FMC_AUDIO_PRESETS: Readonly<Record<FMCAudioPresetId, Readonly<FMCAudioPreset>>> = Object.freeze({
  calm: Object.freeze({...COMMON, id: 'calm', label: 'FMC CALM', softFx: false} as FMCAudioPreset),
  'premium-soft-fx': Object.freeze({...COMMON, id: 'premium-soft-fx', label: 'FMC PREMIUM SOFT FX', softFx: true, softFxKinds: SOFT_FX_KINDS, requiresApproval: true} as FMCAudioPreset),
});

export type PresetApproval = {presetId?: string; approvalId?: string | null; approvedBy?: string | null; approvedOn?: string | null};
export type PresetResolution = {id: FMCAudioPresetId; preset: Readonly<FMCAudioPreset>; downgraded: boolean; reason: string};

/** A usable approval is attributable (who), identifiable (id) and dated. Test fixtures (id starting with "TEST") never count unless allowFixture. */
export const isValidSoftFxApproval = (a: PresetApproval | null | undefined, opts: {allowFixture?: boolean; now?: Date} = {}) => {
  if (!a) return {ok: false, why: 'no approval record'};
  if (a.presetId && a.presetId !== 'premium-soft-fx') return {ok: false, why: `approval is for "${a.presetId}", not premium-soft-fx`};
  if (!a.approvalId || a.approvalId.trim().length < 8) return {ok: false, why: 'approvalId missing or shorter than 8 characters'};
  if (!a.approvedBy || a.approvedBy.trim().length < 2) return {ok: false, why: 'approvedBy missing — approvals must be attributable to a person'};
  const d = a.approvedOn ? new Date(a.approvedOn) : null;
  if (!d || isNaN(d.getTime())) return {ok: false, why: 'approvedOn missing or not a valid date'};
  if (d.getTime() > (opts.now ?? new Date()).getTime() + 60_000) return {ok: false, why: 'approvedOn is in the future'};
  if (/^TEST/i.test(a.approvalId) && !opts.allowFixture) return {ok: false, why: 'test-fixture approval ids are not user approvals'};
  return {ok: true, why: 'valid approval'};
};

/** Calm unless the caller asks for premium-soft-fx AND supplies a valid approval. Never throws: an invalid request falls back to calm with a reason. */
export const resolveAudioPreset = (requested?: string | null, approval?: PresetApproval | null, opts: {allowFixture?: boolean; now?: Date} = {}): PresetResolution => {
  if (!requested || requested === 'calm') return {id: 'calm', preset: FMC_AUDIO_PRESETS.calm, downgraded: false, reason: 'default FMC CALM'};
  if (requested !== 'premium-soft-fx') return {id: 'calm', preset: FMC_AUDIO_PRESETS.calm, downgraded: true, reason: `unknown preset "${requested}" → FMC CALM`};
  const v = isValidSoftFxApproval(approval, opts);
  return v.ok
    ? {id: 'premium-soft-fx', preset: FMC_AUDIO_PRESETS['premium-soft-fx'], downgraded: false, reason: `approved by ${approval!.approvedBy} (${approval!.approvalId})`}
    : {id: 'calm', preset: FMC_AUDIO_PRESETS.calm, downgraded: true, reason: `premium-soft-fx requested without a valid approval (${v.why}) → FMC CALM`};
};

/** Same as resolveAudioPreset but throws — used by the mix stage, where a silent downgrade would hide a mistake from the producer. */
export const requireAudioPreset = (requested?: string | null, approval?: PresetApproval | null, opts: {allowFixture?: boolean; now?: Date} = {}): PresetResolution => {
  const r = resolveAudioPreset(requested, approval, opts);
  if (r.downgraded) throw new Error(`FMC audio preset: ${r.reason}. FMC CALM is the default; PREMIUM SOFT FX needs the user's explicit recorded approval.`);
  return r;
};

/** Initial gain of one effect (dB) so it sits `relDb` below the levelled narration; clamped to the allowed range. The final value needs a listening review. */
export const softFxGainDb = (narrationLufs: number, assetLufs: number, relDb: number = SOFT_FX_RULES.relativeToNarrationDb.default) => {
  const r = Math.min(SOFT_FX_RULES.relativeToNarrationDb.max, Math.max(SOFT_FX_RULES.relativeToNarrationDb.min, relDb));
  return narrationLufs + r - assetLufs;
};
