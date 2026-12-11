import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep41-timeline.json";
import { NAVY } from "./Ep41Graphics";
import { SCENES, Subs } from "./Ep41";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { Studio } from "../style4/studio/Studio";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Ep01 "One Penthouse or Ten Apartments?" · full episode PREVIEW.
 * Studio shot (Dawoud's question, analysis screens, hologram table) → screen-focused zoom into the data graphics while the robot explains. Characters stay on the studio floor in both modes.
 * Mouth = text-derived visemes gated by the voice; gestures anchored to key words; robot says "Dawoud". Voices in this preview are local Kokoro stand-ins.
 */
export const EP41C_FRAMES = TL.frames;
const KEY: Record<string, [string, string, number][]> = {
  l1: [["budget", "openPalm", 26], ["penthouse", "pointUp", 40], ["ten", "explain", 60]],
  l3: [["ten", "countThree", 34], ["spread", "explain", 70]],
  l5: [["thousands", "explain", 44], ["compete", "openPalm", 40]],
  l7: [["own", "pinch", 40], ["replicated", "point", 44]],
  l9: [["bulgari", "pointUp", 44], ["changed", "openPalm", 34]],
  l11: [["record", "presentChart", 60]],
  l13: [["diversified", "explain", 44], ["exceptional", "pinch", 44]],
  l15: [["budget", "openPalm", 26], ["choose", "openPalm", 40]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["different", "present", 50]], l4: [["diversify", "explain", 60], ["cash", "present", 40]], l6: [["location", "present", 50]], l8: [["waterfront", "present", 60]],
  l10: [["four", "point", 50], ["profit", "present", 60]], l12: [["reported", "present", 60]], l14: [["goals", "explain", 70]], l16: [["tell", "present", 60]],
};
const EH = 560, EW = (EH * 400) / 900, FEET = 1655;
const sceneOf = (f: number) => [...TL.scenes].reverse().find((s) => f >= s.start)!;
const Cast: React.FC = () => {
  const f = useCurrentFrame();
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  const last = TL.lines[TL.lines.length - 1];
  let state: State = "idle"; let gesture = "openPalm"; let gT = 0; let look = 0.35; let mouth: any = {};
  if (cur?.who === "D") {
    state = "talking"; look = 0.55; mouth = mouthAt(cur.text, cur.sf, cur.ef, f, TL.lipE[f] ?? 0);
    for (const [w, g, hold] of KEY[cur.id] ?? []) { const wi = wordIndex(cur.text, w); if (wi < 0) continue; const wf = wordFrame(cur.text, cur.sf, cur.ef, wi); const d = f - (wf - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.min(1, d / 8, (hold - d) / 8); } }
  } else if (cur?.who === "A") { state = "listening"; look = 0.95; }
  if (f > last.ef && f <= last.ef + 90) state = "smiling";
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env: 0, look, gesture, gT: Math.max(0, gT), seed: 1 }); Object.assign(p, mouth); p.hy += nod;
  const aLines = TL.lines.filter((l) => l.who === "A");
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => { const wi = Math.max(0, wordIndex(l.text, w)); const a = wordFrame(l.text, l.sf, l.ef, wi) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  const addressed = cur?.who === "A" && /dawoud/i.test(cur.text) && f >= wordFrame(cur.text, cur.sf, cur.ef, Math.max(0, wordIndex(cur.text, "dawoud"))) - 8;
  rp.lookX = cur?.who === "D" || addressed ? -5 : rp.lookX;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 20, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 610, top: FEET - 262 * (270 / 200) }}><Robot2 pose={rp} width={270} shadow /></div>
    </AbsoluteFill>);
};
/** one scene: studio shot until the robot starts presenting, then a screen-focused zoom into the data graphics */
const SceneView: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame(); const s = TL.scenes.find((q) => q.id === id)!; const C = SCENES[id];
  const robot = TL.lines.find((l) => l.scene === id && l.who === "A")!;
  const switchAt = id === "s1" ? 0 : robot.sf - s.start - 4;
  const k = interpolate(f, [switchAt, switchAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {k < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - k, transform: `scale(${1 + k * 0.08})` }}><Studio f={s.start + f} chartA={Math.min(1, f / 90)} chartB={Math.min(1, f / 80)} /></div>}
      {k > 0 && <div style={{ position: "absolute", inset: 0, opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}><Sequence from={switchAt}><C /></Sequence></div>}
    </AbsoluteFill>);
};
export const Ep41C: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {TL.scenes.map((s) => <Sequence key={s.id} from={s.start} durationInFrames={s.len}><SceneView id={s.id} /></Sequence>)}
      <div style={{ position: "absolute", inset: 0 }}><Studio f={f} floorOnly /></div>
      <Cast /><Subs />
      <Audio src={staticFile("audio/ep41-mix.wav")} />
    </AbsoluteFill>);
};
