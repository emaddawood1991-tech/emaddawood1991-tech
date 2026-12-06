// screenshot the real page with the elements that FAILED the inspection outlined (data from tests/report-before-fix.json selectors below)
const { chromium } = require('playwright'); const tag = process.argv[2];
(async () => { const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
 const c = await b.newContext({ viewport:{width:1600,height:900} }); const p = await c.newPage(); await p.goto('http://localhost:8735/?stage=5'); await p.waitForTimeout(600);
 if (tag === 'fail') await p.addStyleTag({ content: '.eyebrow,.lead,.proof,.nav nav a,.btn-primary,footer p{outline:4px solid #ff2d55!important;outline-offset:4px}' });
 await p.screenshot({ path:`captures/inspect_${tag}_d.png` });
 await p.evaluate(()=>scrollTo(0,1000)); if (tag==='fail') await p.addStyleTag({ content: '.seg button,.btn-primary,.plan p{outline:4px solid #ff2d55!important;outline-offset:3px}' }); await p.waitForTimeout(300); await p.screenshot({ path:`captures/inspect_${tag}_d2.png` });
 await b.close(); })();
