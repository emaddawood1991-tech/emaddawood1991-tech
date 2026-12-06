const { chromium } = require('playwright');
(async()=>{ const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
 const c = await b.newContext({ viewport:{width:1600,height:900} }); const p = await c.newPage();
 for (let s=1;s<=5;s++){ await p.goto(`http://localhost:8735/?stage=${s}`); await p.waitForTimeout(500); await p.evaluate(()=>scrollTo(0,640)); await p.waitForTimeout(350); await p.screenshot({path:`captures/s${s}_feat_d.png`}); }
 await p.goto('http://localhost:8735/?stage=0'); await p.evaluate(()=>scrollTo(0,400)); await p.waitForTimeout(300); await p.screenshot({path:'captures/s0_feat_d.png'});
 for (const s of [2,3]){ await p.goto(`http://localhost:8735/?stage=${s}`); await p.waitForTimeout(400); for(let i=0;i<5;i++) await p.keyboard.press('Tab'); await p.waitForTimeout(300); await p.screenshot({path:`captures/s${s}_focus_d.png`}); }
 for (const s of [4,5]){ await p.goto(`http://localhost:8735/?stage=${s}`); await p.waitForTimeout(500); await p.evaluate(()=>scrollTo(0,1330)); await p.waitForTimeout(400); await p.screenshot({path:`captures/s${s}_price_d.png`}); }
 await b.close(); })();
