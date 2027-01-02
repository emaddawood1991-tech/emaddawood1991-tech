const { chromium } = require('playwright');
const path = '/tmp/claude-0/s/737012913194/scratchpad/c8/expense-dashboard/index.html';
const OUT = '/tmp/claude-0/s/737012913194/scratchpad/c8/shots/';
const money = (t) => parseFloat(t.replace(/[^0-9.]/g, ''));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1020, height: 880 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const res = []; const ok = (n, c, d) => { res.push({ n, pass: !!c, d }); console.log((c ? 'PASS ' : 'FAIL ') + n + (d ? ' :: ' + d : '')); };
  await p.goto('file://' + path); await p.waitForTimeout(500);
  const total0 = money(await p.textContent('#total-expenses')); const rows0 = await p.locator('#expense-tbody tr').count();
  const badge0 = await p.isVisible('#sample-badge');
  ok('0 sample data loads', rows0 >= 5 && total0 > 0, `rows=${rows0} total=${total0}`); ok('0 sample badge visible', badge0);
  const sumRows = await p.$$eval('#expense-tbody tr', (trs) => trs.map((tr) => parseFloat(tr.children[3].textContent.replace(/[^0-9.]/g, ''))).reduce((a, b) => a + b, 0));
  ok('0 total equals sum of rows', Math.abs(sumRows - total0) < 0.005, `sum=${sumRows.toFixed(2)} shown=${total0}`);
  await p.screenshot({ path: OUT + 's0_initial.png' });
  // 1 add
  await p.fill('#expense-description', 'Coffee beans for the office'); await p.fill('#expense-amount', '42.50'); await p.selectOption('#expense-category', 'Meals'); const d = new Date().toISOString().slice(0, 10); await p.fill('#expense-date', d);
  await p.screenshot({ path: OUT + 's1_form.png' });
  await p.click('#expense-form button[type=submit]'); await p.waitForTimeout(400);
  const total1 = money(await p.textContent('#total-expenses')); const rows1 = await p.locator('#expense-tbody tr').count();
  ok('1 add: total rises by 42.50', Math.abs(total1 - (total0 + 42.5)) < 0.005, `before=${total0} after=${total1}`); ok('1 add: one more row', rows1 === rows0 + 1, `rows ${rows0}->${rows1}`);
  await p.screenshot({ path: OUT + 's2_added.png' });
  // 2 filter
  await p.selectOption('#category-filter', 'Meals'); await p.waitForTimeout(300);
  const fRows = await p.$$eval('#expense-tbody tr', (trs) => trs.map((tr) => tr.children[2].textContent.trim())); const fTotal = await p.$$eval('#expense-tbody tr', (trs) => trs.map((tr) => parseFloat(tr.children[3].textContent.replace(/[^0-9.]/g, ''))).reduce((a, b) => a + b, 0));
  ok('2 filter: only Meals rows', fRows.length > 0 && fRows.every((c) => c === 'Meals'), JSON.stringify(fRows)); const ft = money(await p.textContent('#filtered-total-value')); ok('2 filter: filtered total matches listed rows', Math.abs(ft - fTotal) < 0.005, `filtered total ${ft} vs rows ${fTotal.toFixed(2)}`); ok('2 filter: overall total unchanged', Math.abs(money(await p.textContent('#total-expenses')) - total1) < 0.005);
  await p.screenshot({ path: OUT + 's3_filtered.png' });
  await p.selectOption('#category-filter', 'all'); await p.waitForTimeout(200);
  // 3 delete
  const before = money(await p.textContent('#total-expenses')); const target = p.locator('#expense-tbody tr', { hasText: 'Printer paper' }).first(); const firstAmt = await target.evaluate((tr) => parseFloat(tr.children[3].textContent.replace(/[^0-9.]/g, ''))); const firstDesc = await target.evaluate((tr) => tr.children[1].textContent.trim());
  await p.screenshot({ path: OUT + 's4a_before_delete.png' });
  const del = target.locator('button'); p.once('dialog', (dl) => dl.accept()); await del.click(); await p.waitForTimeout(400);
  const after = money(await p.textContent('#total-expenses')); const rows2 = await p.locator('#expense-tbody tr').count();
  ok('3 delete: total drops by deleted amount', Math.abs(after - (before - firstAmt)) < 0.005, `deleted "${firstDesc}" ${firstAmt}: ${before}->${after}`); ok('3 delete: one fewer row', rows2 === rows1 - 1, `rows ${rows1}->${rows2}`);
  await p.screenshot({ path: OUT + 's4_deleted.png' });
  // 4 persistence
  await p.reload(); await p.waitForTimeout(500);
  const totalR = money(await p.textContent('#total-expenses')); const rowsR = await p.locator('#expense-tbody tr').count(); const hasNew = (await p.locator('#expense-tbody', { hasText: 'Coffee beans for the office' }).count()) > 0; const hasDeleted = (await p.locator('#expense-tbody', { hasText: firstDesc }).count()) > 0;
  ok('4 persistence: total unchanged after refresh', Math.abs(totalR - after) < 0.005, `${after} -> ${totalR}`); ok('4 persistence: new expense kept', hasNew); ok('4 persistence: deleted expense stays deleted', !hasDeleted);
  await p.screenshot({ path: OUT + 's5_after_reload.png' });
  // 5 mobile
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('5 mobile 390px: no horizontal overflow', over <= 0, 'overflow px=' + over); await p.screenshot({ path: OUT + 's6_mobile.png', fullPage: false }); await p.screenshot({ path: OUT + 's6_mobile_full.png', fullPage: true });
  ok('no console or page errors', errs.length === 0, errs.join(' | '));
  require('fs').writeFileSync(OUT + 'results.json', JSON.stringify({ res, errs }, null, 1));
  await b.close(); process.exit(res.every((r) => r.pass) ? 0 : 1);
})().catch((e) => { console.error('CRASH', e); process.exit(2); });
