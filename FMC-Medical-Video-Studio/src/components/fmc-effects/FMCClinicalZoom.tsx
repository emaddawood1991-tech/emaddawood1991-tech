import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clinicalZoomAt, type EaseName, type ZoomStage} from '../../lib/fmcMotion';

/**
 * Full body → region → anatomical close-up → return. `stages` are keyframes {at (frame), cx, cy (0..1 focus), scale, anatomy (0..1 layer opacity)}; the camera
 * is eased (log-space scale = constant perceived speed). Children = the live footage; `anatomy` = the simplified anatomy layer cross-faded by stages[].anatomy.
 * Example: [{at:0,cx:.5,cy:.5,scale:1,anatomy:0},{at:60,cx:.5,cy:.7,scale:1.6,anatomy:0},{at:120,cx:.5,cy:.72,scale:2.4,anatomy:1},{at:200,cx:.5,cy:.5,scale:1,anatomy:0}].
 */
export const FMCClinicalZoom: React.FC<{stages: ZoomStage[]; width: number; height: number; children: React.ReactNode; anatomy?: React.ReactNode; ease?: EaseName}> = ({stages, width, height, children, anatomy, ease}) => {
  const f = useCurrentFrame();
  const z = clinicalZoomAt(stages, f, ease);
  const tx = (0.5 - z.cx) * width * z.scale, ty = (0.5 - z.cy) * height * z.scale;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${tx}px, ${ty}px) scale(${z.scale})`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.5 * z.anatomy}}>{children}</div>
        {anatomy ? <div style={{position: 'absolute', inset: 0, opacity: z.anatomy}}>{anatomy}</div> : null}
      </div>
    </div>
  );
};
