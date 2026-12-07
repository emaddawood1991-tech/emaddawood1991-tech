const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
const repos=[['playwright','microsoft/playwright-mcp'],['omniroute','cheaper-inference/OmniRoute'],['headroom','headroomlabs-ai/headroom'],['humanizer','blader/humanizer'],['skills','coreyhaines31/marketingskills']];
(async()=>{const b=await chromium.launch();const o={captured:new Date().toISOString()};
for(const [k,r] of repos){const p=await b.newPage({viewport:{width:1280,height:1000}});
 await p.goto('https://github.com/'+r,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(3500);
 const t=await p.evaluate(()=>document.body.innerText);
 const m=(re)=>{const x=t.match(re);return x&&x[1]};
 o[k]={stars:m(/([\d.,]+k?)\s*\n?\s*stars/i),forks:m(/([\d.,]+k?)\s*\n?\s*forks/i),license:m(/\n([A-Za-z0-9.\- ]+ license)\n/i)};
 console.log(k,JSON.stringify(o[k]));await p.close()}
fs.writeFileSync('captures/gh_facts.json',JSON.stringify(o,null,1));await b.close()})();
