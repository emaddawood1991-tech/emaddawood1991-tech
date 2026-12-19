import React from "react";
import { AbsoluteFill } from "remotion";
import { Robot2, NEUTRAL2, Pose2 } from "../fx/RobotRig2";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState } from "../style4/dawoud/dawoudPose";
import { CharacterOutline } from "../fx/outline";

/** Internal verification frame (not an episode): both characters, standing and walking, on a dark and a light background,
 *  outline OFF (top) vs ON (bottom). Proves visibility and that the outline follows pose changes. */
const walk: Pose2 = { ...NEUTRAL2, legL: 24, legR: -24, footR: 6, armL: 25, armR: -25 };
const Cell: React.FC<{ light: boolean; on: boolean; label: string }> = ({ light, on, label }) => (
  <div style={{ position: "relative", width: 540, height: 960, background: light ? "#eef1f5" : "#0b0e13", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 14, top: 12, fontFamily: "monospace", fontSize: 22, fontWeight: 700, color: light ? "#222" : "#cfe3ea" }}>{label}</div>
    <CharacterOutline mode={light ? "light" : "dark"} on={on}>
      <div style={{ position: "absolute", left: 20, top: 120, width: 200, height: 430 }}><Dawoud p={dawoudState("idle", 20, { look: 0.5, seed: 1 })} style={{ width: 200, height: 430 }} /></div>
      <div style={{ position: "absolute", left: 20, top: 540, width: 200, height: 430 }}><Dawoud p={dawoudState("walking", 24)} style={{ width: 200, height: 430 }} /></div>
      <div style={{ position: "absolute", left: 270, top: 150 }}><Robot2 pose={NEUTRAL2} width={235} shadow /></div>
      <div style={{ position: "absolute", left: 270, top: 560 }}><Robot2 pose={walk} width={235} shadow /></div>
    </CharacterOutline>
  </div>
);
export const OutlineTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ display: "flex", flexWrap: "wrap", width: 1080 }}>
      <Cell light={false} on={false} label="DARK · outline OFF" /><Cell light on={false} label="LIGHT · outline OFF" />
      <Cell light={false} on label="DARK · outline ON (soft gold)" /><Cell light on label="LIGHT · outline ON (darker)" />
    </div>
  </AbsoluteFill>
);
