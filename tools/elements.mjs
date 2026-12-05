// A contact sheet of the reusable elements in one file, in any style.
//   node tools/elements.mjs <sky|sea|...> [--style paper]  ->  shots/elements-<file>-<style>.png
import { chromium } from 'playwright-core';
import { loadStyle } from './paper/kit.mjs';
const argv = process.argv.slice(2);
const styleName = argv.includes('--style') ? argv[argv.indexOf('--style') + 1] : 'paper';
const which = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--style');
if (!which) { console.error('usage: node tools/elements.mjs <file name without .mjs> [--style name]'); process.exit(1); }
const STYLE = await loadStyle(styleName);
const mod = await import(`./paper/elements/${which}.mjs`);
const cells = Object.entries(mod.files).map(([name, draw]) => {
  const text = draw();
  const [, w, h] = text.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  const k = Math.min(300 / w, 220 / h);
  return `<div style="width:320px;text-align:center"><div style="height:230px;display:flex;align-items:flex-end;justify-content:center"><img src="data:image/svg+xml;base64,${Buffer.from(text).toString('base64')}" style="width:${w * k}px;height:${h * k}px"></div><div style="font:400 17px 'PingFang SC';color:#6b5a48;margin-top:6px">${name} · ${w}×${h}</div></div>`;
});
const html = `<body style="margin:0;background:${STYLE.groundCss ?? STYLE.ground ?? '#e9dcc3'};width:1720px"><div style="padding:30px;display:flex;flex-wrap:wrap;gap:22px 16px">${cells.join('')}</div></body>`;
const out = `shots/elements-${which}-${styleName}.png`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1720, height: 1000 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('[err]', m.text()); });
  await page.setContent(html);
  await page.waitForTimeout(600);
  await page.locator('body').screenshot({ path: out });
  console.log(out);
} finally { await browser.close(); }
