// A story's cover picture, for a look while composing it.
//   node tools/covershot.mjs <story id> [t] [--style watercolor]   ->  shots/cover-<id>.jpg   (the cover is the "cover" block of universe/stories/<id>.json)
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
const args = process.argv.slice(2);
const si = args.indexOf('--style');
const style = si >= 0 ? args.splice(si, 2)[1] : 'paper';
const ids = args.filter((a) => isNaN(Number(a)));
const t = args.map(Number).find((n) => !isNaN(n));
mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  for (const id of ids) {
    await page.goto(`http://localhost:5184/play.html?cover=${id}&style=${style}&film=1&w=1280`);
    await page.waitForFunction(() => window.play && window.play.ready, null, { timeout: 120000 });
    const data = await page.evaluate((t) => { window.play.render(t ?? window.play.coverT); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, t ?? null);
    writeFileSync(`shots/cover-${id}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
    console.log(`shots/cover-${id}.jpg`);
  }
} finally { await browser.close(); }
