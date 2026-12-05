// Turns a sheet of props drawn by an image model into elements of this library (el-...), the same way
// import-character turns a character: the pieces are cut out and traced back into flat-colour shapes,
// so every style can draw them and places can use them like the hand-coded ones.
//
//   node tools/import-elements.mjs <theme> --sheet <png> --names <a,b,c,...> [--sheet <png> --names <...>] [--force]
//
// A sheet: a few props on a plain magenta background (#FF00FF), apart from each other, in rows; --names lists them in reading
// order (row by row, left to right). Writes tools/paper/elements/<theme>.mjs with elements el-<name>, and
// shots/import-el-<theme>.png (what was cut). Then: node tools/elements.mjs <theme>
import { chromium } from 'playwright-core';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { analyse, uri, smooth, hex } from './trace-sheet.mjs';

const argv = process.argv.slice(2);
const theme = argv[0];
const force = argv.includes('--force');
const sheets = [];
for (let i = 1; i < argv.length; i++) {
  if (argv[i] === '--sheet') sheets.push({ file: argv[i + 1] });
  if (argv[i] === '--names') { if (!sheets.length) break; sheets.at(-1).names = argv[i + 1].split(/[,，\s]+/).filter(Boolean); }
}
const usage = '用法：node tools/import-elements.mjs <主题> --sheet <元素图.png> --names <名字1,名字2,...> [--sheet ... --names ...] [--force]';
if (!theme || !/^[a-z][a-z0-9-]*$/.test(theme) || !sheets.length || sheets.some((s) => !s.names?.length)) { console.error(usage); process.exit(2); }
for (const s of sheets) {
  if (!existsSync(s.file)) { console.error(`找不到 ${s.file}`); process.exit(2); }
  for (const n of s.names) if (!/^[a-z][a-z0-9-]*$/.test(n)) { console.error(`名字只能用小写英文、数字和连字符：${n}`); process.exit(2); }
}
const target = `tools/paper/elements/${theme}.mjs`;
if (existsSync(target) && !force) { console.error(`${target} 已存在。要重新生成加 --force。`); process.exit(2); }

// element names are shared by the whole library
const names = sheets.flatMap((s) => s.names);
const dup = names.filter((n, i) => names.indexOf(n) !== i);
if (dup.length) { console.error(`名字重复：${dup.join('、')}`); process.exit(2); }
const taken = [];
for (const f of readdirSync('tools/paper/elements')) {
  if (f === `${theme}.mjs`) continue;
  const text = readFileSync(`tools/paper/elements/${f}`, 'utf8');
  for (const n of names) if (text.includes(`'el-${n}'`)) taken.push(`el-${n}（在 ${f} 里）`);
}
if (taken.length) { console.error(`这些名字库里已经有了，换一个：${taken.join('、')}`); process.exit(2); }

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const found = [];
try {
  const page = await browser.newPage(); await page.setContent('<body></body>');
  for (const s of sheets) {
    const A = await page.evaluate(analyse, [uri(s.file), s.names.length]);
    const pieces = A.rows.flat();
    if (pieces.length !== s.names.length || A.seen !== s.names.length) {
      console.error(`${s.file}：给了 ${s.names.length} 个名字，图上找到 ${A.seen} 块（取了 ${pieces.length} 块）。元素之间要分开，不能互相接触，也不能有碎屑。`);
      process.exitCode = 3;
    }
    pieces.forEach((p, i) => { if (s.names[i]) found.push({ name: s.names[i], p }); });
  }
  mkdirSync('shots', { recursive: true });
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.setContent(`<body style="margin:0;font:14px sans-serif;background:repeating-conic-gradient(#d9d2c3 0 25%,#f7f2e6 0 50%) 0 0/20px 20px"><div id="x" style="display:flex;flex-wrap:wrap;gap:16px;padding:16px;width:1460px;align-items:flex-end">${found.map(({ name, p }) => `<div style="text-align:center"><img src="${p.png}" style="height:${Math.min(200, p.sheet[3])}px;display:block"><span>${name}</span></div>`).join('')}</div></body>`);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  await page.locator('#x').screenshot({ path: `shots/import-el-${theme}.png` });
} finally { await browser.close(); }
if (process.exitCode) process.exit();

// tiny regions are paper grain or stray flecks: the shape under them shows through
const E = {};
let count = 0;
for (const { name, p } of found) {
  const [, , w, h] = p.sheet;
  const total = p.regions.reduce((s, r) => s + r.area, 0), least = Math.max(40, total * 0.0025);
  // the sheet is drawn on magenta so pale things (snow, clouds) cut cleanly; slivers of it left along the edges are dropped
  const magenta = (c) => Math.hypot(c[0] - 255, c[1], c[2] - 255) < 110;
  const shapes = p.regions.filter((r, i) => (i === 0 || r.area >= least) && !magenta(r.colour)).map((r) => [smooth(r.pts), hex(r.colour), r.area]);
  count += shapes.length;
  E[name] = { size: [w, h], shapes };
}

const js = `import { piece, svg } from '../kit.mjs';

const E = ${JSON.stringify(E)};

const FILTER = (i, area) => (i === 0 ? 'big' : area < 1500 ? 't' : area < 6000 ? 'small' : 'big');
const draw = ({ size, shapes }) => svg(size[0], size[1], shapes.map(([d, c, a], i) => piece(d, c, { f: FILTER(i, a) })));

export const files = Object.fromEntries(Object.entries(E).map(([name, e]) => [\`el-\${name}\`, () => draw(e)]));
`;
writeFileSync(target, js);
console.log(`${found.length} 个元素，描成了 ${count} 个形状：${found.map((f) => `el-${f.name}`).join('、')}`);
console.log(`写出 ${target}（${(js.length / 1024).toFixed(0)} KB）和 shots/import-el-${theme}.png`);
console.log(`下一步：node tools/elements.mjs ${theme}`);
