// Bespoke layouts for "Claude Content Skills — build your AI content team" (slides 2–9; slide 1 is the intro video poster).
// Facts: Ootto-AI/claude-content-skills (README, install.sh, SKILL.md files) — see sources.md.
// Every example (captions, calendar, covers, search) is ILLUSTRATIVE and labelled; platform marks are simplified glyphs.
export default (kit) => {
  const { T, line, arrowhead, esc, fmt, icon, mascot, shell, codeBlock } = kit;
  const mTop = "position:absolute;right:var(--safe-x);top:var(--mascot-top)";
  const hdr = (s, mood, size = 62) => `${mascot(104, mood || "happy", mTop)}<div class="kicker"><span class="bar"></span>${esc(s.kicker)}</div>
    <h2 class="h2" style="margin-top:12px;font-size:${size}px;max-width:790px">${fmt(s.title)}</h2>`;
  const note = (tag, text, st = "") => `<div class="watch" style="padding:14px 22px;font-size:30px;${st}"><span class="tag">${esc(tag)}</span><span>${fmt(text)}</span></div>`;
  const chip = (t, cls = "") => `<span class="pill ${cls}" style="font-size:30px;padding:8px 16px;white-space:nowrap">${esc(t)}</span>`;

  /* simplified platform marks */
  const ig = (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><defs><linearGradient id="gi${s}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".4" stop-color="#FA7E1E"/><stop offset=".7" stop-color="#D62976"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="3" y="3" width="42" height="42" rx="12" fill="url(#gi${s})"/><rect x="11" y="11" width="26" height="26" rx="8" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="24" cy="24" r="6.5" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="33" cy="15" r="2.2" fill="#fff"/></svg>`;
  const tt = (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="12" fill="#0b0b10"/><path d="M26 12v17.500a5.500 5.500 0 1 1-5.500-5.500" fill="none" stroke="#25F4EE" stroke-width="4.200" stroke-linecap="round" transform="translate(-1.800 1.200)"/><path d="M26 12v17.500a5.500 5.500 0 1 1-5.500-5.500" fill="none" stroke="#FE2C55" stroke-width="4.200" stroke-linecap="round" transform="translate(1.800 -1.200)"/><path d="M26 12v17.500a5.500 5.500 0 1 1-5.500-5.500M26 12c.6 4.500 3.600 7.200 8.500 7.600" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
  const yt = (s = 44) => `<svg width="${s}" height="${Math.round(s * 0.72)}" viewBox="0 0 56 40"><rect x="1" y="1" width="54" height="38" rx="11" fill="#FF0033"/><path d="M22 11l16 9-16 9z" fill="#fff"/></svg>`;
  const gsvg = (fn, x, y, sz) => `<g transform="translate(${x} ${y})">${fn(sz).replace(/^<svg /, `<svg x="0" y="0" `)}</g>`;

  const layouts = {
    /* 1 · intro video poster (the real slide 1 is 01-intro-video.mp4) */
    poster(s, ctx) {
      return shell(ctx, s, `<img src="assets/media/poster.png" alt="Intro video poster frame" data-decor style="position:absolute;left:0;top:0;width:1080px;height:1350px;z-index:0">`);
    },

    /* 2 · install */
    install(s, ctx) {
      return shell(ctx, s, `${hdr(s, s.mood)}
        ${codeBlock(s.code, { dots: true, style: "margin-top:16px;padding:18px 24px;flex:none;font-size:32px" })}
        <div class="row" style="gap:10px;margin-top:14px;flex-wrap:nowrap">${s.chips.map((c) => chip(c, "")).join("")}</div>
        <div class="row center" style="margin-top:12px"><span class="pill solid" style="font-size:30px;padding:12px 18px;white-space:nowrap">${esc(s.repo)}</span></div>
        <div class="grow"></div>${note("Good to know", s.watch)}`);
    },

    /* 3 · reformatter */
    reformatter(s, ctx) {
      const card = (y, g, name, l1, l2, hot) => `<rect x="360" y="${y}" width="576" height="132" rx="22" fill="var(--card)" stroke="${hot ? "var(--accent-t)" : "var(--line)"}" stroke-width="${hot ? 3 : 2}"/>${gsvg(g, 384, y + 20, 48)}${T(450, y + 52, name, { f: "sans", w: 800, s: 30, c: "var(--fg)" })}${T(384, y + 92, l1, { f: "sans", w: 600, s: 28, c: "var(--fg)" })}${T(384, y + 122, l2, { f: "sans", w: 600, s: 28, c: "var(--muted)" })}`;
      const svg = `<svg viewBox="0 0 936 492" width="936" height="492">${arrowhead}
        <rect x="0" y="130" width="280" height="232" rx="26" fill="#FF7A52"/>
        ${T(140, 186, "Your reel", { a: "middle", f: "sans", w: 800, s: 34, c: "#0C1020" })}
        <rect x="26" y="212" width="228" height="14" rx="7" fill="rgba(12,16,32,.55)"/><rect x="26" y="240" width="170" height="14" rx="7" fill="rgba(12,16,32,.4)"/><rect x="26" y="268" width="200" height="14" rx="7" fill="rgba(12,16,32,.4)"/>
        ${T(140, 336, "hook · script · CTA", { a: "middle", f: "sans", w: 700, s: 28, c: "#0C1020" })}
        ${line(290, 200, 350, 66)}${line(290, 246, 350, 246)}${line(290, 292, 350, 426)}
        ${card(0, ig, "Instagram", "Your original", "Hook + CTA kept", false)}
        ${card(180, tt, "TikTok", "Tension-first hook", "On-screen text refit", true)}
        ${card(360, yt, "YouTube Shorts", "Answer-first hook", "Title, description, tags", true)}</svg>`;
      return shell(ctx, s, `${hdr(s, s.mood)}
        <p class="body" style="margin-top:8px;font-size:32px;color:var(--muted);max-width:790px">${fmt(s.lede)}</p>
        <div style="margin-top:14px">${svg}</div>
        <div class="row" style="gap:10px;margin-top:10px;flex-wrap:nowrap">${chip(s.skill, "solid")}</div>
        <div class="grow"></div>${note("Check", s.watch)}`);
    },

    /* 4 · captions: post editor mock */
    captions(s, ctx) {
      const tier = (l, tags, c) => `<div class="tr"><span class="tl src" style="background:${c}">${l}</span><span class="tg src">${tags}</span></div>`;
      return shell(ctx, s, `${hdr(s, s.mood)}
        <div class="ed" style="margin-top:14px">
          <div class="edh"><span class="src">New reel · illustrative</span><span class="edb src">Share</span></div>
          <div class="edm"><div class="edt"><div class="edp">▶</div></div>
            <div class="edc"><div class="src" style="color:#9AA3C7">Write a caption…</div>
              <div class="edx">Stop staring at a blank caption.</div>
              <div class="edx s">Paste your reel idea. Claude drafts the hook, the value lines and one clear CTA.</div></div></div></div>
        <div class="cg3" style="margin-top:12px">
          <div class="cc3"><div class="label" style="color:var(--accent-t)">Hashtags · 12–15, tiered</div>${tier("BROAD", "#ai #content", "#FF9A78")}${tier("MID", "#aitools #reels", "#2FE3B2")}${tier("NICHE", "#aicaptions", "#9DB8FF")}</div>
          <div class="cc3"><div class="label" style="color:var(--accent-t)">First comment</div><div class="cx">Hashtags + a question: “Which skill would you try first?”</div></div>
          <div class="cc3"><div class="label" style="color:var(--accent-t)">Alt text</div><div class="cx">One accessible description of the video.</div></div></div>
        <div class="grow"></div>${note("Skill", s.watch)}`);
    },

    /* 5 · keyword research dashboard */
    keywords(s, ctx) {
      const bar = (l, a, b, w, c) => `<div class="br"><span class="bl src">${l}</span><span class="bt"><i style="width:${w}%;background:${c}"></i></span><span class="bn src">${a}–${b}</span></div>`;
      return shell(ctx, s, `${hdr(s, s.mood)}
        <div class="sb" style="margin-top:14px"><span class="sbi">${icon("spark", 'style="width:36px;height:36px"')}</span><span class="sbt">how to write captions with AI</span><span class="sbc src">Example query</span></div>
        <div class="row" style="gap:12px;margin-top:12px;align-items:stretch;flex-wrap:nowrap">
          <div class="kp" style="flex:1.05"><div class="label" style="color:var(--accent-t)">What it builds</div>
            <div class="ki">Caption keywords</div><div class="ki">Spoken keyword</div><div class="ki">Core + rotating hashtags</div><div class="ki">Tags to avoid</div></div>
          <div class="kp" style="flex:1"><div class="label" style="color:var(--accent-t)">Hashtag mix</div>
            ${bar("Broad", 2, 3, 38, "#FF7A52")}${bar("Mid", 5, 7, 88, "#2FE3B2")}${bar("Niche", 5, 8, 100, "#6FA8FF")}</div></div>
        <div class="kp" style="margin-top:12px"><div class="label" style="color:var(--accent-t)">Where discovery happens (per the skill)</div><div class="ki">Captions are indexed: lead with the phrase.</div><div class="ki">Transcripts are indexed: say it out loud.</div></div>
        <div class="grow"></div>${note("Honest", s.watch)}`);
    },

    /* 6 · cover concepts */
    covers(s, ctx) {
      const cv = (cls, t1, t2) => `<div class="cvr ${cls}" data-decor><div class="sz t"></div><div class="sz b"></div><div class="cvt">${t1}</div><div class="cvs">${t2}</div></div>`;
      const mini = (cls, t1) => `<div class="mn ${cls}">${t1}</div>`;
      return shell(ctx, s, `${hdr(s, s.mood, 56)}
        <div class="row" style="gap:14px;margin-top:14px;flex-wrap:nowrap">${cv("c1", "STOP<br>GUESSING", "Bold type")}${cv("c2", "3 SKILLS.<br>1 INSTALL.", "Subject + contrast")}${cv("c3", "AI WRITES<br>MY CAPTIONS", "Split color")}</div>
        <div class="row" style="gap:8px;margin-top:20px;flex-wrap:wrap">${["Headline","Subject","Contrast","Mobile readability","Safe area"].map((c) => chip(c)).join("")}</div>
        <div class="grow"></div>${note("Illustrative", s.watch)}`);
    },

    /* 7 · scheduler */
    scheduler(s, ctx) {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const hot = { "0-1": "a", "1-2": "t", "2-1": "a", "3-2": "t", "4-1": "a", "5-0": "t", "6-2": "a" };
      const rows = ["AM", "Noon", "PM"];
      let cells = `<div></div>${days.map((d) => `<div class="dh src">${d}</div>`).join("")}`;
      rows.forEach((r, ri) => { cells += `<div class="rh src">${r}</div>` + days.map((d, di) => { const k = `${di}-${ri}`; return `<div class="cl src ${hot[k] || ""}">${hot[k] === "a" ? "★" : hot[k] === "t" ? "T" : ""}</div>`; }).join(""); });
      return shell(ctx, s, `${hdr(s, s.mood)}
        <div class="row" style="gap:12px;margin-top:14px;flex-wrap:nowrap;align-items:stretch">
          <div class="kp" style="flex:1"><div class="label" style="color:var(--accent-t)">You supply</div><div class="ki">Audience + timezone</div><div class="ki">Your activity insights</div><div class="ki">Posts per day</div></div>
          <div style="align-self:center;color:var(--accent-t)">${icon("arrow", 'style="width:44px;height:44px"')}</div>
          <div class="kp" style="flex:1"><div class="label" style="color:var(--accent-t)">You get</div><div class="ki">Time slots</div><div class="ki">Weekly cadence</div><div class="ki">A test plan</div></div></div>
        <div class="calw" style="margin-top:12px"><div class="calt2"><span class="label" style="color:var(--accent-t)">Weekly plan</span><span class="exb src">Example data</span></div><div class="calg">${cells}</div>
          <div class="row" style="gap:16px;margin-top:8px"><span class="lg src"><i class="a"></i> strongest piece</span><span class="lg src"><i class="t"></i> test slot</span></div></div>
        <div class="grow"></div>${note("No live data", s.watch)}`);
    },

    /* 8 · distribution */
    distribution(s, ctx) {
      const st = (n, t, d) => `<div class="ds"><span class="dn">${n}</span><div><div class="dt">${esc(t)}</div><div class="dd">${esc(d)}</div></div></div>`;
      const role = (g, n, r) => `<div class="rl">${g}<div><div class="rn src">${n}</div><div class="rr src">${r}</div></div></div>`;
      return shell(ctx, s, `${hdr(s, s.mood, 56)}
        <div style="margin-top:12px">${s.steps.map((x, i) => st(i + 1, x[0], x[1])).join("")}</div>
        <div class="label" style="margin-top:12px;color:var(--accent-t)">Example roles (illustrative)</div>
        <div class="row" style="gap:10px;margin-top:8px;flex-wrap:nowrap;align-items:stretch">${role(ig(40), "Instagram", "Saves + shares")}${role(tt(40), "TikTok", "Discovery")}${role(yt(46), "YouTube", "Search + retention")}</div>
        <div class="grow"></div>${note("Not auto-posting", s.watch)}`);
    },

    /* 9 · final grid + CTA */
    finale(s, ctx) {
      const card = (c) => `<div class="fk"><span class="fki">${icon(c.icon, 'style="width:34px;height:34px"')}</span><div class="fkn src">${esc(c.n)}</div><div class="fkd">${esc(c.d)}</div></div>`;
      return shell(ctx, s, `${hdr(s, s.mood, 60)}
        <div class="fg">${s.cards.map(card).join("")}</div>
        <div class="row center" style="margin-top:12px"><span class="pill solid" style="font-size:30px;padding:12px 18px;white-space:nowrap">${esc(s.repo)}</span></div>
        <div class="row center" style="gap:10px;margin-top:10px;flex-wrap:nowrap"><span class="pill solid" style="font-size:30px;padding:12px 20px;white-space:nowrap">${esc(s.cta[0])}</span><span class="pill" style="font-size:30px;padding:12px 20px;white-space:nowrap">${esc(s.cta[1])}</span></div>
        <div class="grow"></div><div class="src" style="color:var(--muted)">${esc(s.disclaimer)}</div>`);
    },
  };

  const css = `
.ed{background:#0F1424;border-radius:22px;overflow:hidden;box-shadow:0 26px 50px -18px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.12);color:#E8EAF4}
.edh{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:#1B2136}.edh .src{color:#B9C0DA}
.edb{background:#FF6A3D;color:#0C1020!important;font:800 28px/1 var(--sans);padding:8px 18px;border-radius:999px}
.edm{display:flex;gap:16px;padding:16px 18px}
.edt{width:170px;height:230px;border-radius:14px;background:linear-gradient(160deg,#FF6A3D,#6B2BD9);display:flex;align-items:center;justify-content:center;flex:none}
.edp{width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.9);color:#0C1020;display:flex;align-items:center;justify-content:center;font:800 30px/1 var(--sans)}
.edc{flex:1;min-width:0}.edx{font:700 31px/1.25 var(--sans);margin-top:6px;color:#F4F1EA}.edx.s{font:500 30px/1.28 var(--sans);color:#D7DCF0}
.cg3{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:10px}
.cc3{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:12px 14px}
.cx{font:500 30px/1.25 var(--sans);margin-top:6px}
.tr{display:flex;gap:8px;align-items:center;margin-top:6px}.tl{border-radius:8px;padding:3px 8px;color:#0C1020;font-weight:700;flex:none}.tg{font:600 28px/1.1 var(--sans)}
.sb{display:flex;align-items:center;gap:14px;background:#FFFBF2;border:2px solid rgba(12,16,32,.2);border-radius:999px;padding:20px 26px;color:#0C1020}
.sbi{color:#A8330A;display:inline-flex}.sbt{font:700 32px/1 var(--sans);flex:1}.sbc{color:#4F5BD5!important;font-weight:700}
.kp{background:var(--card);border:2px solid var(--line);border-radius:22px;padding:18px 22px}
.ki{font:700 32px/1.2 var(--sans);padding:12px 0;border-bottom:2px solid var(--line)}.ki:last-child{border-bottom:0}
.br{display:flex;align-items:center;gap:10px;margin-top:18px}.bl{font:700 28px/1 var(--sans);width:92px;flex:none}.bt{flex:1;height:32px;border-radius:13px;background:rgba(127,127,127,.25);overflow:hidden}.bt i{display:block;height:100%;border-radius:13px}.bn{font:700 28px/1 var(--mono);width:66px;text-align:right}
.cvr{position:relative;flex:1;aspect-ratio:4/5;border-radius:18px;overflow:hidden;box-shadow:0 20px 36px -16px rgba(0,0,0,.5);display:flex;flex-direction:column;justify-content:center;padding:0 16px}
.cvr .sz{position:absolute;left:0;right:0;border:2px dashed rgba(255,255,255,.55);background:rgba(255,255,255,.06)}.cvr .sz.t{top:0;height:12%;border-top:0}.cvr .sz.b{bottom:0;height:20%;border-bottom:0}
.cvt{font:800 46px/.98 var(--serif);letter-spacing:-.01em}.cvs{font:700 26px/1.1 var(--mono);margin-top:12px;letter-spacing:.04em}
.c1{background:#F5F0E6;color:#0C1020}.c1 .cvt em{color:#A8330A}.c1 .sz{border-color:rgba(12,16,32,.35);background:rgba(12,16,32,.05)}.c1 .cvs{color:#A8330A}
.c2{background:linear-gradient(160deg,#0C1020,#1D2650);color:#F4F1EA}.c2 .cvt{color:#2FE3B2}.c2 .cvs{color:#FF9A78}
.c3{background:linear-gradient(90deg,#FF6A3D 50%,#0C1020 50%);color:#F4F1EA}.c3 .cvs{color:#F4F1EA}.c3 .cvt{font-size:38px}
.mn{width:170px;height:212px;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 26px/1.05 var(--serif);padding:8px;flex:none;box-shadow:0 10px 20px -10px rgba(0,0,0,.5)}
.mn.c1{background:#F5F0E6;color:#0C1020}.mn.c2{background:#0C1020;color:#2FE3B2}.mn.c3{background:linear-gradient(90deg,#FF6A3D 50%,#0C1020 50%);color:#fff}
.calw{background:var(--card);border:2px solid var(--line);border-radius:22px;padding:12px 16px}
.calt2{display:flex;justify-content:space-between;align-items:center}.exb{background:#FFC83D;color:#0C1020!important;border-radius:999px;padding:4px 12px;font-weight:700;text-transform:uppercase}
.calg{display:grid;grid-template-columns:80px repeat(7,1fr);gap:6px;margin-top:8px}
.dh,.rh{font:700 26px/1 var(--mono);text-align:center;color:var(--muted);padding:6px 0}.rh{text-align:left;padding-top:14px}
.cl{height:56px;border-radius:12px;background:rgba(127,127,127,.16);display:flex;align-items:center;justify-content:center;font:800 28px/1 var(--sans);color:#0C1020}
.cl.a{background:#FF7A52}.cl.t{background:#2FE3B2}
.lg{font:600 28px/1 var(--sans);display:inline-flex;align-items:center;gap:8px}.lg i{width:22px;height:22px;border-radius:6px;background:#FF7A52;display:inline-block}.lg i.t{background:#2FE3B2}
.ds{display:flex;gap:16px;align-items:center;background:#141A2E;border:2px solid rgba(255,255,255,.14);border-radius:20px;padding:10px 18px;margin-top:10px}
.dn{width:48px;height:48px;border-radius:50%;background:#FF6A3D;color:#0C1020;font:800 30px/48px var(--sans);text-align:center;flex:none}
.dt{font:800 31px/1.15 var(--sans);color:#F4F1EA}.dd{font:500 30px/1.2 var(--sans);color:#B9C0DA}
.rl{flex:1;min-width:0;display:flex;gap:10px;align-items:center;background:#141A2E;border:2px solid rgba(255,255,255,.14);border-radius:18px;padding:10px 12px}
.rn{font:800 28px/1.1 var(--sans);color:#F4F1EA}.rr{font:500 28px/1.15 var(--sans);color:#B9C0DA}
.fg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.fk{background:var(--card);border:2px solid var(--line);border-radius:20px;padding:12px 16px}
.fki{width:48px;height:48px;border-radius:14px;background:var(--accent);color:var(--on-accent);display:inline-flex;align-items:center;justify-content:center}
.fkn{margin-top:6px;font-weight:700;color:var(--accent-t)!important;letter-spacing:0;text-transform:none}.fkd{font:600 30px/1.18 var(--sans);margin-top:4px}
`;
  return { layouts, css };
};
