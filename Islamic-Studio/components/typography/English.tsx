// Permanent bilingual default: English sits directly under the Arabic at about 70% of its size.
import React from "react";

export const BILINGUAL = { ar: 96, en: 66 };

export const English = ({ text, size = BILINGUAL.en, style }: { text: string; size?: number; style?: React.CSSProperties }) => (
  <div dir="ltr" style={{ fontFamily: "'Cairo'", fontWeight: 600, fontSize: size, lineHeight: 1.3, color: "#eeeae0", textAlign: "center", textWrap: "balance", textShadow: "0 2px 6px rgba(2,6,14,0.95), 0 0 24px rgba(2,6,14,0.9)", ...style }}>{text}</div>
);
