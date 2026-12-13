import React, {useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import type {VideoProps} from '../lib/schema';
import {computeTimeline, totalFrames} from '../lib/timeline';
import {makeLayout} from '../styles/theme';
import {NarrationAudio} from '../lib/audioPolicy';
import {loadFonts} from '../styles/fonts';
import {FMCLogoOverlay} from '../components/FMCLogoOverlay';
import {AxialSection, WristHandModel, WRIST_ANCHORS, defaultWristState, projectToScreen, sampleCamera, type WristState} from '../components/Medical3D';
import type {CamKey} from '../components/Medical3D/ThreeStage';
import {DIRECTOR_STYLES} from '../lib/directorStyles';
import {FMCAnimatedTitle, FMCChapterTimeline, FMCMedicalInfoCard, FMCMovementArrows, FMCSensoryTerritory} from '../components/fmc-motion';
import {FMCAnatomyReveal, FMCBrandedOutro, FMCCervicalRoots, FMCClinicalZoom, FMCNervePathway, FMCPainMap, FMCPowerTouch} from '../components/fmc-effects';
import {chaptersFromTimeline, clamp01, clinicalZoomAt, progress, trackAt, windowOpacity, type Pt, type TrackKey} from '../lib/fmcMotion';
import {FONT_AR} from '../styles/theme';
import {Img} from 'remotion';
import {ClinLabel} from '../scenes/neck/NeckParts';
import {HN} from '../lib/handNumbnessPlan';

export const durationForHand = (p: VideoProps) => totalFrames(computeTimeline(p.content, p.manifest));

const W = 1080, H = 1920;
const FOOT = (id: string) => staticFile(`footage/hand-numbness/raw/${id}.mp4`);

/** Stock clip (muted) with a slow push-in / pan and edge cross-fades. All timing is frame-driven. `from`/`dur` are absolute frames; `ss` is the source start (seconds). */
const Clip: React.FC<{id: string; from: number; dur: number; ss?: number; speed?: number; zoom?: [number, number]; origin?: string; pos?: string; fade?: number; pan?: [number, number, number, number]; children?: React.ReactNode}> = ({id, from, dur, ss = 0, speed = 1, zoom = [1.0, 1.08], origin = '50% 50%', pos = '50% 50%', fade = 10, pan = [0, 0, 0, 0], children}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > from + dur + 1) return null;
  const o = Math.min(progress(f, from, fade, 'smooth'), 1 - progress(f, from + dur - fade, fade, 'smooth'));
  const k = progress(f, from, dur, 'smooth');
  const z = zoom[0] + (zoom[1] - zoom[0]) * k;
  const tx = pan[0] + (pan[2] - pan[0]) * k, ty = pan[1] + (pan[3] - pan[1]) * k;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: origin}}>
        <Sequence from={from} durationInFrames={dur + 2} layout="none">
          <OffthreadVideo src={FOOT(id)} muted playbackRate={speed} startFrom={Math.round(ss * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'saturate(1.04) contrast(1.05)'}} />
        </Sequence>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────────────────── 3D wrist layer (scene 2) ─────────────────────────
