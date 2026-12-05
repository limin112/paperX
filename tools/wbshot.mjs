// Screenshots of the workbench for a look.  node tools/wbshot.mjs   ->  shots/wb-*.png
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://localhost:5183/workbench.html');
  await page.waitForSelector('.card.story');
  // wait (at most 4 s) for the pictures that are on screen
  const settle = () => page.evaluate(() => Promise.race([new Promise((d) => setTimeout(d, 4000)), Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0; }).map((i) => (i.complete ? 1 : new Promise((d) => { i.onload = i.onerror = d; }))))]));
  for (const tab of ['stories', 'characters', 'places', 'elements', 'styles', 'films']) {
    const t0 = Date.now();
    await page.click(`[data-tab="${tab}"]`); await settle();
    const ms = Date.now() - t0;
    await page.waitForTimeout(300);
    await page.screenshot({ path: `shots/wb-${tab}.png` });
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length);
    console.log(tab, `${ms} ms`, broken ? `${broken} broken images` : '');
  }
  await page.click('[data-tab="stories"]');
  await page.click('.card.story[data-id="snow-queen"]'); await settle(); await page.waitForTimeout(400);
  await page.screenshot({ path: 'shots/wb-story-detail.png' });
  await page.click('#dlgx');
  await page.click('#how'); await page.waitForTimeout(300);
  await page.screenshot({ path: 'shots/wb-how.png' });
  await page.click('#dlgx');
  await page.click('[data-tab="characters"]'); await page.click('.card[data-id="sea-witch"]'); await settle(); await page.waitForTimeout(400);
  await page.screenshot({ path: 'shots/wb-character-detail.png' });
  console.log('shots/wb-*.png', errs.length ? `ERRORS: ${errs.slice(0, 5).join(' | ')}` : 'no errors');
} finally { await browser.close(); }
