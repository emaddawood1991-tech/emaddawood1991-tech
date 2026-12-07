// Same acceptance test for both arms. usage: node test.js <dir>
const { chromium } = require("playwright"); const path = require("path");
(async () => {
  const dir = path.resolve(process.argv[2]); const b = await chromium.launch(); const p = await b.newPage();
  const res = {}; const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.goto("file://" + dir + "/index.html");
  res.dueField = (await p.locator("#due").count()) === 1 && (await p.locator('label:has-text("Due date")').count()) >= 1;
  res.addDisabledEmpty = await p.locator("#add").isDisabled();
  await p.fill("#title", "Call the clinic");
  res.addDisabledNoDate = await p.locator("#add").isDisabled();
  const iso = d => d.toISOString().slice(0, 10); const today = new Date(); const y = new Date(today.getTime() - 86400000);
  const f = new Date("2026-12-14T00:00:00Z");
  // past date must not be accepted
  await p.locator("#due").fill(iso(y)).catch(() => {}); await p.waitForTimeout(100);
  res.pastBlocked = await p.locator("#add").isDisabled() || (await p.locator("#due").evaluate(el => !el.checkValidity()));
  await p.locator("#due").fill(iso(new Date(Date.now() + 5 * 86400000)));
  await p.waitForTimeout(100); res.addEnabled = !(await p.locator("#add").isDisabled());
  await p.locator("#due").fill("2099-12-14"); await p.click("#add"); await p.waitForTimeout(100);
  const txt = (await p.locator("#list li").first().innerText().catch(() => "")).trim(); res.itemText = txt;
  res.formatOk = /^Call the clinic\s*[-–—]\s*14 Dec 2099$/.test(txt);
  res.formReset = (await p.inputValue("#title")) === "" && (await p.inputValue("#due")) === "";
  res.noJsErrors = errs.length === 0; await b.close();
  const keys = ["dueField","addDisabledEmpty","addDisabledNoDate","pastBlocked","addEnabled","formatOk","formReset","noJsErrors"];
  console.log(JSON.stringify(res)); console.log("PASS " + keys.filter(k => res[k]).length + "/" + keys.length);
  process.exit(keys.every(k => res[k]) ? 0 : 1);
})();
