// Stills of a place on its own.  node tools/setshot.mjs <set> [--style paper] [--zoom 1]  ->  shots/set-<set>-<style>-<n>.jpg
import { chromium } from 'playwright-core';
const argv = process.argv.slice(2);
const opt = (n, d) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : d);
const style = opt('style', 'paper'), zoom = opt('zoom', null);
const id = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] ?? '').startsWith('--'));
if (!id) { console.error('usage: node tools/setshot.mjs <set id> [--style name] [--zoom n]'); process.exit(1); }
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${m.type()}]`, m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:${process.env.FILM_PORT ?? 5184}/play.html?set=${id}&style=${style}&film=1&w=1280${zoom ? `&zoom=${zoom}` : ''}`);
  await page.waitForFunction(() => window.play && window.play.ready, null, { timeout: 120000 });
  for (const [n, t] of [[0, 0], [1, 5.2], [2, 15.7]]) {
    await page.evaluate((t) => window.play.render(t), t);
    const f = `shots/set-${id}-${style}-${n}.jpg`;
    await page.locator('canvas').screenshot({ path: f, type: 'jpeg', quality: 88 });
    console.log(f);
  }
} finally { await browser.close(); }
