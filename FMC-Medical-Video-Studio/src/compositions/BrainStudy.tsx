import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FMCBrain} from '../components/fmc-effects';
import {BG_GRADIENT} from '../styles/theme';

/** Model study (stills only): frame selects a view of the FMC brain model. */
const VIEWS: {rot: [number, number, number]; motor: 'left' | 'none'}[] = [
  {rot: [1.45, 0, 0], motor: 'none'},        // superior view (front at the top of the screen)
  {rot: [1.45, 0, 0], motor: 'left'},        // superior view, left motor strip
  {rot: [-0.15, 1.1, 0], motor: 'left'},     // oblique view of the left side
  {rot: [-0.1, 1.5707, 0], motor: 'none'},   // left lateral
];
export const BrainStudy: React.FC = () => {
  const f = useCurrentFrame(); const v = VIEWS[Math.min(VIEWS.length - 1, Math.floor(f / 30))];
  return (<AbsoluteFill style={{background: BG_GRADIENT}}><FMCBrain width={1080} height={1920} motor={v.motor} motorAmount={1} rotation={v.rot} /></AbsoluteFill>);
};
