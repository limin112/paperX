// Records a tour of the workbench, frame by frame: the stories, one story up close, the cast, a
// character sheet, places, elements, styles, and how to use it. The pointer is drawn on the page so its path is smooth.
//   node tools/record-workbench.mjs   ->  out/workbench-demo.mp4  (1600 x 900, 30 fps)
import { chromium } from 'playwright-core';
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'out/frames-workbench';
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let n = 0;
try {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5183/workbench.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('.card.story');
  await page.addStyleTag({ content: '#ptr{position:fixed;z-index:99999;left:0;top:0;width:26px;height:26px;pointer-events:none;transition:none} #ptr svg{display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))} #ptr.down svg{transform:scale(.82);transform-origin:4px 3px}' });
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'ptr'; d.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 3 L4 21 L9 16.5 L12.5 24 L15.5 22.6 L12 15.2 L19 15.2 Z" fill="#fff" stroke="#2a211b" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(d); });
  let cur = [820, 520];
  const put = async (x, y) => { cur = [x, y]; await page.mouse.move(x, y); await page.evaluate(([x, y]) => { document.getElementById('ptr').style.transform = `translate(${x - 4}px,${y - 3}px)`; }, [x, y]); };
  const frame = async (k = 1) => { for (let i = 0; i < k; i++) await page.screenshot({ path: `${dir}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); };
  const hold = (seconds) => frame(Math.round(seconds * 30));
  const ease = (u) => u * u * (3 - 2 * u);
  const moveTo = async (x, y, seconds = 0.55) => { const [x0, y0] = cur, k = Math.max(4, Math.round(seconds * 30)); for (let i = 1; i <= k; i++) { const u = ease(i / k); await put(x0 + (x - x0) * u, y0 + (y - y0) * u - Math.sin(Math.PI * u) * 14); await frame(); } };
  // scroll the page (or the open dialog) smoothly by `dy` pixels
  const scroller = () => (document.getElementById('dlg').open ? document.getElementById('dlg') : document.scrollingElement);
  const scrollBy = async (dy, seconds = 0.8) => {
    const y0 = await page.evaluate(`(${scroller})().scrollTop`), k = Math.round(seconds * 30);
    for (let i = 1; i <= k; i++) { await page.evaluate(`(${scroller})().scrollTop = ${y0 + dy * ease(i / k)}`); await frame(); }
  };
  // bring an element into view, then return its centre
  const centre = async (sel) => {
    const loc = page.locator(sel).first();
    const r = await loc.evaluate((el) => { const b = el.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }; });
    if (r.top < 150) await scrollBy(r.top - 260, 0.5); else if (r.bottom > 850) await scrollBy(r.bottom - 700, 0.5);
    const b = await loc.boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const click = async (sel, pause = 0.35) => {
    const [x, y] = await centre(sel);
    await moveTo(x, y);
    await page.evaluate(() => document.getElementById('ptr').classList.add('down')); await frame(3);
    await page.mouse.click(x, y);
    await page.evaluate(() => document.getElementById('ptr').classList.remove('down')); await frame(2);
    await hold(pause);
  };
  await put(...cur); await hold(1.2);
  await moveTo(800, 330, 0.7); await hold(0.5);
  for (const st of ['watercolor', 'crayon', 'pencil', 'gouache', 'paper']) await click(`.sty[data-style="${st}"]`, 1.1);   // the whole library in another style
  await scrollBy(430, 1.1); await hold(0.6);
  await click('.card.story[data-id="snow-queen"]', 1.3);          // one story up close
  for (const n of [2, 4, 1]) await click(`.look:nth-child(${n})`, 0.9);   // the same scene in other styles
  await moveTo(800, 620, 0.5); await scrollBy(520, 1.3); await hold(1.0); await scrollBy(420, 1.1); await hold(1.0);
  await click('#dlgx', 0.3);
  await click('[data-tab="characters"]', 0.9);
  await click('.sty[data-style="watercolor"]', 1.2);
  await moveTo(760, 560, 0.5); await scrollBy(700, 1.3); await hold(0.5);
  await click('.card[data-id="sea-witch"]', 1.8);                 // a character sheet
  await click('#dlgx', 0.3);
  await click('[data-tab="places"]', 0.8);
  await click('.sty[data-style="crayon"]', 1.2);
  await moveTo(800, 600, 0.5); await scrollBy(900, 1.5); await hold(0.5);
  await click('[data-tab="elements"]', 0.7);
  await click('.sty[data-style="paper"]', 0.8);
  await moveTo(800, 600, 0.4); await scrollBy(1100, 1.5); await hold(0.4);
  await click('[data-tab="styles"]', 1.3);
  await click('[data-tab="films"]', 1.0);
  await click('#installCopy', 1.8);                               // the install line, top right
  await click('#how', 2.6);                                       // how to install it
  await click('#dlg .steps li:nth-child(4) .say:nth-of-type(1) button', 1.6);
  await hold(1.0);
} finally { await browser.close(); }
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'out/workbench-demo.mp4']);
rmSync(dir, { recursive: true, force: true });
console.log(`${n} frames (${(n / 30).toFixed(1)} s) -> out/workbench-demo.mp4`);
