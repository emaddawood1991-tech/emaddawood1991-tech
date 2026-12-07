import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Robot2, NEUTRAL2, Pose2 } from "../fx/RobotRig2";
import { K, sans, TOOLS } from "./tokens";

const Module: React.FC<{ i: number; x: number; y: number; w: number; z: number; rot?: number }> = ({ i, x, y, w, z, rot = 0 }) => {
  const t = TOOLS[i];
  return (<div style={{ position: "absolute", left: x, top: y, width: w, zIndex: z, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", left: "8%", right: "8%", top: "55%", bottom: "-4%", borderRadius: "50%", background: `radial-gradient(ellipse, ${K.green}55, transparent 70%)`, filter: "blur(22px)" }} />
    <Img src={staticFile(`ep36/modules/mod${i + 1}_green.png`)} style={{ width: w, display: "block", filter: `drop-shadow(0 0 26px ${K.green}66)` }} />
    <div style={{ position: "absolute", left: "50%", top: "34%", width: w * 0.22, height: w * 0.22, marginLeft: -w * 0.11, borderRadius: t.logoKind === "author" ? "50%" : 18, background: "#fff", boxShadow: `0 0 24px ${K.green}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${K.green}` }}>
      <Img src={staticFile(t.logo)} style={{ width: "86%", height: "86%", objectFit: "contain" }} /></div>
    <div style={{ position: "absolute", left: "-6%", right: "-6%", top: "86%", textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: w * 0.062, lineHeight: 1.1, color: K.white, letterSpacing: 1, textShadow: "0 3px 0 rgba(0,0,0,.7)" }}><span style={{ color: K.green }}>{String(t.n).padStart(2, "0")}</span><br />{t.name}</div>
  </div>);
};

export const Ep36Cover: React.FC = () => {
  const pose: Pose2 = { ...NEUTRAL2, mouth: "big", happy: true, armR: -86, extR: 1.2, armL: 28, head: 4, lookX: -6 } as Pose2;
  return (<AbsoluteFill style={{ background: K.bg, fontFamily: sans }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${K.line}55 1px, transparent 1px), linear-gradient(90deg, ${K.line}55 1px, transparent 1px)`, backgroundSize: "70px 70px", maskImage: "linear-gradient(180deg, transparent 20%, #000 55%, #000 100%)" }} />
    <div style={{ position: "absolute", left: -200, top: 560, width: 1500, height: 900, background: `radial-gradient(ellipse at 50% 50%, ${K.green}30, transparent 62%)` }} />
    <div style={{ position: "absolute", left: 600, top: 1150, width: 700, height: 600, background: `radial-gradient(ellipse, ${K.orange}33, transparent 65%)` }} />
    <div style={{ position: "absolute", left: 44, top: 64, fontWeight: 900, fontSize: 38, color: K.white, letterSpacing: 4 }}>AGENTOON<span style={{ color: K.green }}>.AI</span></div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 150, textAlign: "center", fontWeight: 900, color: K.white }}>
      <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: 1, textShadow: "0 8px 0 rgba(0,0,0,.55)" }}>5 CLAUDE CODE</div>
      <div style={{ fontSize: 176, lineHeight: 0.98, color: K.green, letterSpacing: 2, textShadow: `0 0 60px ${K.green}77, 0 10px 0 rgba(0,0,0,.55)` }}>UPGRADES</div>
      <div style={{ display: "inline-block", marginTop: 26, padding: "10px 30px", borderRadius: 14, background: K.orange, color: "#1a0d07", fontSize: 54, letterSpacing: 3 }}>INSTALL THESE TOOLS</div></div>
    {/* five glowing modules in an arc: outer back, centre front */}
    <Module i={0} x={-8} y={860} w={330} z={3} rot={-2} /><Module i={4} x={758} y={860} w={330} z={3} rot={2} />
    <Module i={1} x={178} y={820} w={340} z={4} rot={-1} /><Module i={3} x={562} y={820} w={340} z={4} rot={1} />
    <Module i={2} x={370} y={780} w={350} z={5} />
    {/* characters */}
    <div style={{ position: "absolute", left: 30, top: 1330, zIndex: 10 }}><Robot2 pose={pose} width={380} shadow rim /></div>
    <Img src={staticFile("ep34/claude/POINT_none/012.png")} style={{ position: "absolute", left: 660, top: 1400, width: 380, zIndex: 11 }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 86, textAlign: "center", fontWeight: 900, fontSize: 36, color: K.white, letterSpacing: 5, zIndex: 20 }}>AGENTOON.AI</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, textAlign: "center", fontWeight: 700, fontSize: 16, color: "rgba(242,247,245,.6)", zIndex: 20 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>);
};
