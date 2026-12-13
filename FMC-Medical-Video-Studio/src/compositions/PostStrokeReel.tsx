import React, {useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {VideoProps} from '../lib/schema';
import {computeTimeline, totalFrames} from '../lib/timeline';
import {makeLayout, FONT_AR} from '../styles/theme';
import {NarrationAudio} from '../lib/audioPolicy';
import {loadFonts} from '../styles/fonts';
import {FMCLogoOverlay} from '../components/FMCLogoOverlay';
import {FMCAnimatedTitle, FMCChapterTimeline, FMCMedicalInfoCard, FMCCareSteps} from '../components/fmc-motion';
import {FMCAnatomyReveal, FMCBrandedOutro, FMCBrain, FMCPowerTouch, preloadBrain} from '../components/fmc-effects';
import {chaptersFromTimeline, progress, windowOpacity} from '../lib/fmcMotion';
import {PS, type ClipSpec} from '../lib/postStrokePlan';

export const durationForStroke = (p: VideoProps) => totalFrames(computeTimeline(p.content, p.manifest));
/** calculateMetadata helper: the brain GLB must be cached before the first frame so the 3D canvas draws in headless capture. */
export const prepareStroke = async (p: VideoProps) => { await preloadBrain(); return {durationInFrames: durationForStroke(p)}; };

const W = 1080, H = 1920;
const FOOT = (id: string) => staticFile(`footage/post-stroke/raw/${id}.mp4`);
const sec = (s: number) => Math.round(s * 30);
const TOP_SCRIM = 'linear-gradient(180deg, rgba(6,16,28,0.82) 0%, rgba(6,16,28,0.4) 55%, rgba(6,16,28,0) 100%)';

/** Stock clip (muted) with a slow push-in and edge cross-fades. All timing is frame-driven; `from`/`dur` are absolute frames. */
const Clip: React.FC<{c: ClipSpec; base: number; fade?: number; children?: React.ReactNode}> = ({c, base, fade = 10, children}) => {
  const f = useCurrentFrame();
  const from = base + sec(c.at), dur = sec(c.len);
  if (f < from - 1 || f > from + dur + 1) return null;
  const o = Math.min(progress(f, from, fade, 'smooth'), 1 - progress(f, from + dur - fade, fade, 'smooth'));
  const k = progress(f, from, dur, 'smooth');
  const z0 = c.zoom?.[0] ?? 1, z1 = c.zoom?.[1] ?? 1.08;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `scale(${z0 + (z1 - z0) * k})`, transformOrigin: c.origin ?? '50% 50%'}}>
        <Sequence from={from} durationInFrames={dur + 2} layout="none">
          <OffthreadVideo src={FOOT(c.id)} muted playbackRate={c.speed ?? 1} startFrom={sec(c.ss ?? 0)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%', filter: 'saturate(1.03) contrast(1.05)'}} />
        </Sequence>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Small exercise chip (name + progress dots) — sits in the top safe band under the title, never over the movement. */
const StepChip: React.FC<{text: string; index: number; total: number; from: number; to: number; top: number; right: number}> = ({text, index, total, from, to, top, right}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 12, 12);
  if (o <= 0.001) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', right, top: top + (1 - o) * 14, opacity: o, display: 'flex', alignItems: 'center', gap: 18, padding: '12px 24px', borderRadius: 22, background: 'rgba(8,24,42,0.78)', border: '2px solid rgba(47,212,200,0.65)'}}>
      <div style={{fontFamily: FONT_AR, fontSize: 40, fontWeight: 800, color: '#fff'}}>{text}</div>
      <div style={{display: 'flex', gap: 8}}>{Array.from({length: total}, (_, i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: i <= index ? '#2FD4C8' : 'rgba(255,255,255,0.35)'}} />)}</div>
    </div>
  );
};

/** Educational labels over the brain (no lesion is shown or implied). */
const BrainCaption: React.FC<{from: number; to: number; right: number; left: number; top: number; text: string; sub?: string; accent?: string}> = ({from, to, right, left, top, text, sub, accent = '#F4A33A'}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 16, 16);
  if (o <= 0.001) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', left, right, top: top + (1 - o) * 12, opacity: o, textAlign: 'center'}}>
      <div style={{display: 'inline-block', padding: '14px 30px', borderRadius: 22, background: 'rgba(8,24,42,0.82)', border: `2px solid ${accent}`, fontFamily: FONT_AR, fontSize: 44, fontWeight: 800, color: '#fff', lineHeight: 1.3}}>{text}</div>
      {sub ? <div style={{marginTop: 12, fontFamily: FONT_AR, fontSize: 30, fontWeight: 600, color: '#CFE0EE', textShadow: '0 1px 8px rgba(4,14,26,0.8)'}}>{sub}</div> : null}
    </div>
  );
};

