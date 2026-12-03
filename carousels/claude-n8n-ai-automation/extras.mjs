// Bespoke layouts for "Claude × n8n — build AI automations" (slide 1 = poster frame of the intro video).
// Facts: docs.n8n.io "Connect to n8n MCP server" + client examples + tools reference; Claude "Add a connector that isn't in the directory" — see sources.md.
// Every UI mock-up is ILLUSTRATIVE and labelled; Claude mark is a simplified glyph; the n8n logo is the file from the n8n-io/n8n repo (assets/brand-n8n.png).
export default (kit) => {
  const { T, line, arrowhead, esc, fmt, icon, mascot, shell, codeBlock } = kit;
  const mTop = "position:absolute;right:var(--safe-x);top:var(--mascot-top)";
  const hdr = (s, size = 60) => `${mascot(104, s.mood || "happy", mTop)}<div class="kicker"><span class="bar"></span>${esc(s.kicker)}</div>
    <h2 class="h2" style="margin-top:12px;font-size:${size}px;max-width:790px">${fmt(s.title)}</h2>`;
  const note = (tag, text, st = "") => `<div class="watch" style="padding:14px 22px;font-size:30px;${st}"><span class="tag">${esc(tag)}</span><span>${fmt(text)}</span></div>`;
  const chip = (t, cls = "") => `<span class="pill ${cls}" style="font-size:30px;padding:8px 16px;white-space:nowrap">${esc(t)}</span>`;
  const demo = (t = "Illustrative layout, not a screenshot") => `<span class="n8-demo src">${esc(t)}</span>`;
  const spark = (s = 56) => `<svg width="${s}" height="${s}" viewBox="-50 -50 100 100" data-decor>${Array.from({ length: 12 }, (_, i) => `<rect x="-5" y="${i % 2 ? -30 : -42}" width="10" height="${i % 2 ? 22 : 34}" rx="5" fill="#E8613A" transform="rotate(${i * 30})"/>`).join("")}</svg>`;
  const n8 = (h = 40) => `<span class="n8-logo" data-decor><img src="assets/media/brand-n8n.png" alt="n8n logo" style="height:${h}px;display:block"></span>`;

  const layouts = {
    poster(s, ctx) {
      return shell(ctx, s, `<img src="assets/media/poster.png" alt="Intro video poster frame" data-decor style="position:absolute;left:0;top:0;width:1080px;height:1350px;z-index:0">`);
    },

    /* 02 big idea */
    bigidea(s, ctx) {
      const role = (g, name, items, c) => `<div class="n8-role"><div class="n8-rh">${g}<span class="n8-rn src">${name}</span></div>${items.map((i) => `<div class="n8-ri">${esc(i)}</div>`).join("")}</div>`;
      const steps = [["USER PROMPT", "You describe the goal"], ["CLAUDE", "Plans and drafts the workflow"], ["AUTHORIZED N8N INTEGRATION", "Only what you approve"], ["WORKFLOW", "Built in your n8n instance"], ["TEST", "You review the result"]];
      return shell(ctx, s, `${hdr(s, 58)}
        <div class="row" style="gap:12px;margin-top:14px;align-items:stretch;flex-wrap:nowrap">
          ${role(spark(46), "Claude", ["Understands the goal", "Drafts and explains"], "")}
          ${role(n8(34), "n8n", ["Runs the workflow", "Connects your apps"], "")}</div>
        <div style="margin-top:12px">${steps.map((st, i) => `<div class="n8-st ${i === 2 ? "hot" : ""}"><span class="n8-sn">${i + 1}</span><div><div class="n8-sl src">${st[0]}</div><div class="n8-sd">${esc(st[1])}</div></div></div>${i < 4 ? `<div class="n8-ar" data-decor>▼</div>` : ""}`).join("")}</div>
        <div class="grow"></div>${note("Important", "Claude can only change a real n8n instance through an integration you authorize yourself.")}`);
    },

    /* 03 set up Claude */
    openclaude(s, ctx) {
      const opt = (t, d) => `<div class="n8-opt">${spark(40)}<div><div class="n8-ot">${esc(t)}</div><div class="n8-od">${esc(d)}</div></div></div>`;
      return shell(ctx, s, `${hdr(s)}
        <p class="body" style="margin-top:8px;font-size:32px;color:var(--muted);max-width:800px">Pick where you will work. n8n lists all three as supported clients.</p>
        <div style="margin-top:12px">${opt("Claude on the web", "claude.ai in your browser")}${opt("Claude Desktop", "The desktop app")}${opt("Claude Code", "Terminal-based coding agent")}</div>
        <div class="n8-win" style="margin-top:14px"><div class="n8-wh"><i></i><i></i><i></i>${demo()}</div>
          <div class="n8-wb">${spark(44)}<div class="n8-comp src">Ask Claude to design an n8n workflow…</div></div></div>
        <div class="grow"></div>${note("Check", "Sign in, then check your plan: custom connectors are on Free (one), Pro, Max, Team and Enterprise. Menu names can vary by product.")}`);
    },

    /* 04 create project */
    createproject(s, ctx) {
      return shell(ctx, s, `${hdr(s)}
        <div class="n8-win dk" style="margin-top:14px"><div class="n8-wh"><i></i><i></i><i></i>${demo()}</div>
          <div class="n8-wb col"><div class="n8-lbl src">Open Projects → Create project</div>
            <div class="n8-fld"><span class="n8-fl src">Name</span><span class="n8-fv">n8n Automation Architect</span></div>
            <div class="n8-fld"><span class="n8-fl src">Description</span><span class="n8-fv">Designs, builds and tests reliable n8n workflows.</span></div></div></div>
        <div class="label" style="margin-top:14px;color:var(--accent-t)">Why a dedicated project helps</div>
        ${["One place for instructions and reference files", "Every chat starts with the same rules", "Keeps automation work apart from other chats"].map((x) => `<div class="n8-b"><span class="n8-bd" data-decor></span>${esc(x)}</div>`).join("")}
        <div class="grow"></div>${note("Plan note", "Projects availability and labels depend on your Claude plan and app version.")}`);
    },

    /* 05 instructions */
    instructions(s, ctx) {
      return shell(ctx, s, `${hdr(s, 58)}
        <div class="n8-win" style="margin-top:14px"><div class="n8-wh"><i></i><i></i><i></i>${demo("Illustrative project-settings panel")}</div>
          <div class="n8-wb col"><div class="n8-lbl src">Project instructions</div>
            <div class="n8-ins">You are an n8n automation architect. Design reliable, maintainable workflows using supported n8n nodes. Confirm node versions, explain credentials and dependencies, include error handling, and provide a testing plan. Never invent integrations or claim an untested workflow is working.</div></div></div>
        <div class="row" style="gap:10px;margin-top:14px;flex-wrap:wrap">${["Supported nodes only", "Credentials explained", "Error handling", "Testing plan"].map((c) => chip(c, "solid")).join("")}</div>
        <div class="grow"></div>${note("Copy it", "Paste this text into your project's instructions, then adjust it to your own standards.")}`);
    },

    /* 06 reference files */
    refs(s, ctx) {
      const f = (ic, t, d) => `<div class="n8-file"><span class="n8-fi">${icon(ic, 'style="width:34px;height:34px"')}</span><div><div class="n8-ft">${esc(t)}</div><div class="n8-fd">${esc(d)}</div></div></div>`;
      return shell(ctx, s, `${hdr(s)}
        <div style="margin-top:12px">
          ${f("file", "n8n documentation", "Pages you rely on")}${f("layers", "Supported node references", "Names, parameters, versions")}${f("code", "Workflow JSON examples", "Patterns you already trust")}${f("shield", "API docs and internal requirements", "Your rules, your systems")}</div>
        <div class="n8-tip"><span class="label" style="color:var(--accent-t)">Handy, verified</span><div class="n8-tt">Add <code>.md</code> to a docs.n8n.io page URL to get the same page as Markdown.</div></div>
        <div class="grow"></div>${note("Stay current", "Uploaded files are a snapshot. Re-upload when the docs change, and never assume they are up to date.")}`);
    },

    /* 07 connect */
    connect(s, ctx) {
      const st = (n, who, t, d) => `<div class="n8-cs"><span class="n8-sn">${n}</span><div><div class="n8-sl src">${who}</div><div class="n8-ct">${fmt(t)}</div>${d ? `<div class="n8-cd">${fmt(d)}</div>` : ""}</div></div>`;
      return shell(ctx, s, `${hdr(s, 58)}
        <div style="margin-top:46px">
          ${st(1, "IN N8N · OWNER OR ADMIN", "*Settings > Instance-level MCP* → *Enable MCP access*", "")}
          ${st(2, "IN N8N", "*Connect* → copy the *Server URL*", "It ends in `/mcp-server/http`.")}
          ${st(3, "IN CLAUDE", "*Settings > Connectors* → *Add custom connector*", "Paste the URL. Menu names can vary.")}
          ${st(4, "IN N8N", "Approve access when Claude redirects you", "OAuth is recommended. No secret in chat.")}
          ${st(5, "VERIFY", "Ask Claude to search your workflows", "")}</div>
        <div class="grow"></div>${note("Limits", "Needs n8n 2.33+ for this dialog. Claude connects from the cloud, so your n8n must be reachable. Workflows are opt-in.")}`);
    },

    /* 08 prompt */
    promptchat(s, ctx) {
      return shell(ctx, s, `${hdr(s, 58)}
        <div class="n8-chat" style="margin-top:34px"><div class="n8-wh"><i></i><i></i><i></i>${demo()}</div>
          <div class="n8-user">Build an n8n workflow that receives a website contact form submission through a webhook, validates the required fields, stores the lead in Google Sheets, and sends a notification email. Include error handling, duplicate prevention, credential placeholders, and a testing checklist. Do not activate it until I approve.</div>
          <div class="n8-ai">${spark(36)}<div><div class="n8-ah src">Claude · example reply outline</div>${["Proposed nodes and flow", "Credentials you must connect", "Error and duplicate handling", "Test checklist", "Waiting for your approval"].map((x) => `<div class="n8-ai-i">${esc(x)}</div>`).join("")}</div></div></div>
        <div class="grow"></div>${note("Tip", "Name the trigger, the apps, the checks and the approval rule. Specific prompts give reviewable plans.")}`);
    },

    /* 09 build + test */
    buildtest(s, ctx) {
      const nd = (x, y, name, sub) => `<g><rect x="${x}" y="${y}" width="164" height="88" rx="16" fill="var(--card)" stroke="var(--accent-t)" stroke-width="2.5" stroke-dasharray="7 5"/>${T(x + 82, y + 40, name, { a: "middle", f: "sans", w: 800, s: 28, c: "var(--fg)" })}${T(x + 82, y + 72, sub, { a: "middle", f: "sans", w: 600, s: 28, c: "var(--muted)" })}</g>`;
      const svg = `<svg viewBox="0 0 936 250" width="936" height="250">${arrowhead}
        ${nd(0, 10, "Webhook", "Trigger")}${nd(194, 10, "Validate", "Data")}${nd(388, 10, "Check", "Duplicate")}${nd(582, 10, "Google", "Sheets")}${nd(772, 10, "Email", "Notify")}
        ${line(164, 54, 194, 54)}${line(358, 54, 388, 54)}${line(552, 54, 582, 54)}${line(746, 54, 772, 54)}
        <rect x="0" y="130" width="22" height="22" rx="6" fill="none" stroke="var(--accent-t)" stroke-width="3" stroke-dasharray="5 4"/>${T(34, 148, "PROPOSED: drafted, not yet run", { f: "sans", w: 700, s: 28, c: "var(--fg)" })}
        <rect x="0" y="176" width="22" height="22" rx="6" fill="#2FE3B2"/>${T(34, 194, "TESTED: you inspected a real execution", { f: "sans", w: 700, s: 28, c: "var(--fg)" })}
        ${T(0, 236, "Illustrative layout, not a screenshot", { f: "mono", w: 700, s: 28, c: "var(--muted)" })}</svg>`;
      const row = (n, t, ok) => `<div class="n8-ps"><span class="n8-sn ${ok ? "ok" : ""}">${n}</span><span class="n8-pt">${esc(t)}</span></div>`;
      return shell(ctx, s, `${hdr(s, 58)}
        <div style="margin-top:10px">${svg}</div>
        <div class="n8-pg" style="margin-top:22px">${row(1, "Claude generates the workflow")}${row(2, "You review node settings")}${row(3, "Connect credentials in n8n")}${row(4, "Run a test, then inspect outputs")}${row(5, "Fix errors, test again")}${row(6, "Activate only after approval", true)}</div>
        <div class="grow"></div>${note("Honest", "A workflow is only “working” after a test you inspected. n8n can test with pinned data first.")}`);
    },

    /* 10 final */
    finale(s, ctx) {
      const pts = ["Create a Claude project", "Add instructions", "Supply documentation", "Connect n8n", "Describe the workflow", "Review and test", "Activate after approval"];
      return shell(ctx, s, `${hdr(s, 56)}
        <div class="n8-wfrow" data-decor>${n8(36)}<span class="n8-chain src">Webhook → AI → Sheets → Email</span></div>
        <div class="n8-pts">${pts.map((p, i) => `<div class="n8-pt2"><span class="n8-sn">${i + 1}</span><span>${esc(p)}</span></div>`).join("")}</div>
        <div class="row center" style="gap:10px;margin-top:14px;flex-wrap:nowrap"><span class="pill solid" style="font-size:30px;padding:12px 20px;white-space:nowrap">SAVE THIS TUTORIAL</span><span class="pill" style="font-size:30px;padding:12px 20px;white-space:nowrap">FOLLOW @AGENTOON.AI</span></div>`);
    },
  };

  const css = `
.n8-demo{background:#FFC83D;color:#0C1020!important;border-radius:999px;padding:4px 12px;font-weight:700;text-transform:none;margin-left:auto}
.n8-logo{display:inline-flex;background:#F5F0E6;border-radius:10px;padding:5px 10px}
.n8-role{flex:1;background:var(--card);border:2px solid var(--line);border-radius:22px;padding:14px 18px}
.n8-rh{display:flex;align-items:center;gap:12px}.n8-rn{font-weight:800;font-size:34px!important;color:var(--fg)}
.n8-ri{font:600 30px/1.2 var(--sans);margin-top:8px}
.n8-st{display:flex;gap:16px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:4px 16px}
.n8-st.hot{border-color:var(--accent-t);border-width:3px}
.n8-sn{width:46px;height:46px;border-radius:50%;background:var(--accent);color:var(--on-accent);font:800 30px/46px var(--sans);text-align:center;flex:none}.n8-sn.ok{background:#2FE3B2;color:#0C1020}
.n8-sl{font-weight:800;color:var(--accent-t)!important;letter-spacing:.04em}.n8-sd,.n8-cd{font:500 30px/1.15 var(--sans)}
.n8-ar{text-align:center;font:700 30px/16px var(--sans);color:var(--accent-t)}
.n8-opt{display:flex;gap:16px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:10px 18px;margin-top:10px}
.n8-ot{font:800 32px/1.1 var(--sans)}.n8-od{font:500 30px/1.15 var(--sans);color:var(--muted)}
.n8-win{background:#0F1424;border-radius:22px;overflow:hidden;box-shadow:0 26px 50px -18px rgba(0,0,0,.5),0 0 0 2px rgba(255,255,255,.12);color:#E8EAF4}
.n8-wh{display:flex;gap:8px;align-items:center;padding:12px 18px;background:#1B2136}.n8-wh i{width:13px;height:13px;border-radius:50%;background:#FF6A3D}.n8-wh i:nth-child(2){background:#FFC83D}.n8-wh i:nth-child(3){background:#2FE3B2}
.n8-wb{display:flex;gap:14px;align-items:center;padding:20px 22px}.n8-wb.col{flex-direction:column;align-items:stretch;gap:10px}
.n8-comp{flex:1;background:#1B2136;border-radius:14px;padding:16px 18px;color:#B9C0DA;font-size:28px!important}
.n8-lbl{color:#9DB8FF;font-weight:700}
.n8-fld{background:#1B2136;border-radius:14px;padding:10px 16px}.n8-fl{color:#9DB8FF;font-weight:700;display:block}.n8-fv{font:700 31px/1.25 var(--sans);color:#F4F1EA}
.n8-b{display:flex;gap:14px;align-items:center;font:600 32px/1.25 var(--sans);margin-top:16px}.n8-bd{width:16px;height:16px;border-radius:50%;background:var(--accent);flex:none}
.n8-ins{font:500 31px/1.32 var(--sans);color:#F4F1EA;background:#1B2136;border-radius:14px;padding:16px 18px}
.n8-file{display:flex;gap:16px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:12px 18px;margin-top:10px}
.n8-fi{width:54px;height:54px;border-radius:14px;background:var(--accent);color:var(--on-accent);display:inline-flex;align-items:center;justify-content:center;flex:none}
.n8-ft{font:800 32px/1.1 var(--sans)}.n8-fd{font:500 30px/1.15 var(--sans);color:var(--muted)}
.n8-tip{margin-top:14px;background:var(--card);border:3px solid var(--accent-t);border-radius:18px;padding:12px 18px}.n8-tt{font:600 32px/1.25 var(--sans);margin-top:6px}.n8-tt code{font-family:var(--mono);color:var(--accent-t)}
.n8-cs{display:flex;gap:16px;align-items:flex-start;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:10px 16px;margin-top:8px}.n8-cs .n8-sn{margin-top:4px}
.n8-ct{font:600 31px/1.2 var(--sans)}.n8-ct b{font-weight:800}
.n8-chat{background:#0F1424;border-radius:22px;overflow:hidden;box-shadow:0 26px 50px -18px rgba(0,0,0,.5),0 0 0 2px rgba(255,255,255,.12);color:#E8EAF4}
.n8-user{margin:16px 18px 0 60px;background:#FF6A3D;color:#0C1020;border-radius:20px 20px 4px 20px;padding:14px 18px;font:600 30px/1.28 var(--sans)}
.n8-ai{display:flex;gap:12px;margin:14px 18px 18px;background:#1B2136;border-radius:20px;padding:14px 16px}
.n8-ah{color:#9DB8FF;font-weight:700}.n8-ai-i{font:600 30px/1.3 var(--sans);color:#F4F1EA}
.n8-pg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.n8-ps{display:flex;gap:12px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:8px 12px}.n8-pt{font:700 30px/1.15 var(--sans)}
.n8-wfrow{display:flex;align-items:center;gap:14px;margin-top:18px}.n8-chain{color:var(--muted);font-weight:700}
.n8-pts{margin-top:10px}.n8-pt2{display:flex;gap:16px;align-items:center;font:700 34px/1.1 var(--sans);background:var(--card);border:2px solid var(--line);border-radius:18px;padding:15px 18px;margin-top:11px}
`;
  return { layouts, css };
};