const Rig: React.FC<{keys: CamKey[]; frame: number}> = ({keys, frame}) => {
  const {camera} = useThree();
  const c = sampleCamera(keys, frame);
  camera.position.set(...c.pos); (camera as any).fov = c.fov ?? 34; camera.lookAt(...c.target); camera.updateProjectionMatrix();
  return null;
};
const Wrist3D: React.FC<{keys: CamKey[]; frame: number; state: WristState; scrim: number}> = ({keys, frame, state, scrim}) => {
  const rig = DIRECTOR_STYLES.explainer3d.lighting;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 45%, rgba(10,42,70,0.78) 0%, rgba(6,24,42,0.9) 100%)', opacity: scrim}} />
      <ThreeCanvas width={W} height={H} camera={{fov: 34, position: [0, 2, 52], near: 0.1, far: 400}} gl={{antialias: true, alpha: true}}>
        <Rig keys={keys} frame={frame} />
        <hemisphereLight args={[rig.hemi.sky, rig.hemi.ground, rig.hemi.intensity]} />
        {rig.lights.map((l, i) => <directionalLight key={i} position={[l.position[0] * 10, l.position[1] * 10, l.position[2] * 10]} intensity={l.intensity} color={l.color} />)}
        <WristHandModel {...state} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const AxialInset: React.FC<{from: number; to: number; x: number; y: number; size: number; compression: number}> = ({from, to, x, y, size, compression}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 16, 16);
  if (o <= 0.001) return null;
  const rig = DIRECTOR_STYLES.explainer3d.lighting;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, opacity: o}}>
      <div dir="rtl" lang="ar" style={{borderRadius: 24, padding: 10, background: 'rgba(8,24,42,0.92)', border: '2px solid rgba(244,163,58,0.8)', boxShadow: '0 10px 30px rgba(0,0,0,0.38)'}}>
        <div style={{width: size - 20, height: size - 20, position: 'relative'}}>
          <ThreeCanvas width={size - 20} height={size - 20} camera={{fov: 30, position: [0, 0.2, 11], near: 0.1, far: 200}} gl={{antialias: true, alpha: true}}>
            <hemisphereLight args={[rig.hemi.sky, rig.hemi.ground, rig.hemi.intensity]} />
            {rig.lights.map((l, i) => <directionalLight key={i} position={[l.position[0] * 10, l.position[1] * 10, l.position[2] * 10]} intensity={l.intensity} color={l.color} />)}
            <AxialSection compression={compression} arrows={0.8} opacity={1} time={f / 30} />
          </ThreeCanvas>
        </div>
        <div style={{fontFamily: FONT_AR, fontSize: 32, fontWeight: 800, color: '#fff', textAlign: 'center', lineHeight: 1.25}}>مقطع عرضي في النفق الرسغي</div>
        <div style={{fontFamily: FONT_AR, fontSize: 22, color: '#BFD3E3', textAlign: 'center'}}>رسم توضيحي مبسّط</div>
      </div>
    </div>
  );
};

/** Hand-keyed map from the hook clip to the affected finger region (seconds since clip start → x, y in 1080×1920 clip space). */
const TOP_SCRIM = 'linear-gradient(180deg, rgba(6,16,28,0.62) 0%, rgba(6,16,28,0) 100%)';

