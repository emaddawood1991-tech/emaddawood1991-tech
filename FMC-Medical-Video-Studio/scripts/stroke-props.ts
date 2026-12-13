/** Writes .tmp/stroke-props.json for `remotion render/still PostStrokeReel --props=…`. No rendering, no network.
 *  If assets/audio/post-stroke-rehab/manifest.json is missing (closing line not yet synthesised) a PROVISIONAL manifest is built from the existing scene WAVs,
 *  with a 5.4 s SILENT stand-in for `closing` (file lives only under .tmp/pub, never in assets/). Such props are for the picture render only. */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {loadContent, p, scriptHash} from '../lib/common';
import {ManifestSchema, VideoPropsSchema} from '../src/lib/schema';

const slug = 'post-stroke-rehab';
const content = loadContent(slug);
const real = p('assets', 'audio', slug, 'manifest.json');
let manifest;
let provisional = false;
if (existsSync(real)) manifest = ManifestSchema.parse(JSON.parse(readFileSync(real, 'utf8')));
else {
  provisional = true;
  const dur = (f: string) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
  manifest = ManifestSchema.parse({
    provider: 'google', model: 'gemini-3.1-flash-tts-preview', voice: 'Charon', scriptHash: scriptHash(content),
    scenes: content.scenes.map((s) => s.id === 'closing' ? {id: s.id, file: `audio/${slug}/closing.wav`, durationSec: 5.4} : {id: s.id, file: `audio/${slug}/${s.id}.wav`, durationSec: dur(p('assets', 'audio', slug, `${s.id}.wav`))}),
  });
}
const props = VideoPropsSchema.parse({content, manifest, footage: null, preview: false, label: null, visemes: null, styleKey: 'documentary', music: null, sfx: null});
mkdirSync(p('.tmp'), {recursive: true});
writeFileSync(p('.tmp', 'stroke-props.json'), JSON.stringify(props));
console.log(`wrote .tmp/stroke-props.json${provisional ? '  (PROVISIONAL: closing narration is a silent stand-in)' : ''}`);
