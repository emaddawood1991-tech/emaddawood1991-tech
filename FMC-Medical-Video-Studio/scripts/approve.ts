/**
 * Human sign-offs. Records WHO approved WHAT; nothing here is automatic.
 *   npm run approve -- script <slug> --by "Name" [--notes "..."]        locks the script hash
 *   npm run approve -- pronunciation <slug> --by "Name"                 after listening to the narration
 *   npm run approve -- review <slug> --kind grammar|terminology|medical --by "Name"
 *   npm run approve -- audio-preset <slug> --by "Name"                  records the user's approval of PREMIUM SOFT FX for that episode (default is FMC CALM)
 *   npm run voice:approve -- --provider minimax|google --by "Name"
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {arg, loadContent, p, scriptHash} from '../lib/common';
import {runArabicQC} from '../lib/arabic-qc';

const [cmd, slug] = process.argv.slice(2).filter((a) => !a.startsWith('--') && !['minimax', 'google'].includes(a));
const by = arg('by');
if (!by) throw new Error('--by "<your name>" is required: approvals must be attributable to a person.');
const stamp = {by, date: new Date().toISOString(), notes: arg('notes')};

if (process.argv.includes('--provider')) {
  const prov = arg('provider');
  if (prov !== 'minimax' && prov !== 'google') throw new Error('--provider must be minimax or google');
  writeFileSync(p('config', 'voice.json'), JSON.stringify({approvedProvider: prov, approvedBy: by, approvedAt: stamp.date}, null, 2));
  console.log(`Approved voice provider: ${prov} (by ${by}).`);
  process.exit(0);
}

if (cmd === 'audio-preset') {
  // Only run this when the USER has explicitly approved FMC PREMIUM SOFT FX for this episode. The mix stage reads this file; without it the mix stays FMC CALM.
  const f = p('config', 'audio-preset-approvals.json');
  const all = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  all[slug] = {presetId: 'premium-soft-fx', approvalId: `SFX-${slug}-${Date.now()}`, approvedBy: by, approvedOn: stamp.date, notes: stamp.notes ?? null};
  writeFileSync(f, JSON.stringify(all, null, 2) + '\n');
  console.log(`Recorded PREMIUM SOFT FX approval for ${slug} by ${by} (${all[slug].approvalId}).`);
  process.exit(0);
}
const file = p('content', `${slug}.json`);
const raw = JSON.parse(readFileSync(file, 'utf8'));
const c = loadContent(slug);
if (cmd === 'script') {
  const errs = runArabicQC(c).filter((f) => f.level === 'error');
  if (errs.length) throw new Error(`Cannot approve: ${errs.length} Arabic QC error(s). Run npm run arabic:check.`);
  raw.approvals.scriptApproved = stamp;
  raw.approvals.approvedHash = scriptHash(c);
} else if (cmd === 'pronunciation') {
  raw.approvals.pronunciationApproved = stamp;
} else if (cmd === 'review') {
  const k = {grammar: 'grammarReview', terminology: 'medicalTerminologyReview', medical: 'medicalAccuracyReview'}[arg('kind', '') as string];
  if (!k) throw new Error('--kind must be grammar|terminology|medical');
  raw.approvals[k] = stamp;
} else throw new Error('Unknown approval command.');
writeFileSync(file, JSON.stringify(raw, null, 2) + '\n');
console.log(`Recorded ${cmd} approval for ${slug} by ${by}.`);
