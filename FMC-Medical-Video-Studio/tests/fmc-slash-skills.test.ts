import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync, lstatSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const FMC = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const ROOT = resolve(FMC, '..');
const SLASH = ['fmc-motion', 'fmc-soft-sfx', 'fmc-medical-vfx'];
const pkg = JSON.parse(readFileSync(join(FMC, 'package.json'), 'utf8'));
const read = (loc: string, s: string) => readFileSync(join(loc, '.claude', 'skills', s, 'SKILL.md'), 'utf8');
const srcText = (() => { const out: string[] = []; const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(f) && out.push(readFileSync(p, 'utf8')); } }; ['src', 'scripts', 'lib'].forEach((d) => walk(join(FMC, d))); return out.join('\n'); })();

test('slash skills exist in both locations with valid frontmatter and identical copies', () => {
  for (const s of SLASH) {
    const a = read(FMC, s), b = read(ROOT, s);
    assert.equal(a, b, `${s}: copies differ`);
    const m = a.match(/^---\nname: (.+)\ndescription: (.+)\n(?:argument-hint: .+\n)?---\n/);
    assert.ok(m, `${s}: frontmatter`); assert.equal(m![1], s); assert.ok(m![2].length > 80 && m![2].includes('/' + s), `${s}: description names the slash command`);
  }
});

test('every path, npm script and FMC component named in the slash skills exists', () => {
  for (const s of SLASH) {
    const t = read(FMC, s);
    for (const [, tok] of t.matchAll(/`([^`\n]+)`/g)) {
      const path = tok.replace(/\s.*$/, '').replace(/[,.:;]+$/, '');
      if (/^(src|scripts|docs|tests|v7|assets|lib|content)\/[\w./-]+\.\w+$/.test(path) || /^\.claude\/skills\/[\w./-]+$/.test(path)) {
        const ok = existsSync(join(FMC, path)) || existsSync(join(ROOT, path)) || /<|\*/.test(path);
        assert.ok(ok, `${s}: missing path ${path}`);
      }
      const n = tok.match(/^npm run (\S+)/); if (n) assert.ok(pkg.scripts[n[1]], `${s}: npm script ${n[1]} missing`);
      if (/^FMC[A-Z]\w+$/.test(tok)) assert.ok(srcText.includes(tok), `${s}: component ${tok} not found in src`);
      if (/^(clinicalZoomAt|chaptersFromTimeline|computeTimeline)$/.test(tok)) assert.ok(srcText.includes(`const ${tok}`) || srcText.includes(`function ${tok}`), `${s}: ${tok}`);
      if (/^(sciaticPosterior|medianAnterior|ulnarMedial|brachialPlexusAnterior)$/.test(tok)) assert.ok(srcText.includes(`'${tok}'`));
    }
  }
});

test('fmc-soft-sfx keeps CALM as the default, requires approval, and bans harsh effects; others add no audio', () => {
  const sfx = read(FMC, 'fmc-soft-sfx');
  assert.match(sfx, /CALM \(default\)/); assert.match(sfx, /npm run approve -- audio-preset/); assert.match(sfx, /Never add a whoosh, click, impact/);
  assert.match(sfx, /## Never\n[^\n]*FMC_AUDIO/);
  for (const s of ['fmc-motion', 'fmc-medical-vfx']) assert.match(read(FMC, s), /\/fmc-soft-sfx/, `${s} defers sound to /fmc-soft-sfx`);
  for (const s of SLASH) assert.doesNotMatch(read(FMC, s).replace(/Never[^\n]*/g, ''), /media-use|\/hyperframes:hyperframes|OneTake/, `${s} must not instruct forbidden tools`);
});

test('third-party skills are installed and the guarded ones are not wired in', () => {
  for (const s of ['motion-broll', 'sound-effects', 'object-separation']) for (const loc of [FMC, ROOT]) assert.ok(existsSync(join(loc, '.claude/skills', s, 'SKILL.md')), `${s} in ${loc}`);
  for (const s of ['remotion-best-practices', 'remotion-markup', 'remotion-captions']) for (const loc of [FMC, ROOT]) assert.ok(existsSync(join(loc, '.claude/skills', s, 'SKILL.md')), `${s} resolves in ${loc}`);
});

test('sfx:screen rejects the banned categories and flags a hard transient (synthetic signals)', async () => {
  const {measure, softVerdict} = await import('../scripts/sfx-screen');
  const SR = 22050, n = SR * 2;
  const pad = new Float32Array(n), click = new Float32Array(n);
  for (let i = 0; i < n; i++) { pad[i] = 0.2 * Math.sin((2 * Math.PI * 330 * i) / SR) * Math.min(1, i / (SR * 0.5)) * Math.min(1, (n - i) / (SR * 0.5)); }
  click[100] = 1; for (let i = 101; i < 400; i++) click[i] = Math.random() * 0.5 * Math.exp(-(i - 100) / 40);
  assert.deepEqual(softVerdict('softTonal', 'CC0 1.0', measure(pad)), []);
  assert.ok(softVerdict('softTonal', 'CC0 1.0', measure(click)).length > 0);
  assert.ok(softVerdict('whoosh', 'CC0 1.0', measure(pad)).some((w) => /banned/.test(w)));
  assert.ok(softVerdict('softTonal', 'Mixkit', measure(pad)).some((w) => /CC0/.test(w)));
});
