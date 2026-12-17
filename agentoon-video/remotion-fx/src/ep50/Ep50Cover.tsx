import React from "react";
import { AbsoluteFill } from "remotion";
import { T } from "../lib4";
import { Shop3D, ACRO } from "./Shop3D";

/** Ep50 Reel / TikTok cover (still). Title sits in the centre 1:1 band so the profile-grid crop keeps it. */
export const Ep50Cover: React.FC = () => {
  const F = T.sans; const keys = Object.keys(ACRO) as (keyof typeof ACRO)[];
  return <AbsoluteFill style={{ background: "linear-gradient(180deg,#F3EEE6 0%,#E7DCC8 100%)" }}>
    <div style={{ position: "absolute", left: 0, top: 130, width: 1080, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: "#4A5568" }}>AGENTOON.AI · STYLE 2</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 215, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 118, lineHeight: 0.98, color: "#101820" }}>
      SEO IS ONLY<br />THE <span style={{ background: "linear-gradient(90deg,#2F6BFF,#E83CC0)", WebkitBackgroundClip: "text", color: "transparent" }}>BEGINNING</span></div>
    <div style={{ position: "absolute", left: 0, top: 560 }}><Shop3D width={1080} height={820} dur={1} a0={0.35} a1={0.35} r0={13} r1={13} h0={6.4} h1={6.4} lit={[1, 1, 1, 1, 1]} walkers pings={false} /></div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 1330, display: "flex", gap: 14, justifyContent: "center" }}>
      {keys.map((k) => <div key={k} style={{ padding: "14px 30px", borderRadius: 44, background: ACRO[k], color: k === "AEO" || k === "SXO" ? "#101820" : "#fff", fontFamily: F, fontWeight: 900, fontSize: 52, boxShadow: `0 10px 30px ${ACRO[k]}66` }}>{k}</div>)}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 52, color: "#101820" }}>5 WAYS TO BE FOUND ONLINE</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1550, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40, color: "#4A5568" }}>@agentoon.ai · Real AI Tools • Skills • Automation</div>
  </AbsoluteFill>;
};
