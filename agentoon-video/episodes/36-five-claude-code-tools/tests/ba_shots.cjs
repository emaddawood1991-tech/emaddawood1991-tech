const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');
const srv=(f,port)=>http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(f))}).listen(port);
(async()=>{const s1=srv('demo/site-live/index.html',4181),s2=srv('demo/site-improved/index.html',4182);const b=await chromium.launch();
for(const [n,port] of [['before',4181],['after',4182]]){const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});await p.goto('http://localhost:'+port);await p.waitForTimeout(500);await p.screenshot({path:`captures/mk_${n}.png`});console.log(n,'ok')}
await b.close();s1.close();s2.close()})();
