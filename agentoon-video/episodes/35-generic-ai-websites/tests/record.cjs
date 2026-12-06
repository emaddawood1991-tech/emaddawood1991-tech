// real screen recordings of the LOCAL demo site (Playwright video, 1600x900)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BEFORE = fs.readFileSync(path.join(__dirname, 'style-before-fix.css'), 'utf8');
const ARGS = ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
async function rec(name, fn, opts = {}) {
  const b = await chromium.launch({ args: ARGS }); const c = await b.newContext({ viewport:{width:1600,height:900}, recordVideo:{ dir:'rec/_tmp', size:{width:1600,height:900} }, ...opts }); const p = await c.newPage();
  await fn(p); const v = p.video(); await c.close(); await v.saveAs(`rec/${name}.webm`); await b.close(); console.log('rec', name);
}
const scroll = async (p, to, ms) => { await p.evaluate(([to, ms]) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); (function f(){ const k = Math.min(1,(performance.now()-t0)/ms); scrollTo(0, y0 + (to-y0)*(k*k*(3-2*k))); k<1?requestAnimationFrame(f):r(); })(); }), [to, ms]); };
(async () => {
  for (const s of [0, 5]) await rec(`scroll_stage${s}`, async p => { await p.goto(`http://localhost:8735/?stage=${s}`); await p.waitForTimeout(900); await scroll(p, 1100, 3600); await p.waitForTimeout(700); await scroll(p, 0, 1800); await p.waitForTimeout(500); });
  await rec('shader_hero', async p => { await p.goto('http://localhost:8735/?stage=5'); await p.waitForTimeout(7000); });
  await rec('inspect_run', async p => {
    await p.route('**/style.css', r => r.fulfill({ body: BEFORE, contentType: 'text/css' }));
    await p.goto('http://localhost:8735/?stage=5'); await p.waitForTimeout(1200);
    // INSPECT: tab through the real page (focus ring), then outline the elements that fail the checks
    for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(380); }
    await p.addStyleTag({ content: '.eyebrow,.lead,.proof,.nav nav a,.btn-primary{outline:4px solid #ff2d55!important;outline-offset:4px;transition:outline .3s}' }); await p.waitForTimeout(1500);
    await scroll(p, 1000, 1200); await p.addStyleTag({ content: '.seg button,.plan .btn-primary{outline:4px solid #ff2d55!important;outline-offset:3px}' }); await p.waitForTimeout(1400);
    // FIX: reload with the fixed stylesheet, same elements outlined green
    await p.unroute('**/style.css'); await p.goto('http://localhost:8735/?stage=5'); await p.waitForTimeout(900);
    await p.addStyleTag({ content: '.eyebrow,.lead,.proof,.nav nav a,.btn-primary{outline:4px solid #3ddc97!important;outline-offset:4px}' }); await p.waitForTimeout(1400);
    await scroll(p, 1000, 1200); await p.addStyleTag({ content: '.seg button,.plan .btn-primary{outline:4px solid #3ddc97!important;outline-offset:3px}' });
    await p.click('.seg button[data-p=y]'); await p.waitForTimeout(1500);
  });
  await rec('mobile_check', async p => { await p.setViewportSize({width:390,height:844}); await p.goto('http://localhost:8735/?stage=5'); await p.waitForTimeout(900); await scroll(p, 1500, 3500); await p.waitForTimeout(500); }, { viewport:{width:390,height:844}, recordVideo:{ dir:'rec/_tmp', size:{width:390,height:844} } });
})();