export const HandNumbnessReel: React.FC<VideoProps> = (props) => {
  loadFonts();
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const layout = makeLayout(width, height);
  const tl = useMemo(() => computeTimeline(props.content, props.manifest), [props.content, props.manifest]);
  const T = (id: string) => tl.find((x) => x.id === (id as any))!;
  const sec = (s: number) => Math.round(s * 30);
  const hk = T('hn_hook'), md = T('hn_median'), ul = T('hn_ulnar'), nk = T('hn_neck'), as = T('hn_assess'), rh = T('hn_rehab'), cl = T('closing');
  const tTop = layout.safe.top - 40;
  const outroFrom = cl.from + sec(5.0);
  const title = (text: string, kw: string[], a: number, b: number, subtitle?: string) => <FMCAnimatedTitle text={text} keywords={kw} from={a} dur={b - a} top={tTop} left={layout.safe.left} right={layout.safe.right} subtitle={subtitle} />;

  // chapters from the REAL timeline (the neck scene belongs to the nerve chapter 3, "ulnar & cervical")
  const chapters = chaptersFromTimeline([
    {id: 'sym', label: 'الأعراض', sceneIds: ['hn_hook']},
    {id: 'med', label: 'العصب المتوسط', sceneIds: ['hn_median']},
    {id: 'uln', label: 'العصب الزندي', sceneIds: ['hn_ulnar', 'hn_neck']},
    {id: 'ass', label: 'التقييم', sceneIds: ['hn_assess']},
    {id: 'reh', label: 'التأهيل', sceneIds: ['hn_rehab']},
  ], tl);

  // ───────── scene 2 (median) : 3D state + camera, all derived from the frame ─────────
  const m0 = md.from;
  const lt = frame - m0;
  const ramp = (a: number, b: number) => clamp01((lt - a) / Math.max(1, b - a));
  const wristState: WristState = (() => {
    const sens = ramp(HN.median.sensory[0], HN.median.sensory[0] + 24);
    const base = defaultWristState();
    const skin = Math.min(1, 1 - 0.88 * ramp(HN.median.skinFade[0], HN.median.skinFade[1])) * (1 - sens) + 0.55 * sens;
    return {
      ...base,
      skin,
      bones: ramp(50, 100) * (1 - 0.4 * sens), tendons: ramp(60, 110) * (1 - 0.65 * sens), ligament: ramp(70, 120) * (1 - 0.7 * sens), nerve: ramp(80, 125),
      nerveGlow: 0.7 * ramp(95, 130),
      compression: ramp(HN.median.compression[0], HN.median.compression[1]) * (1 - 0.6 * sens),
      sensory: sens,
      zones: {thumb: ramp(HN.median.sensory[0], HN.median.sensory[0] + 14), index: ramp(HN.median.sensory[0] + 20, HN.median.sensory[0] + 34), middle: ramp(HN.median.sensory[0] + 40, HN.median.sensory[0] + 54), ring: ramp(HN.median.sensory[0] + 60, HN.median.sensory[0] + 74)},
      tingle: 0.55 * sens,
      time: frame / 30,
    };
  })();
  // camera distances follow the carpal episode's scale (model units ≈ 1; wrist close-up at ≈ 52–60, tunnel detail ≈ 32, whole hand ≈ 62)
  const camKeys: CamKey[] = [
    {f: m0 + 40, pos: [0.8, 2.4, 62], target: [0, 3, 0], fov: 34},
    {f: m0 + 112, pos: [2.2, 1.8, 44], target: [0.4, 1.0, 0], fov: 34},
    {f: m0 + 176, pos: [2.2, 1.8, 44], target: [0.4, 1.0, 0], fov: 34},
    {f: m0 + 240, pos: [-3.2, 7, 74], target: [-3.2, 10.8, 0], fov: 34},
    {f: m0 + md.duration, pos: [-3.2, 7, 72], target: [-3.2, 10.8, 0], fov: 34},
  ];

  const anchorPx = (p: [number, number, number]) => projectToScreen(p, camKeys, frame, W, H) as [number, number];
  const A = WRIST_ANCHORS;

  // ───────── scene 1 hook ─────────
  const hookStages = [{at: hk.from, cx: 0.5, cy: 0.5, scale: 1.0, anatomy: 0}, {at: hk.from + hk.duration, cx: HN.hook.focus[0], cy: HN.hook.focus[1], scale: 1.32, anatomy: 0}];
  const hookPain: TrackKey[] = useMemo(() => {
    const keys: TrackKey[] = [];
    for (let fr = hk.from; fr <= hk.from + hk.duration; fr += 6) {
      const z = clinicalZoomAt(hookStages, fr), c = trackAt(HN.hook.pain, (fr - hk.from) / 30);
      keys.push([fr / 30, W / 2 + z.scale * (c.x - W / 2) + (0.5 - z.cx) * W * z.scale, H / 2 + z.scale * (c.y - H / 2) + (0.5 - z.cy) * H * z.scale]);
    }
    return keys;
  }, [hk.from, hk.duration]);

  // ───────── scene 3 ulnar ─────────
  const u0 = ul.from;

  return (
    <AbsoluteFill style={{background: '#0b1622', overflow: 'hidden'}}>
      {/* ═══ 1 · HOOK ═══ */}
      <AbsoluteFill style={{opacity: 1}}>
        {frame < hk.from + hk.duration + 12 ? (
          <FMCClinicalZoom width={W} height={H} stages={hookStages}>
            <OffthreadVideo src={FOOT('8116796')} muted startFrom={sec(HN.hook.ss)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.04) contrast(1.05)'}} />
          </FMCClinicalZoom>
        ) : null}
      </AbsoluteFill>
      {frame < hk.from + hk.duration + 8 ? <FMCPainMap track={hookPain} from={hk.from + sec(1.2)} to={hk.from + hk.duration - 4} radius={HN.hook.radius} intensity="mild" label={undefined} showDisclaimer={false} /> : null}
      {title('تنميل اليد… من أين يأتي؟', ['تنميل'], hk.from + 10, hk.from + hk.duration)}

      {/* ═══ 2 · MEDIAN NERVE ═══ */}
      {frame >= md.from - 2 && frame < md.from + md.duration + 2 ? (
        <>
          <FMCAnatomyReveal
            width={W} height={H} from={m0 + 44} dur={74} originX={HN.median.reveal[0]} originY={HN.median.reveal[1]}
            footage={<Clip id="7477522" from={m0} dur={170} ss={HN.median.ss} zoom={[1.0, 1.18]} origin={`${HN.median.reveal[0] * 100}% ${HN.median.reveal[1] * 100}%`} fade={8} />}
            anatomy={<Wrist3D keys={camKeys} frame={frame} state={wristState} scrim={0.55 + 0.4 * ramp(110, 150)} />}
          />
          {/* the 3D layer must persist after the reveal window: after the wipe the anatomy node alone is shown */}
          <FMCPowerTouch start={{x: HN.median.touch[0], y: HN.median.touch[1]}} end={{x: HN.median.touch[2], y: HN.median.touch[3]}} startFrame={m0 + 18} endFrame={m0 + 84} width={W} height={H} />
          {title('العصب المتوسط', ['المتوسط'], m0 + 10, m0 + md.duration - 6, 'متلازمة النفق الرسغي')}
          <ClinLabel text="عظام الرسغ" at={anchorPx(A.carpalBones)} label={[HN.median.labelsX[0], 1000]} from={m0 + 66} to={m0 + 126} />
          <ClinLabel text="الأوتار القابضة" at={anchorPx(A.tendons)} label={[HN.median.labelsX[1], 1090]} from={m0 + 78} to={m0 + 134} />
          <ClinLabel text="الرباط الرسغي المعترض" at={anchorPx(A.ligament)} label={[HN.median.labelsX[0], 1180]} from={m0 + 92} to={m0 + 144} />
          <ClinLabel text="النفق الرسغي" at={anchorPx(A.tunnel)} label={[HN.median.labelsX[1], 1270]} from={m0 + 104} to={m0 + 150} />
          <ClinLabel text="العصب المتوسط" at={anchorPx(A.nerve)} label={[HN.median.labelsX[0], 1360]} from={m0 + 116} to={m0 + 176} color="#F4D35E" />
          <ClinLabel text="منطقة الضغط" at={anchorPx(A.tunnel)} label={[HN.median.labelsX[1], 1100]} from={m0 + 156} to={m0 + 200} color="#F6A25C" />
          <AxialInset from={m0 + 128} to={m0 + 214} x={HN.median.axial[0]} y={HN.median.axial[1]} size={HN.median.axial[2]} compression={ramp(150, 190)} />
          <FMCSensoryTerritory mode="median" from={m0 + HN.median.sensory[0] - 10} to={m0 + md.duration - 14} x={HN.median.card[0]} y={HN.median.card[1]} width={HN.median.card[2]} gap={20} title="المنطقة الحسية" />
        </>
      ) : null}

      {/* ═══ 3 · ULNAR NERVE ═══ */}
      <Clip id="9465636" from={u0} dur={ul.duration + 4} ss={HN.ulnar.ss} speed={0.85} zoom={[1.0, 1.34]} origin={HN.ulnar.origin} fade={12} pos={HN.ulnar.pos}>
        <FMCNervePathway route="ulnarMedial" box={{x: 0, y: 0, w: W, h: H}} from={u0 + 66} to={u0 + ul.duration - 20} anchors={HN.ulnar.anchors as Record<string, Pt>} color="#B9A3FF" smooth stroke={9} showCompression caption={null} />
      </Clip>
      {title('العصب الزندي', ['الزندي'], u0 + 10, u0 + ul.duration - 6)}
      <FMCSensoryTerritory mode="compare" from={u0 + HN.ulnar.card[0]} to={u0 + ul.duration - 10} x={HN.ulnar.card[1]} y={HN.ulnar.card[2]} width={HN.ulnar.card[3]} />

      {/* ═══ 4 · NECK ═══ */}
      <Clip id="7957233" from={nk.from} dur={nk.duration + 4} ss={HN.neck.ss} zoom={[1.0, 1.22]} origin={HN.neck.origin} fade={12}>
        <FMCCervicalRoots x={HN.neck.roots.x} y={HN.neck.roots.y} height={HN.neck.roots.height} armSide="left" armEnd={HN.neck.roots.armEnd} from={nk.from + 40} to={nk.from + nk.duration - 12} label="جذور الأعصاب العنقية" labelAt={HN.neck.label} />
      </Clip>
      {title('أحيانا يكون السبب من الرقبة', ['الرقبة'], nk.from + 8, nk.from + nk.duration - 4)}

      {/* ═══ 5 · ASSESSMENT ═══ */}
      <Clip id="30352916" from={as.from} dur={sec(5.2)} ss={HN.assess.ss1} zoom={[1.0, 1.1]} origin="45% 60%" fade={10} />
      <Clip id="30352913" from={as.from + sec(4.8)} dur={as.duration - sec(4.8) + 4} ss={HN.assess.ss2} zoom={[1.02, 1.1]} origin="45% 55%" fade={10} />
      {title('التقييم الصحيح يحدد السبب', ['التقييم'], as.from + 8, as.from + as.duration - 4)}
      <FMCMedicalInfoCard title="مكان التنميل" from={as.from + HN.assess.cards[0]} to={as.from + as.duration - 10} side="right" top={HN.assess.cardTop} width={440} />
      <FMCMedicalInfoCard title="قوة العضلات" from={as.from + HN.assess.cards[1]} to={as.from + as.duration - 10} side="right" top={HN.assess.cardTop + 128} width={440} />
      <FMCMedicalInfoCard title="حركة المفاصل" from={as.from + HN.assess.cards[2]} to={as.from + as.duration - 10} side="right" top={HN.assess.cardTop + 256} width={440} />

      {/* ═══ 6 · PHYSIOTHERAPY & REHABILITATION ═══ */}
      <Clip id="30352916" from={rh.from} dur={sec(3.6)} ss={HN.rehab.ssA} zoom={[1.0, 1.1]} origin="50% 55%" fade={10}>
        <FMCMovementArrows kind="wristNeutralHold" box={HN.rehab.boxA} from={rh.from + 24} to={rh.from + sec(3.6) - 6} loop period={100} />
      </Clip>
      <Clip id="30352919" from={rh.from + sec(3.3)} dur={sec(4.2)} ss={HN.rehab.ssB} zoom={[1.0, 1.1]} origin="50% 50%" fade={10}>
        <FMCMovementArrows kind="fingerFlexion" box={HN.rehab.boxB} from={rh.from + sec(3.8)} to={rh.from + sec(7.4)} loop period={90} />
      </Clip>
      <Clip id="30352917" from={rh.from + sec(7.2)} dur={sec(3.3)} ss={HN.rehab.ssC} zoom={[1.0, 1.1]} origin="45% 50%" fade={10} />
      <Clip id="8463644" from={rh.from + sec(10.2)} dur={sec(3.6)} ss={HN.rehab.ssD} zoom={[1.05, 1.0]} origin="45% 45%" pos={HN.rehab.posD} fade={10} />
      <Clip id="30352916" from={rh.from + sec(13.5)} dur={rh.duration - sec(13.5) + 4} ss={HN.rehab.ssE} zoom={[1.0, 1.08]} origin="55% 50%" fade={10} />
      {title('العلاج الطبيعي بحسب الحالة', ['بحسب', 'الحالة'], rh.from + 8, rh.from + rh.duration - 4)}

      {/* ═══ 7 · CLOSING ═══ */}
      <Clip id="7580477" from={cl.from} dur={outroFrom - cl.from + 12} ss={HN.close.ss} zoom={[1.0, 1.08]} origin="50% 45%" fade={12} />
      {frame >= outroFrom - 12 ? <FMCBrandedOutro from={outroFrom} width={W} height={H} logoSize={380} top={640} /> : null}

      {/* ═══ overlays: top scrim, chapter timeline, logo, narration (the ONLY audio emitted by this composition) ═══ */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 440, background: TOP_SCRIM, pointerEvents: 'none', opacity: frame >= outroFrom - 8 ? 0 : 1}} />
      <FMCChapterTimeline chapters={chapters} layout={layout} showFrom={sec(1.0)} showTo={cl.from + 6} size={24} />
      <FMCLogoOverlay size={132} top={58} right={58} opacity={frame < outroFrom - 6 ? 1 : Math.max(0, 1 - (frame - (outroFrom - 6)) / 10)} />
      {tl.map((item) => (item.audioFile ? <NarrationAudio key={`a-${item.id}`} file={item.audioFile} from={item.from + item.audioFrom} frames={item.audioFrames} /> : null))}
    </AbsoluteFill>
  );
};
