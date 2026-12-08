import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BG_GRADIENT, makeLayout} from '../styles/theme';
import {FMCAnimatedTitle, FMCArabicSubtitle, FMCChapterTimeline, FMCMedicalComparison, FMCMedicalInfoCard, FMCMovementArrows} from '../components/fmc-motion';
import {FMCBrandedOutro, FMCNervePathway, FMCPainMap, FMCPowerTouch} from '../components/fmc-effects';
import {loadFonts} from '../styles/fonts';
import {chaptersFromTimeline} from '../lib/fmcMotion';

export type KitView = 'typography' | 'arrows' | 'effects' | 'outro';
const W = 1080, H = 1920;
const timeline = [{id: 's1', from: 0, duration: 90}, {id: 's2', from: 90, duration: 90}, {id: 's3', from: 180, duration: 120}, {id: 's4', from: 300, duration: 90}];

/**
 * DEV-ONLY showcase for the V8 components. Registered for STILLS (npx remotion still FMCMotionKit --props='{"view":"arrows"}' --frame=60). It is not part of any
 * episode and is never rendered to video. Placeholder shapes stand in for footage/anatomy.
 */
export const FMCMotionKit: React.FC<{view: KitView}> = ({view}) => {
  loadFonts();
  const layout = makeLayout(W, H);
  const chapters = chaptersFromTimeline([{id: 'a', label: 'الأعراض', sceneIds: ['s1']}, {id: 'b', label: 'التشريح', sceneIds: ['s2']}, {id: 'c', label: 'العلاج الطبيعي', sceneIds: ['s3', 's4']}], timeline);
  const ph = (t: string, c: string) => <div style={{position: 'absolute', inset: 0, background: c, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{t}</div>;
  return (
    <AbsoluteFill style={{background: BG_GRADIENT}}>
      {view === 'typography' ? <>
        <FMCAnimatedTitle text="ألم الرقبة قد يسبب الصداع" keywords={['الرقبة', 'الصداع']} from={0} dur={200} top={layout.safe.top + 20} left={72} right={72} glossary={{الصداع: 'headache'}} />
        <FMCMedicalInfoCard title="هل تعلم؟" lines={['الوضعية الخاطئة ترهق الرقبة']} number={{value: 60, suffix: '٪', arabicIndic: true}} from={0} to={200} top={620} />
        <FMCArabicSubtitle text="ابدأ بتمرين بسيط لتخفيف الشد في الرقبة" start={0} dur={200} bottom={470} keywords={['الرقبة']} />
        <FMCChapterTimeline chapters={chapters} layout={layout} showFrom={0} showTo={390} />
      </> : null}
      {view === 'arrows' ? <>
        <div style={{position: 'absolute', left: 300, top: 500, width: 480, height: 480, background: 'rgba(255,255,255,0.08)', borderRadius: 30}} />
        <FMCMovementArrows kind="neckRotation" box={{x: 300, y: 500, w: 480, h: 480}} from={0} to={200} showLabel loop={false} />
        <FMCMovementArrows kind="scapularRetraction" box={{x: 300, y: 1100, w: 480, h: 200}} from={0} to={200} loop={false} />
        <FMCMovementArrows kind="kneeExtension" box={{x: 300, y: 1400, w: 300, h: 300}} from={0} to={200} facing="left" loop={false} />
      </> : null}
      {view === 'effects' ? <>
        <FMCMedicalComparison left={ph('وضعية مريحة', '#1F6F5C')} right={ph('وضعية مجهدة', '#7A3B2E')} leftLabel="وضعية مريحة" rightLabel="وضعية مجهدة" from={0} to={200} top={300} height={520} x={72} width={936} />
        <FMCPainMap track={[[0, 540, 1100], [3, 560, 1130]]} from={0} to={200} label="منطقة الألم" />
        <FMCNervePathway route="sciaticPosterior" box={{x: 200, y: 900, w: 680, h: 800}} from={0} to={200} showLabels />
        <FMCPowerTouch start={{x: 300, y: 1000}} end={{x: 600, y: 1300}} startFrame={0} endFrame={200} width={W} height={H} anatomy={<div style={{position: 'absolute', inset: 0, background: 'rgba(79,230,218,0.25)'}} />} />
      </> : null}
      {view === 'outro' ? <FMCBrandedOutro from={0} width={W} height={H} /> : null}
    </AbsoluteFill>
  );
};
