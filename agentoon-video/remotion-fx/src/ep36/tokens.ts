// EP36 (Style 2) design tokens — "Upgrade Bay": near-black, neon-green activation, Claude terracotta accent, red = inactive.
export const K = { bg: "#05080b", panel: "#0b1218", line: "#1b2a35", white: "#F2F7F5", mut: "#8CA3AE", green: "#32FF8A", red: "#FF4B4B", orange: "#D97757", amber: "#FFB454", cyan: "#4AD6FF" };
export const sans = "Inter, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif";
export const mono = "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace";
export const TOOLS = [
  { n: 1, id: "playwright", name: "PLAYWRIGHT", kind: "MCP SERVER", logo: "ep36/logos/playwright.svg", logoKind: "logo" },
  { n: 2, id: "omniroute", name: "OMNIROUTE", kind: "AI GATEWAY", logo: "ep36/logos/omniroute.svg", logoKind: "logo" },
  { n: 3, id: "headroom", name: "HEADROOM", kind: "CONTEXT LAYER", logo: "ep36/logos/headroom.svg", logoKind: "logo" },
  { n: 4, id: "humanizer", name: "HUMANIZER", kind: "AGENT SKILL", logo: "ep36/logos/blader.png", logoKind: "author" },
  { n: 5, id: "marketing", name: "MARKETING SKILLS", kind: "SKILLS PACK", logo: "ep36/logos/corey.png", logoKind: "author" },
] as const;
