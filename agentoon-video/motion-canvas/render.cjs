const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto('http://127.0.0.1:9000/', { waitUntil: 'load' }); await p.waitForTimeout(5000);
  await p.getByRole('button', { name: 'Render', exact: true }).first().click();
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(2000); const t = await p.evaluate(() => document.body.innerText.slice(0, 400).replace(/\n+/g, ' | ')); if (i % 5 === 0) console.log(i, t.slice(0, 160)); if (/finished|done|100%/i.test(t)) break; }
  await p.screenshot({ path: '/tmp/mc/after.png' }); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
