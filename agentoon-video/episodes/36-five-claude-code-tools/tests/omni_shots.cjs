const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1.5});
 const r=await ctx.request.post('http://localhost:20128/api/auth/login',{data:{password:'ep36-throwaway-local'}});console.log('login',r.status());
 const p=await ctx.newPage();
 for(const [n,u] of [['dash','/dashboard'],['providers','/dashboard/providers'],['combos','/dashboard/combos'],['usage','/dashboard/usage'],['logs','/dashboard/logs']]){
  try{await p.goto('http://localhost:20128'+u,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForTimeout(6000);await p.screenshot({path:`captures/omni_${n}.png`});console.log('ok',n,p.url())}catch(e){console.log('fail',n,e.message.slice(0,80))}}
 await b.close()})();
