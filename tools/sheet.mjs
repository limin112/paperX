// A character sheet: the figure, the head, expressions, poses, palette, in any style.
//   node tools/sheet.mjs [character] [--style paper]  ->  shots/sheet-<character>-<style>.png
import { chromium } from 'playwright-core';
import { CHARACTERS } from './paper/characters.mjs';
import { loadStyle } from './paper/kit.mjs';

const argv = process.argv.slice(2);
const styleName = argv.includes('--style') ? argv[argv.indexOf('--style') + 1] : 'paper';
const who = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--style') ?? 'mermaid';
const STYLE = await loadStyle(styleName);
const OUT = `shots/sheet-${who}-${styleName}.png`;

const who_ = CHARACTERS[who];
if (!who_) { console.error(`no character "${who}"; have: ${Object.keys(CHARACTERS).join(', ')}`); process.exit(1); }
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
// a figure: the character's layers stacked, cropped to a window of the 600x900 canvas
const fig = (spec = {}, { w = 300, crop = [0, 0, 600, 900] } = {}) => {
  const k = w / crop[2];
  const tilt = spec.tilt ?? 0;
  const imgs = who_.layers(spec).map((L) => `<img src="${uri(L.svg)}" style="position:absolute;left:${-crop[0] * k}px;top:${-crop[1] * k}px;width:${600 * k}px;${L.head && tilt ? `transform:rotate(${tilt}deg);transform-origin:${(who_.neck[0] / 600) * 100}% ${(who_.neck[1] / 900) * 100}%` : ''}">`).join('');
  return `<div style="position:relative;width:${w}px;height:${crop[3] * k}px;overflow:hidden;flex:none">${imgs}</div>`;
};
const HEAD = who_.headCrop;
const label = (t) => `<div style="font:500 20px 'PingFang SC';color:#6b5a48;text-align:center;margin-top:6px">${t}</div>`;
const html = `<body style="margin:0;background:${STYLE.groundCss ?? STYLE.ground ?? '#e9dcc3'};font-family:'PingFang SC',sans-serif;width:1900px">
<div style="padding:44px 56px 40px">
  <div style="display:flex;align-items:baseline;gap:20px"><div style="font:600 44px 'Songti SC','PingFang SC';color:#3b2c22">${who_.name}</div><div style="font:400 22px 'PingFang SC';color:#7a6753">画风：${STYLE.label ?? styleName} · 骨骼：${who_.skeleton} · 全部由代码画出</div></div>
  <div style="display:flex;gap:36px;margin-top:26px;align-items:flex-end">
    <div>${fig({}, { w: 470 })}${label('正面全身')}</div>
    <div>${fig({}, { w: 620, crop: HEAD })}${label('头部特写')}</div>
    <div style="flex:1">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px 18px">${who_.moods.map(([n, spec]) => `<div>${fig(spec, { w: 196, crop: HEAD })}${label(n)}</div>`).join('')}</div>
    </div>
  </div>
  <div style="display:flex;gap:26px;margin-top:34px;align-items:flex-end">
    ${who_.poses.map(([n, spec]) => `<div>${fig(spec, { w: 250 })}${label(n)}</div>`).join('')}
    <div style="flex:1;padding-bottom:30px">
      <div style="font:500 22px 'PingFang SC';color:#6b5a48;margin-bottom:12px">固定用色</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px 14px">${who_.palette.map(([n, c]) => `<div style="text-align:center"><div style="width:86px;height:86px;border-radius:14px;background:${c};box-shadow:0 3px 6px rgba(60,40,20,.25)"></div><div style="font:400 16px 'PingFang SC';color:#6b5a48;margin-top:5px">${n}</div></div>`).join('')}</div>
    </div>
  </div>
</div></body>`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1900, height: 1200 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.waitForTimeout(500);
  await page.locator('body').screenshot({ path: OUT });
  console.log(OUT);
} finally { await browser.close(); }
