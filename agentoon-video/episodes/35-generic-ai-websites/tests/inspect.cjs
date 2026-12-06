// Real Playwright inspection of the LOCAL demo site. usage: node inspect.cjs <label> [stage]
const { chromium } = require('playwright'); const fs = require('fs');
const label = process.argv[2] || 'run'; const stage = process.argv[3] || '5';
const lum = ([r,g,b]) => { const f = v => { v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(r)+.7152*f(g)+.0722*f(b); };
const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
(async () => {
  const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const R = { label, stage, url:`http://localhost:8735/?stage=${stage}`, checks:[] }; const add = (name, pass, detail) => R.checks.push({ name, pass, detail });
  // 1 responsive overflow + 2 console errors
  const errs = [];
  for (const w of [390, 768, 1280]) {
    const c = await b.newContext({ viewport:{width:w,height:900} }); const p = await c.newPage(); p.on('console', m => m.type()==='error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(R.url); await p.waitForTimeout(500);
    const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, off: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed').map(e => e.tagName.toLowerCase()+'.'+e.className).slice(0,5) }));
    add(`no horizontal overflow @${w}px`, ov.sw <= ov.cw, ov);
    // tap targets @390
    if (w === 390) { const small = await p.evaluate(() => [...document.querySelectorAll('a,button')].filter(e => { const r = e.getBoundingClientRect(); return r.width>0 && (r.height < 40) && getComputedStyle(e).display !== 'none'; }).map(e => e.textContent.trim().slice(0,20)+':'+Math.round(e.getBoundingClientRect().height))); add('tap targets >= 40px high @390', small.length === 0, small); }
    await c.close();
  }
  add('no console errors', errs.length === 0, errs);
  // 3 contrast (text vs worst-case background behind it)
  const c2 = await b.newContext({ viewport:{width:1280,height:900} }); const p2 = await c2.newPage(); await p2.goto(R.url); await p2.waitForTimeout(600);
  const cs = await p2.evaluate(() => {
    const out = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set(); let n; while ((n = walker.nextNode())) { const t = n.textContent.trim(); const el = n.parentElement; if (!t || seen.has(el)) continue; const cs = getComputedStyle(el); if (cs.display==='none'||cs.visibility==='hidden'||el.closest('script,style')||el.getBoundingClientRect().width===0) continue; seen.add(el);
      // nearest opaque ancestor background
      let bg = null, own = false, a = el; while (a) { const c = getComputedStyle(a).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m.length<4 || +m[3] > .95) && c !== 'rgba(0, 0, 0, 0)') { bg = m.slice(0,3).map(Number); own = a !== document.body && a !== document.documentElement; break; } a = a.parentElement; }
      out.push({ t: t.slice(0,28), color: cs.color.match(/[\d.]+/g).slice(0,3).map(Number), bg, size: parseFloat(cs.fontSize), w: +cs.fontWeight, shaderBehind: !own && !!(document.getElementById('shader') && getComputedStyle(document.getElementById('shader')).display !== 'none'), shaderAlpha: +(document.getElementById('shader') ? getComputedStyle(document.getElementById('shader')).opacity : 0) }); }
    return out; });
  const paper = [243,238,228], shaderWorstA = a => paper.map((v,i) => Math.round(v*(1-a) + [216,67,31][i]*a));
  const low = []; for (const e of cs) { const bgs = [e.bg || paper]; if (e.shaderBehind) bgs.push(shaderWorstA(e.shaderAlpha)); const worst = Math.min(...bgs.map(bg => ratio(e.color, bg))); const large = e.size >= 24 || (e.size >= 18.66 && e.w >= 700); if (worst < (large ? 3 : 4.5)) low.push(`${e.t} ${worst.toFixed(2)}`); }
  add('text contrast WCAG AA incl. shader worst case', low.length === 0, { failing: low, checked: cs.length });
  // 4 keyboard
  await p2.keyboard.press('Tab'); const first = await p2.evaluate(() => document.activeElement.className + '|' + document.activeElement.textContent.trim().slice(0,20));
  add('first Tab stop is the skip link', /skip/.test(first), first);
  let order = [], badFocus = []; for (let i=0;i<10;i++){ await p2.keyboard.press('Tab'); const r = await p2.evaluate(() => { const e = document.activeElement; const o = getComputedStyle(e); return { n: e.textContent.trim().slice(0,18), ow: parseFloat(o.outlineWidth), st: o.outlineStyle }; }); order.push(r.n); if (!(r.ow >= 2 && r.st !== 'none')) badFocus.push(r.n); }
  add('every focused control has a visible focus ring', badFocus.length === 0, { badFocus, order });
  const names = await p2.evaluate(() => [...document.querySelectorAll('a,button')].filter(e => !(e.textContent.trim() || e.getAttribute('aria-label'))).length); add('all links/buttons have accessible names', names === 0, names);
  // 5 buttons work
  await p2.click('.seg button[data-p=y]'); const yp = await p2.evaluate(() => [...document.querySelectorAll('.price b')].map(e=>e.textContent)); add('billing toggle updates prices (monthly 12 -> yearly 10)', yp.includes('10'), yp);
  // 6 animation performance + reduced motion
  const fps = await p2.evaluate(() => new Promise(res => { let n=0; const t0=performance.now(); (function f(){ n++; if (performance.now()-t0 < 1500) requestAnimationFrame(f); else res(Math.round(n/((performance.now()-t0)/1000))); })(); })); add('rAF rate with shader >= 30 fps (software GL in sandbox)', fps >= 30, { fps });
  await c2.close();
  const c3 = await b.newContext({ viewport:{width:1280,height:900}, reducedMotion:'reduce' }); const p3 = await c3.newPage(); await p3.goto(R.url); await p3.waitForTimeout(400);
  const a = await p3.screenshot({ clip:{x:0,y:0,width:1280,height:700} }); await p3.waitForTimeout(900); const bb = await p3.screenshot({ clip:{x:0,y:0,width:1280,height:700} });
  add('prefers-reduced-motion: shader frozen', Buffer.compare(a, bb) === 0, 'two frames 0.9s apart identical');
  await c3.close(); await b.close();
  R.passed = R.checks.filter(c => c.pass).length; R.total = R.checks.length; fs.writeFileSync(`tests/report-${label}.json`, JSON.stringify(R, null, 1));
  for (const c of R.checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : '  -> ' + JSON.stringify(c.detail)));
  console.log(`${R.passed}/${R.total} passed`);
})();
