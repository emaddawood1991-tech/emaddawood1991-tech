import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {ContentSchema} from '../src/lib/schema';
import {HN} from '../src/lib/handNumbnessPlan';
import {NERVE_ROUTES} from '../src/lib/fmcNervePaths';
import {runArabicQC} from '../lib/arabic-qc';
import {scriptHash} from '../lib/common';

const raw = JSON.parse(readFileSync(new URL('../content/hand-numbness.json', import.meta.url), 'utf8'));
const content = ContentSchema.parse(raw);

test('hand-numbness content: valid schema, closing last, no sfx, only current services, Arabic QC has no errors', () => {
  assert.equal(content.scenes.at(-1)!.id, 'closing');
  assert.deepEqual(content.scenes.map((s) => s.id), ['hn_hook', 'hn_median', 'hn_ulnar', 'hn_neck', 'hn_assess', 'hn_rehab', 'closing']);
  for (const s of content.scenes) assert.equal(s.sfx.length, 0);
  assert.ok(!content.services.some((x) => /النطق|المهني/.test(x)), 'never occupational/speech therapy');
  assert.deepEqual(runArabicQC(content).filter((f) => f.level === 'error'), []);
});

test('hand-numbness script is hash-locked and narration texts are the supplied sentences', () => {
  assert.equal(content.approvals.approvedHash, scriptHash(content));
  const n = Object.fromEntries(content.scenes.map((s) => [s.id, s.narration]));
  assert.equal(n.hn_hook, 'هل تشعر بألم أو وخز أو تنميل في أصابع يدك؟');
  assert.match(n.hn_median, /العصب المتوسط في الرسغ/); assert.match(n.hn_median, /الإبهام والسبابة والوسطى وجانب من البنصر/);
  assert.match(n.hn_ulnar, /الخنصر وجانب من البنصر/); assert.match(n.hn_ulnar, /العصب الزندي/);
  assert.equal(n.closing, 'في مركز الفيصل الطبي، نهتم بتقييم حالتك واختيار خطة التأهيل المناسبة.');
});

test('hand registration data: every ulnar waypoint has a screen anchor; median scene never names the little finger on screen', () => {
  const u = NERVE_ROUTES.ulnarMedial;
  for (const w of [...u.trunk, ...u.branches.flatMap((b) => b.points)]) assert.ok((HN.ulnar.anchors as Record<string, unknown>)[w.id], `anchor for ${w.id}`);
  const med = content.scenes.find((s) => s.id === 'hn_median')!;
  assert.ok(!/الخنصر/.test(JSON.stringify(med.onScreen)) && !/الخنصر/.test(med.narration));
});

test('audio approval for this episode is recorded explicitly (and only for this slug)', () => {
  const a = JSON.parse(readFileSync(new URL('../config/audio-preset-approvals.json', import.meta.url), 'utf8'));
  assert.equal(a['hand-numbness'].presetId, 'premium-soft-fx'); assert.ok(a['hand-numbness'].approvedBy.length > 5);
  assert.ok(existsSync(new URL('../docs/hand-numbness/sfx-cues.json', import.meta.url)));
});
