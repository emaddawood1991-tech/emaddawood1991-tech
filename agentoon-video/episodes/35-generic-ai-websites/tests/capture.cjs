const { chromium } = require('playwright');(async()=>{
const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
for (const [w,h,tag] of [[1600,900,'d'],[390,844,'m']]) {
  const c = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor: tag==='d'?1:2 }); const p = await c.newPage();
  for (let s=0;s<=5;s++){ await p.goto(`http://localhost:8735/?stage=${s}`); await p.waitForTimeout(700); await p.screenshot({path:`captures/stage${s}_${tag}.png`}); if(tag==='d') await p.screenshot({path:`captures/stage${s}_${tag}_full.png`,fullPage:true}); }
  await c.close();
}
await b.close();
})();
