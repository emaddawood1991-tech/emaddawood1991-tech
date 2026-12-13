import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {ContentSchema} from '../src/lib/schema';
import {PS} from '../src/lib/postStrokePlan';
import {runArabicQC} from '../lib/arabic-qc';
import {scriptHash} from '../lib/common';

const content = ContentSchema.parse(JSON.parse(readFileSync(new URL('../content/post-stroke-rehab.json', import.meta.url), 'utf8')));

test('post-stroke content: valid, closing last, no sfx on scenes, no occupational/speech therapy, Arabic QC has no errors', () => {
  assert.equal(content.scenes.at(-1)!.id, 'closing');
  assert.deepEqual(content.scenes.map((s) => s.id), ['ps_hook', 'ps_brain', 'ps_difficulty', 'ps_rehab', 'ps_individual', 'ps_progress', 'closing']);
  for (const s of content.scenes) assert.equal(s.sfx.length, 0);
  assert.ok(!content.services.some((x) => /النطق|المهني/.test(x)));
  assert.deepEqual(runArabicQC(content).filter((f) => f.level === 'error'), []);
});

test('post-stroke script is hash-locked; no recovery promises on screen or in narration', () => {
  assert.equal(content.approvals.approvedHash, scriptHash(content));
  const all = content.scenes.map((s) => s.narration + JSON.stringify(s.onScreen)).join(' ');
  assert.ok(!/شفاء|مضمون|تضمن|قبل وبعد/.test(all));
  assert.match(content.scenes.find((s) => s.id === 'ps_progress')!.narration, /تختلف النتائج من شخص إلى آخر/);
});

test('post-stroke audio approval is recorded for this slug only and the cue sheet obeys the 3-accent brief', () => {
  const a = JSON.parse(readFileSync(new URL('../config/audio-preset-approvals.json', import.meta.url), 'utf8'));
  assert.equal(a['post-stroke-rehab'].presetId, 'premium-soft-fx');
  const cues = JSON.parse(readFileSync(new URL('../docs/post-stroke-rehab/sfx-cues.json', import.meta.url), 'utf8'));
  assert.equal(cues.cues.length, 3);
  assert.ok(cues.cues.every((c: any) => c.trigger === 'editorial'));
});

test('post-stroke plan: every clip file and the brain model exist; no jump-rope / amputee footage is used', () => {
  const ids = new Set<string>([...PS.hook.clips, ...PS.difficulty.clips, ...PS.rehab.clips, ...PS.individual.clips, ...PS.progress.clips, PS.close.clip].map((c) => c.id).concat(PS.brain.footage.id));
  for (const id of ids) assert.ok(existsSync(new URL(`../assets/footage/post-stroke/raw/${id}.mp4`, import.meta.url)), id);
  for (const bad of ['6815563', '7166865', '6111048', '6111051']) assert.ok(!ids.has(bad), `unsuitable clip ${bad}`);
  assert.ok(existsSync(new URL('../assets/medical/brain/fmc-brain.glb', import.meta.url)));
});
