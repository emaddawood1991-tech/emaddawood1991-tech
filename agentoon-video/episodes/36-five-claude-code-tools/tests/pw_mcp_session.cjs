// EP36 · REAL Playwright MCP session. Spawns @playwright/mcp (v0.0.86) over stdio and calls its real tools.
// Not a Claude Code chat: the tool calls are scripted by us. Output: tests/pw_mcp_session.json + captures/pw_*.png
const path=require('path'),fs=require('fs'),http=require('http');
const NM='/tmp/t36/pw/node_modules';
const {Client}=require(NM+'/@modelcontextprotocol/sdk/dist/cjs/client/index.js');
const {StdioClientTransport}=require(NM+'/@modelcontextprotocol/sdk/dist/cjs/client/stdio.js');
const EP=path.resolve(__dirname,'..'),SITE=path.join(EP,'demo/site-live'),OUT=path.join(EP,'captures');
fs.copyFileSync(path.join(EP,'demo/site-bugged/index.html'),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(SITE,'index.html')))}).listen(4173);
const log=[];
(async()=>{
 const t=new StdioClientTransport({command:'node',args:[NM+'/@playwright/mcp/cli.js','--headless','--executable-path','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome','--no-sandbox','--viewport-size','540x960','--output-dir',OUT,'--isolated']});
 const c=new Client({name:'agentoon-ep36',version:'1'});await c.connect(t);
 const tools=(await c.listTools()).tools.map(x=>x.name);log.push({step:'tools',tools});
 const call=async(name,args,label)=>{const r=await c.callTool({name,arguments:args||{}});const txt=(r.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('\n');log.push({step:label||name,tool:name,args,result:txt.slice(0,2500)});console.log('>>',name,JSON.stringify(args||{}));return txt};
 await call('browser_navigate',{url:'http://localhost:4173'});
 let snap=await call('browser_snapshot',{});
 const ref=(s,label)=>{const m=s.match(new RegExp(label+'[^\\n]*\\[ref=(\\w+)\\]'));return m&&m[1]};
 await call('browser_take_screenshot',{filename:'pw_01_start.png'});
 await call('browser_click',{element:'Pricing nav button',target:ref(snap,'button "Pricing"')},'click_pricing_BUGGED');
 await call('browser_console_messages',{level:'error'},'console_BUGGED');
 snap=await call('browser_snapshot',{});log.push({step:'snapshot_after_bug',has_price_panel:/\$4/.test(snap)});
 await call('browser_take_screenshot',{filename:'pw_02_bug.png'});
 // ---- FIX applied to source (id mismatch) ----
 const f=path.join(SITE,'index.html');let src=fs.readFileSync(f,'utf8');
 const before='id="panel-pricing-plan"',after='id="panel-pricing"';if(!src.includes(before))throw new Error('bug text missing');
 fs.writeFileSync(f,src.replace(before,after));fs.writeFileSync(path.join(EP,'tests/pw_fix.diff'),`- <section ${before} class="panel">\n+ <section ${after} class="panel">\n`);
 await call('browser_navigate',{url:'http://localhost:4173'},'reload_after_fix');
 snap=await call('browser_snapshot',{});
 await call('browser_click',{element:'Pricing nav button',target:ref(snap,'button "Pricing"')},'click_pricing_FIXED');
 await call('browser_console_messages',{level:'error'},'console_FIXED');
 snap=await call('browser_snapshot',{});log.push({step:'snapshot_after_fix',has_price_panel:/\$4/.test(snap)});
 await call('browser_take_screenshot',{filename:'pw_03_fixed.png'});
 fs.writeFileSync(path.join(EP,'tests/pw_mcp_session.json'),JSON.stringify({server:'@playwright/mcp 0.0.86',log},null,1));
 await c.close();srv.close();
})().catch(e=>{console.error('ERR',e);process.exit(1)});
