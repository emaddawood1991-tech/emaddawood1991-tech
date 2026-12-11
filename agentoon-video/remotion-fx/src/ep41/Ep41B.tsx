import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep41-timeline.json";
import { NAVY } from "./Ep41Graphics";
import { SCENES, Subs } from "./Ep41";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";

/** STYLE 4 · Ep01 · full episode PREVIEW with the 2D vector Emad rig (round-1 look, awaiting owner approval) + original Agentoon robot. */
export const EP41B_FRAMES = TL.frames;
// per Emad line: gesture for the first / second half of the line (anchored to the sentence, not random)
const G: Record<string, [string, string]> = { l1: ["openPalm", "explain"], l3: ["countThree", "explain"], l5: ["explain", "openPalm"], l7: ["pinch", "point"], l9: ["point", "openPalm"], l11: ["presentChart", "presentChart"], l13: ["explain", "explain"], l15: ["openPalm", "openPalm"] };
const EH = 540, EW = (EH * 400) / 900, FEET = 1630;
const Cast2D: React.FC = () => {
  const f = useCurrentFrame();
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  const last = TL.lines[TL.lines.length - 1];
  let state: State = "idle"; let gesture = "openPalm"; let gT = 1; let look = 0.3; let env = 0;
  if (cur?.who === "D") {
    const k = (f - cur.sf) / Math.max(1, cur.ef - cur.sf); const g = G[cur.id] ?? ["openPalm", "explain"];
    state = "talking"; env = TL.lipE[f] ?? 0; gesture = k < 0.5 ? g[0] : g[1]; look = 0.25;
    const edge = Math.abs(k - 0.5) * (cur.ef - cur.sf); gT = Math.min(1, Math.min((f - cur.sf) / 8, (cur.ef - f) / 8, 0.2 + edge / 8 + (k < 0.5 ? 0 : 0)) + 0.15);
  } else if (cur?.who === "A") { state = "listening"; look = 0.9; }
  if (f > last.ef && f <= last.ef + 100) state = "smiling";
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env, look, gesture, gT: Math.max(0, Math.min(1, gT)), seed: 1 }); p.hy += nod;
  const rLines = TL.lines.filter((l) => l.who === "A");
  const gests: Gest2[] = rLines.map((l) => ({ type: ["s5", "s6"].includes(l.scene) ? "present" : "explain", from: l.sf + 6, to: l.ef - 4, hand: "R" as const }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: rLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  const rw = 250;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 30, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 590, top: FEET - 262 * (rw / 200) }}><Robot2 pose={rp} width={rw} shadow /></div>
    </AbsoluteFill>);
};
export const Ep41B: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {TL.scenes.map((s) => { const C = SCENES[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast2D /><Subs />
    <Audio src={staticFile("audio/ep41-mix.wav")} />
  </AbsoluteFill>
);
