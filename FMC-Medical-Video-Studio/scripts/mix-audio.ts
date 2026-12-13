/**
 * Audio post-mix. The video stream is copied bit-for-bit (no re-encode), so visuals cannot change.
 *   npm run audio:mix -- --video <mp4> --out <mp4> [--slug lower-back-pain] [--preset calm|premium-soft-fx] [--sfx-cues cues.json] [--audio-only]
 *
 * Presets (src/components/fmc-audio/FMCAudioPresets.ts):
 *   calm (DEFAULT)      narration + one ultra-soft bed. No effect source can exist in this mix.
 *   premium-soft-fx     + a few purposeful soft textures. Needs a recorded approval (npm run approve -- audio-preset <slug> --by "Name")
 *                       AND a cue file whose every cue passes validateSoftFxCues(). Anything else aborts the mix.
 * Chain: per-scene voice levelling + gentle EQ → gentle compression → soft pad bed (band-limited, 2 s in / 3 s out) → speech-aware sidechain ducking
 *        → (optional approved soft FX, ~−28 dB re narration as a START reference) → static final gain to −16 LUFS, −1.5 dBTP ceiling.
 * --audio-only: stop after the audio stems/mix (no video muxed, no QC call) — used to test the engine without producing a video.
 * Writes mix-report.json/.md (sources included, gains, loudness, issues) next to the stems.
 */
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {arg, flag, ffprobeDuration, loadContent, p} from '../lib/common';
import {loudness} from '../lib/audio-metrics';
import {computeTimeline, FPS, totalFrames} from '../src/lib/timeline';
import {ManifestSchema} from '../src/lib/schema';
import {assertSfxAllowed, FMC_AUDIO_POLICY, FMC_AUDIO_TARGETS} from '../src/lib/audioPolicy';
import {buildMixPlan, narrationChain, NARRATION_LEVELLER, planErrors} from '../src/components/fmc-audio/FMCAudioMixer';
import type {PresetApproval} from '../src/components/fmc-audio/FMCAudioPresets';
import {SOFT_FX_RULES} from '../src/components/fmc-audio/FMCAudioPresets';
import type {SoftFxCue} from '../src/components/fmc-audio/FMCAudioValidation';

const slug = arg('slug', 'lower-back-pain')!;
const video = arg('video', p('output', slug, `${slug}-reel-DRAFT-voiced.mp4`))!;
const out = arg('out', p('output', 'FMC_Lower_Back_Pain_Final_Audio.mp4'))!;
const AUDIO_ONLY = flag('audio-only');
const FINAL_LUFS = FMC_AUDIO_TARGETS.finalLufs;
const MUSIC_LUFS = parseFloat(arg('music-lufs', String(FMC_AUDIO_TARGETS.musicLufs))!);
const NO_SFX = flag('no-sfx');
const tmp = p('.tmp', 'mix'); mkdirSync(tmp, {recursive: true});
const ff = (...a: string[]) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a], {stdio: ['ignore', 'inherit', 'inherit']});

// LEGACY effect flags: refused outright (transition/other legacy kinds stay forbidden in every preset). Preset B uses --preset + --sfx-cues.
if ((arg('sfx-file') || arg('sfx-times')) && !NO_SFX) assertSfxAllowed('transition', arg('sfx-approval'));
if (!FMC_AUDIO_POLICY.backgroundMusicEnabled && arg('music')) throw new Error('FMC audio policy: background music is disabled.');

const c = loadContent(slug);
const manifest = ManifestSchema.parse(JSON.parse(readFileSync(p('assets', 'audio', slug, 'manifest.json'), 'utf8')));
const tl = computeTimeline(c, manifest);
const timelineTotal = totalFrames(tl) / FPS;
const partial = flag('partial'); // preview cut: use the first part of the timeline, fade out at the end of the cut
const vdur = AUDIO_ONLY ? timelineTotal : ffprobeDuration(video);
const total = partial ? vdur : timelineTotal;
const FADE_OUT = parseFloat(arg('fade-out', '3')!);
const STEMS = arg('stems');
if (!partial && !AUDIO_ONLY && Math.abs(vdur - total) > 0.1) throw new Error(`Video is ${vdur}s but timeline is ${total}s — wrong video for this manifest.`);

