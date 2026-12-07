// Real github.com captures (stars/licence read from the live DOM) + scroll recordings. Output captures/gh_*.png, rec/gh_*.webm, captures/gh_facts.json
const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
const repos=[['playwright','microsoft/playwright-mcp'],['omniroute','cheaper-inference/OmniRoute'],['headroom','headroomlabs-ai/headroom'],['humanizer','blader/humanizer'],['skills','coreyhaines31/marketingskills']];
(async()=>{const b=await chromium.launch();const facts={captured:new Date().toISOString()};
for(const [k,r] of repos){
 const ctx=await b.newContext({viewport:{width:1080,height:1280},deviceScaleFactor:1,recordVideo:{dir:'rec/_tmp',size:{width:540,height:640}}});
 const p=await ctx.newPage();
 try{await p.goto('https://github.com/'+r,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(3500);
  const f=await p.evaluate(()=>{const t=s=>(document.querySelector(s)||{}).innerText;
   const star=document.querySelector('#repo-stars-counter-star')||document.querySelector('a[href$="/stargazers"] strong');
   const lic=[...document.querySelectorAll('a[href*="LICENSE"],a[href*="license"]')].map(a=>a.innerText.trim()).filter(Boolean)[0];
   const forks=document.querySelector('#repo-network-counter');
   return {title:document.title,stars:star&&star.innerText.trim(),starsTitle:star&&star.getAttribute('title'),license:lic,forks:forks&&forks.innerText.trim()}});
  facts[k]=f;console.log(k,JSON.stringify(f));
  await p.screenshot({path:`captures/gh_${k}.png`});
  for(let i=0;i<6;i++){await p.mouse.wheel(0,260);await p.waitForTimeout(550)}
 }catch(e){facts[k]={error:e.message.slice(0,100)};console.log(k,'ERR',e.message.slice(0,100))}
 const v=p.video();await ctx.close();try{fs.renameSync(await v.path(),`rec/gh_${k}.webm`)}catch(e){}
}
fs.writeFileSync('captures/gh_facts.json',JSON.stringify(facts,null,1));await b.close()})();
