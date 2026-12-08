import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const dirs = ['src/components/fmc-motion', 'src/components/fmc-effects'];
const files = dirs.flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.tsx')).map((f) => ({rel: `${d}/${f}`, src: fs.readFileSync(path.join(ROOT, d, f), 'utf8')})));
const expected = {
  'src/components/fmc-motion': ['FMCAnimatedTitle', 'FMCKeywordHighlight', 'FMCArabicSubtitle', 'FMCMedicalInfoCard', 'FMCChapterTimeline', 'FMCMovementArrows', 'FMCMedicalComparison'],
  'src/components/fmc-effects': ['FMCAnatomyReveal', 'FMCPainMap', 'FMCNervePathway', 'FMCPowerTouch', 'FMCClinicalZoom', 'FMCBrandedOutro'],
};

test('every required component exists and is exported from its barrel', () => {
  for (const [d, names] of Object.entries(expected)) {
    const barrel = fs.readFileSync(path.join(ROOT, d, 'index.ts'), 'utf8');
    for (const n of names) { assert.ok(files.some((f) => f.rel === `${d}/${n}.tsx` || f.src.includes(`export const ${n}`)), n); assert.ok(barrel.includes(n), `${n} in barrel`); }
  }
});

test('components are frame-driven: no wall clock, timers, CSS transitions/animations or random', () => {
  for (const f of files) {
    const code = f.src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const re of [/Date\.now\(/, /performance\.now\(/, /setTimeout|setInterval|requestAnimationFrame/, /Math\.random\(/, /transition\s*:/, /animation\s*:/, /@keyframes/]) assert.ok(!re.test(code), `${f.rel} uses ${re}`);
  }
});

test('components never split Arabic into letters and never emit audio', () => {
  for (const f of files) {
    const code = f.src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.ok(!/split\(\s*['"`]{2}\s*\)/.test(code), `${f.rel}: split('') would break Arabic joining`);
    assert.ok(!/\[\s*\.\.\.\s*(text|children|title)\s*\]/.test(code), `${f.rel}: spreading a string splits letters`);
    assert.ok(!/<Audio\b|<Html5Audio|new Audio\(|AudioContext/.test(code), `${f.rel}: audio in a visual component`);
  }
});

test('components do not introduce red progress bars or recreate the logo', () => {
  for (const f of files) {
    assert.ok(!/#(ff0000|e00|ff3b30)\b/i.test(f.src), `${f.rel}: pure red`);
    if (/fmc-original-logo\.png/.test(f.src)) assert.ok(/objectFit:\s*'contain'/.test(f.src), `${f.rel}: logo must be object-fit contain`);
    assert.ok(!/fmc-logo-(ai|recreated)/i.test(f.src));
  }
});

test('effects carry their medical honesty captions', () => {
  const read = (n: string) => files.find((f) => f.rel.endsWith(`${n}.tsx`))!.src;
  assert.ok(/وليس تصويرًا تشخيصيًا/.test(read('FMCPainMap')));
  assert.ok(/تخطيطي/.test(read('FMCNervePathway')));
  assert.ok(/تعليمية/.test(read('FMCMedicalComparison')) && /validateComparisonLabels/.test(read('FMCMedicalComparison')));
  assert.ok(/PAIN_MAX_OPACITY/.test(read('FMCPainMap')));
});

test('branded outro uses the exact name and slogan constants', () => {
  const src = files.find((f) => f.rel.endsWith('FMCBrandedOutro.tsx'))!.src;
  assert.ok(/CLINIC_NAME_AR/.test(src) && /SLOGAN/.test(src));
  const brand = fs.readFileSync(path.join(ROOT, 'src/components/FMCBranding/index.tsx'), 'utf8');
  assert.ok(brand.includes("'مركز الفيصل الطبي'") && brand.includes("'Ideal Care – الرعاية المثالية'"));
});

test('V8 components do not import GSAP or any new dependency', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(!('gsap' in {...pkg.dependencies, ...pkg.devDependencies}));
  for (const f of files) for (const m of f.src.matchAll(/from\s+'([^'.][^']*)'/g)) assert.ok(['react', 'remotion'].includes(m[1]), `${f.rel} imports ${m[1]}`);
});

test('showcase composition is registered for stills only and not in any production template', () => {
  const root = fs.readFileSync(path.join(ROOT, 'src/Root.tsx'), 'utf8');
  assert.ok(root.includes('id="FMCMotionKit"'));
  for (const t of fs.readdirSync(path.join(ROOT, 'src/templates'))) assert.ok(!fs.readFileSync(path.join(ROOT, 'src/templates', t), 'utf8').includes('FMCMotionKit'));
});