// ── preset + approval (CALM unless premium is requested AND approved) ─────────────────────────────────
const requested = NO_SFX ? 'calm' : arg('preset', 'calm');
const approvalsFile = p('config', 'audio-preset-approvals.json');
const recorded: PresetApproval | null = existsSync(approvalsFile) ? (JSON.parse(readFileSync(approvalsFile, 'utf8'))[slug] ?? null) : null;
const approval: PresetApproval | null = arg('preset-approval') ? {presetId: 'premium-soft-fx', approvalId: arg('preset-approval'), approvedBy: arg('approved-by'), approvedOn: arg('approved-on', new Date().toISOString())} : recorded;
const cuesFile = arg('sfx-cues');
// cue sheet: either an array of cues, or {spacingOverride?: {minGapSec, reason}, cues: [...]} (the override must be explicit and reasoned — see SOFT_FX_RULES)
const cueDoc = cuesFile ? JSON.parse(readFileSync(p(cuesFile), 'utf8')) : [];
const rawCues = (Array.isArray(cueDoc) ? cueDoc : cueDoc.cues ?? []) as Array<Partial<SoftFxCue>>;
const spacingOverride = Array.isArray(cueDoc) ? null : (cueDoc.spacingOverride ?? null);

// ── measure inputs, then build and validate the plan ──────────────────────────────────────────────────
const items = tl.filter((t) => t.audioFile);
const scenes = items.map((t) => ({id: t.id, file: t.audioFile!, startSec: (t.from + t.audioFrom) / FPS, durationSec: t.audioFrames / FPS, lufs: loudness(p('assets', t.audioFile!)).lufs}));
const musicSrc = p(arg('music', 'assets/audio/music/fmc-ambient-pads-v6.wav')!);
if (!existsSync(musicSrc)) throw new Error('Run: python3 scripts/audio/compose_pads_v6.py assets/audio/music/fmc-ambient-pads-v6.wav');
const mRaw = `${tmp}/music_raw.wav`;
ff('-i', musicSrc, '-af', `aresample=48000,atrim=0:${total},asetpts=N/SR/TB`, mRaw);
const sfxDir = p('assets', 'audio', 'sfx-optional');
const cues: SoftFxCue[] = rawCues.map((r, i) => {
  const asset = String(r.asset ?? '');
  const file = join3(sfxDir, asset);
  return {id: r.id ?? `cue${i + 1}`, asset, kind: String(r.kind ?? ''), atSec: Number(r.atSec ?? 0), durationSec: r.durationSec ?? (existsSync(file) ? ffprobeDuration(file) : 0), relDb: r.relDb ?? SOFT_FX_RULES.relativeToNarrationDb.default, reason: String(r.reason ?? ''), trigger: String(r.trigger ?? ''), humanReviewed: r.humanReviewed};
});
const assetLufs: Record<string, number> = {};
for (const cue of cues) { const f = join3(sfxDir, cue.asset); if (!existsSync(f)) throw new Error(`SFX asset not found: assets/audio/sfx-optional/${cue.asset}`); assetLufs[cue.asset] = loudness(f).lufs; }
const seams = tl.slice(1).map((t) => t.from / FPS);
const FIXTURE = AUDIO_ONLY && flag('test-fixture'); // engine test only: lets a TEST… approval id through; never usable with a video mux
const plan = buildMixPlan({preset: requested, approval, allowFixtureApproval: FIXTURE, totalSec: total, scenes, seamsSec: seams, musicLufs: MUSIC_LUFS, musicSourceLufs: loudness(mRaw).lufs, cues, assetLufs, spacingOverride});
const errs = planErrors(plan);
if (errs.length) throw new Error(`FMC audio mix plan refused (${plan.preset}):\n${errs.map((e) => ` - [${e.code}] ${e.msg}`).join('\n')}`);
console.log(`Audio preset: ${plan.preset} — ${plan.presetReason}${plan.sfx.length ? ` · ${plan.sfx.length} soft cue(s)` : ' · no sound effects'}`);