const BrainLayer: React.FC<{base: number}> = ({base}) => {
  const f = useCurrentFrame();
  const B = PS.brain;
  const lt = f - base;
  const k = progress(lt, sec(B.rotAt[0]), sec(B.rotAt[1]) - sec(B.rotAt[0]), 'smooth');
  const rot = B.rotFrom.map((a, i) => a + (B.rotTo[i] - a) * k) as [number, number, number];
  rot[1] += 0.035 * Math.max(0, lt / 30 - B.rotAt[1]); // slow continued drift so the model never freezes after the turn
  const motor = progress(lt, sec(B.motorAt), sec(B.motorFull) - sec(B.motorAt), 'smooth');
  const appear = progress(lt, sec(B.reveal.at), 30, 'smooth');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 42%, rgba(12,46,76,0.86) 0%, rgba(6,24,42,0.96) 100%)', opacity: 0.96 * appear}} />
      <FMCBrain width={W} height={H} motor="left" motorAmount={motor} rotation={rot} camPos={B.cam} opacity={appear} />
    </AbsoluteFill>
  );
};

export const PostStrokeReel: React.FC<VideoProps> = (props) => {
  loadFonts();
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const layout = makeLayout(width, height);
  const tl = useMemo(() => computeTimeline(props.content, props.manifest), [props.content, props.manifest]);
  const T = (id: string) => tl.find((x) => x.id === (id as any))!;
  const hk = T('ps_hook'), br = T('ps_brain'), df = T('ps_difficulty'), rh = T('ps_rehab'), ind = T('ps_individual'), pg = T('ps_progress'), cl = T('closing');
  const tTop = layout.safe.top - 40;
  const outroFrom = cl.from + sec(PS.close.outroAt);
  const title = (text: string, kw: string[], a: number, b: number, subtitle?: string) => <FMCAnimatedTitle text={text} keywords={kw} from={a} dur={b - a} top={tTop} left={layout.safe.left} right={layout.safe.right} subtitle={subtitle} />;
  const clips = (cs: ClipSpec[], base: number) => cs.map((c, i) => <Clip key={`${c.id}-${i}`} c={c} base={base} />);

  const chapters = chaptersFromTimeline([
    {id: 'ef', label: 'الأثر', sceneIds: ['ps_hook', 'ps_brain', 'ps_difficulty']},
    {id: 'reh', label: 'التأهيل', sceneIds: ['ps_rehab']},
    {id: 'pl', label: 'خطة فردية', sceneIds: ['ps_individual']},
    {id: 'pr', label: 'التقدم', sceneIds: ['ps_progress']},
  ], tl);

  const b0 = br.from, B = PS.brain;

  return (
    <AbsoluteFill style={{background: '#0b1622', overflow: 'hidden'}}>
      {/* 1 · OPENING */}
      {frame < hk.from + hk.duration + 14 ? clips(PS.hook.clips, hk.from) : null}
      {title('إعادة التأهيل بعد السكتة الدماغية', ['السكتة', 'التأهيل'], hk.from + sec(PS.hook.title), hk.from + hk.duration)}

      {/* 2 · THE BRAIN */}
      {frame >= br.from - 2 && frame < br.from + br.duration + 2 ? (
        <>
          <FMCAnatomyReveal
            width={W} height={H} from={b0 + sec(B.reveal.at)} dur={sec(B.reveal.dur)} originX={B.reveal.ox} originY={B.reveal.oy}
            footage={<Clip c={{id: B.footage.id, at: 0, len: br.duration / 30, ss: B.footage.ss, zoom: B.footage.zoom, origin: B.footage.origin}} base={b0} fade={8} />}
            anatomy={<BrainLayer base={b0} />}
          />
          <FMCPowerTouch start={{x: B.touch.from[0], y: B.touch.from[1]}} end={{x: B.touch.to[0], y: B.touch.to[1]}} startFrame={b0 + sec(B.touch.at)} endFrame={b0 + sec(B.touch.end)} width={W} height={H} />
          {title('كيف تؤثر السكتة الدماغية في الحركة؟', ['الحركة'], b0 + 10, b0 + br.duration - 6)}
          <BrainCaption from={b0 + sec(B.motorAt) + 10} to={b0 + br.duration - 8} left={layout.safe.left} right={layout.safe.right} top={1400} text="منطقة التحكم بالحركة" sub="النصف الأيسر من الدماغ يتحكم بالجانب الأيمن" />
          <BrainCaption from={b0 + sec(B.reveal.at) + 20} to={b0 + br.duration - 8} left={layout.safe.left} right={layout.safe.right} top={470} text="رسم توضيحي مبسّط" accent="#7DF3EA" />
        </>
      ) : null}

      {/* 3 · FUNCTIONAL DIFFICULTIES */}
      {frame >= df.from - 2 && frame < df.from + df.duration + 14 ? clips(PS.difficulty.clips, df.from) : null}
      {title('ماذا قد يتغير؟', ['يتغير'], df.from + 8, df.from + df.duration - 4)}
      {PS.difficulty.labels.map(([t, a, b]) => <FMCMedicalInfoCard key={t} title={t} from={df.from + sec(a)} to={df.from + sec(b)} side="right" top={430} width={470} />)}

      {/* 4 · NEUROLOGICAL REHABILITATION */}
      {frame >= rh.from - 2 && frame < rh.from + rh.duration + 14 ? clips(PS.rehab.clips, rh.from) : null}
      {title('التأهيل العصبي خطوة بخطوة', ['خطوة'], rh.from + 8, rh.from + rh.duration - 4)}
      {PS.rehab.steps.map(([t, a, b], i) => <StepChip key={t} text={t} index={i} total={PS.rehab.steps.length} from={rh.from + sec(a)} to={rh.from + sec(b)} top={420} right={layout.safe.right} />)}

      {/* 5 · INDIVIDUALISED THERAPY */}
      {frame >= ind.from - 2 && frame < ind.from + ind.duration + 14 ? clips(PS.individual.clips, ind.from) : null}
      {title('خطة تأهيل تناسب كل حالة', ['تناسب', 'كل', 'حالة'], ind.from + 8, ind.from + ind.duration - 4)}
      {PS.individual.cards.map(([t, a], i, arr) => <FMCMedicalInfoCard key={t} title={t} from={ind.from + sec(a)} to={ind.from + (i === arr.length - 1 ? ind.duration - 10 : sec(arr[i + 1][1]) + 6)} side="right" top={430} width={470} />)}

      {/* 6 · PROGRESSION (care pathway, not a guaranteed outcome) */}
      {frame >= pg.from - 2 && frame < pg.from + pg.duration + 14 ? clips(PS.progress.clips, pg.from) : null}
      {title('كل خطوة في التأهيل مهمة', ['خطوة'], pg.from + 8, pg.from + pg.duration - 4)}
      <FMCCareSteps steps={PS.progress.steps} stepFrames={PS.progress.stepAt.map((s) => pg.from + sec(s))} from={pg.from + sec(0.6)} to={pg.from + pg.duration - 6} top={460} left={layout.safe.left + 20} right={layout.safe.right + 20} />

      {/* 7 · CLOSING */}
      <Clip c={{...PS.close.clip, len: (outroFrom - cl.from) / 30 + 0.5}} base={cl.from} fade={12} />
      {frame >= outroFrom - 12 ? <FMCBrandedOutro from={outroFrom} width={W} height={H} logoSize={380} top={640} /> : null}

      {/* overlays */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 520, background: TOP_SCRIM, pointerEvents: 'none', opacity: frame >= outroFrom - 8 ? 0 : 1}} />
      <FMCChapterTimeline chapters={chapters} layout={layout} showFrom={sec(1.2)} showTo={cl.from + 6} size={24} />
      <FMCLogoOverlay size={132} top={58} right={58} opacity={frame < outroFrom - 6 ? 1 : Math.max(0, 1 - (frame - (outroFrom - 6)) / 10)} />
      {tl.map((item) => (item.audioFile ? <NarrationAudio key={`a-${item.id}`} file={item.audioFile} from={item.from + item.audioFrom} frames={item.audioFrames} /> : null))}
    </AbsoluteFill>
  );
};
