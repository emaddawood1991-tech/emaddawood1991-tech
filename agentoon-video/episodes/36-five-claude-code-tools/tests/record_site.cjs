// Real screen recordings (Playwright recordVideo) of the LOCAL TEST SITE: BUGGED (click Pricing: nothing happens) and FIXED (panel opens).
const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');
(async()=>{const b=await chromium.launch();
for(const [name,file] of [['bugged','demo/site-bugged/index.html'],['fixed','demo/site-live/index.html']]){
 const html=fs.readFileSync(file,'utf8');const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(html)}).listen(4191);
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:1,recordVideo:{dir:'rec/_tmp2',size:{width:540,height:960}}});const p=await ctx.newPage();
 await p.goto('http://localhost:4191');await p.waitForTimeout(900);await p.hover('#nav-pricing');await p.waitForTimeout(500);await p.click('#nav-pricing');await p.waitForTimeout(1600);
 await p.click('#nav-contact');await p.waitForTimeout(800);await p.click('#nav-pricing');await p.waitForTimeout(1200);
 const v=p.video();await ctx.close();fs.renameSync(await v.path(),`rec/site_${name}.webm`);s.close();console.log(name,'ok')}
await b.close()})();