// 1) narration bus
const ins = scenes.flatMap((s) => ['-i', p('assets', s.file)]);
const chains = scenes.map((_, i) => narrationChain(i, plan.narration[i].gainDb, plan.narration[i].delayMs) + `[n${i}]`);
const narrRaw = `${tmp}/narr_raw.wav`;
ff(...ins, '-filter_complex', `${chains.join(';')};${scenes.map((_, i) => `[n${i}]`).join('')}amix=inputs=${scenes.length}:normalize=0:duration=longest,apad=whole_dur=${total},atrim=0:${total}[o]`, '-map', '[o]', '-ar', '48000', narrRaw);
const narr = `${tmp}/narr.wav`;
ff('-i', narrRaw, '-af', NARRATION_LEVELLER, narr);

// 2) music bed (one continuous track)
const music = `${tmp}/music.wav`;
ff('-i', mRaw, '-af', plan.music.chain, music);
const mGain = plan.music.gainDb;

// 3) optional soft FX (preset B only; Calm: plan.sfx is empty by construction)
const sfx = `${tmp}/sfx.wav`;
const cuts = plan.sfx;
if (cuts.length) {
  const sIns = cuts.flatMap((c) => ['-i', join3(sfxDir, c.asset)]);
  const sChains = cuts.map((c, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.15,volume=${c.gainDb.toFixed(2)}dB,adelay=${c.delayMs}|${c.delayMs}[s${i}]`);
  ff(...sIns, '-filter_complex', `${sChains.join(';')};${cuts.map((_, i) => `[s${i}]`).join('')}amix=inputs=${cuts.length}:normalize=0,apad=whole_dur=${total},atrim=0:${total}[o]`, '-map', '[o]', sfx);
  console.log(`SFX cues: ${cuts.map((c) => `${c.asset}@${c.atSec}s ${c.gainDb.toFixed(1)} dB`).join(', ')} — starting reference only; adjust after a listening review.`);
}

// 4) duck bed (+fx) under narration with a speech-driven sidechain. The narration bus stays untouched.
const duckedBed = `${tmp}/bed_ducked.wav`;
ff(...(cuts.length ? ['-i', music, '-i', sfx, '-i', narr] : ['-i', music, '-i', narr]), '-filter_complex',
  (cuts.length ? '[0:a][1:a]amix=inputs=2:normalize=0[bed];[2:a]asplit=2[k][n];' : '[0:a]anull[bed];[1:a]asplit=2[k][n];') + `[bed][k]${plan.duck}:makeup=1[d];[d]alimiter=limit=0.95[o];[n]anullsink`, '-map', '[o]', duckedBed);

// 5) final loudness: ONE static gain on both stems (no pumping), limiter protects the ceiling
const sum0 = `${tmp}/sum0.wav`;
ff('-i', duckedBed, '-i', narr, '-filter_complex', '[0:a][1:a]amix=inputs=2:normalize=0[o]', '-map', '[o]', sum0);
const g = arg('final-gain') ? parseFloat(arg('final-gain')!) : FINAL_LUFS - loudness(sum0).lufs;
const narrOut = `${tmp}/narration_final.wav`, musicOut = `${tmp}/music_final.wav`, sfxOut = `${tmp}/sfx_final.wav`;
ff('-i', narr, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.89:attack=3:release=60:level=disabled`, narrOut);
ff('-i', duckedBed, '-af', `volume=${g.toFixed(2)}dB`, musicOut);
if (cuts.length) ff('-i', sfx, '-af', `volume=${g.toFixed(2)}dB`, sfxOut); else ff('-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo`, '-t', total.toFixed(3), sfxOut); // Calm: silence
const fin = `${tmp}/final.wav`;
ff(...(cuts.length ? ['-i', narrOut, '-i', musicOut, '-i', sfxOut] : ['-i', narrOut, '-i', musicOut]), '-filter_complex', `${cuts.length ? '[0:a][1:a][2:a]amix=inputs=3' : '[0:a][1:a]amix=inputs=2'}:normalize=0,alimiter=limit=0.8:attack=5:release=80:level=disabled[o]`, '-map', '[o]', fin);
if (STEMS) {
  mkdirSync(STEMS, {recursive: true});
  writeFileSync(`${STEMS}/gain.json`, JSON.stringify({finalGainDb: g}));
  for (const [src, name] of [[narrOut, 'narration.wav'], [musicOut, 'music.wav'], [sfxOut, 'sound_effects.wav'], [fin, 'final_mix.wav']]) ff('-i', src, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', `${STEMS}/${name}`);
  ff('-i', fin, '-c:a', 'libmp3lame', '-b:a', '256k', `${STEMS}/final_mix.mp3`);
}

// 5b) mix report: which sources are in the mix, with measured final numbers
{
  const fl = loudness(fin);
  const report = {slug, testFixture: FIXTURE, preset: plan.preset, presetReason: plan.presetReason, audioOnly: AUDIO_ONLY, totalSec: +total.toFixed(2), sources: plan.sources, narrationScenes: plan.narration, music: {gainDb: +mGain.toFixed(2), chain: plan.music.chain},
    sfxCues: plan.sfx, spacingOverride: plan.spacingOverride, finalGainDb: +g.toFixed(2), measured: {integratedLufs: fl.lufs, truePeakDb: fl.truePeakDb}, targets: plan.final, issues: plan.issues,
    note: 'Gains and EQ are starting references. A human listening review is still required before this mix is called approved.'};
  const dir = STEMS ?? tmp;
  mkdirSync(dir, {recursive: true});
  writeFileSync(`${dir}/mix-report.json`, JSON.stringify(report, null, 2));
  writeFileSync(`${dir}/mix-report.md`, `# Mix report — ${slug}\n\n- Preset: **${plan.preset}** (${plan.presetReason})${FIXTURE ? ' — TEST FIXTURE, not a user approval' : ''}\n- Sources: ${plan.sources.map((s) => `${s.kind}:${s.name}`).join('; ')}\n- Measured: ${fl.lufs} LUFS, ${fl.truePeakDb} dBTP (targets ${plan.final.lufs} LUFS, ≤ ${plan.final.truePeakCeilingDb} dBTP)\n- Cue spacing: ${plan.spacingOverride ? `OVERRIDE ${plan.spacingOverride.minGapSec}s — ${plan.spacingOverride.reason}` : 'default (10 s)'}\n- SFX cues: ${plan.sfx.length ? plan.sfx.map((c) => `${c.asset}@${c.atSec}s (${c.gainDb.toFixed(1)} dB)`).join(', ') : 'none (no SFX source in this mix)'}\n- Issues: ${plan.issues.length ? plan.issues.map((i) => `${i.level}:${i.code}`).join(', ') : 'none'}\n- Not approved until a human has listened.\n`);
  console.log(`mix report → ${dir}/mix-report.json`);
}
if (AUDIO_ONLY) { console.log(`audio-only: ${fin}`); process.exit(0); }

// 6) mux: video stream copied untouched
mkdirSync(p('output'), {recursive: true});
ff('-i', video, '-i', fin, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', 'alimiter=limit=0.7:attack=3:release=60:level=disabled', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-t', total.toFixed(3), '-movflags', '+faststart', out);
console.log(`stems → ${tmp}\nwrote ${out}\nmusic gain ${mGain.toFixed(1)} dB, final ${g.toFixed(1)} dB`);

// 7) automatic post-mix audio QC (policy + loudness + clipping + transients). Reports; a human still has to listen.
{
  const qc = spawnSync('npx', ['tsx', p('scripts', 'audio-qc.ts'), '--video', out, ...(STEMS ? ['--stems', STEMS] : []), '--slug', slug, '--preset', plan.preset, '--out', out.replace(/\.mp4$/, '.audio-qc.md')], {stdio: 'inherit', cwd: p()});
  if (qc.status !== 0) console.error('\nAUDIO QC FAILED — see the report above. Do not publish until the errors are resolved.');
}

function join3(a: string, b: string) { return `${a}/${b}`; }
