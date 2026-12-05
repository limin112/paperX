// Exports the workbench as a static website: the page, the catalogue pictures (as WebP) and the films (720p).
//   node tools/export-site.mjs <folder> [base] [--hide id,id]   e.g.  node tools/export-site.mjs ../mypage/paperX /paperX/
// The website copy only shows: no catalogue rebuild, no live scenes (those need the local servers).
// --hide leaves characters off the website (their cards, pictures and places in story casts); they stay in the library.
import { execFileSync, execFile } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, copyFileSync, writeFileSync, readFileSync, rmSync, renameSync, existsSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { promisify } from 'node:util';
import os from 'node:os';

const argv = process.argv.slice(2);
const hidden = argv.includes('--hide') ? argv.splice(argv.indexOf('--hide'), 2)[1].split(',') : [];
const [dest, base = '/paperX/'] = argv;
// a hidden character's own pictures, and films about it alone (named after it, like whale-girl-g-test)
const isHidden = (f) => hidden.some((id) => new RegExp(`(catalog/char/${id}[-.]|catalog/film/${id}-|out/${id}-)`).test(f.replace(/\\/g, '/')));
if (!dest) { console.error('usage: node tools/export-site.mjs <folder> [base]'); process.exit(1); }
const out = resolve(dest);
const FF = process.env.FFMPEG ?? 'ffmpeg';
const run = promisify(execFile);

// 1. the page
const tmp = resolve('logs/site-build');
rmSync(tmp, { recursive: true, force: true });
execFileSync('npx', ['vite', 'build', '--config', 'vite.site.config.mjs', '--base', base, '--outDir', tmp, '--emptyOutDir'], { stdio: 'inherit' });
mkdirSync(out, { recursive: true });
for (const n of readdirSync(tmp)) { rmSync(join(out, n), { recursive: true, force: true }); renameSync(join(tmp, n), join(out, n)); }
renameSync(join(out, 'workbench.html'), join(out, 'index.html'));

// 2. the catalogue: PNG -> WebP, JPG as is, SVG left out (the website shows the PNG instead)
const files = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : files.push(p); } };
walk('public/catalog');
const jobs = files.filter((f) => ['.png', '.jpg'].includes(extname(f)) && !isHidden(f));
// pictures and films of hidden characters left over from an earlier export come off the website too
for (const d of ['catalog/char', 'catalog/film', 'out']) if (existsSync(join(out, d))) for (const n of readdirSync(join(out, d))) if (isHidden(`${d}/${n}`)) rmSync(join(out, d, n));
let done = 0;
const pool = async (list, n, fn) => { const it = list.values(); await Promise.all(Array.from({ length: n }, async () => { for (const x of it) await fn(x); })); };
await pool(jobs, os.cpus().length, async (f) => {
  const to = join(out, f.replace(/^public\//, '')).replace(/\.png$/, '.webp');
  mkdirSync(dirname(to), { recursive: true });
  if (f.endsWith('.jpg')) copyFileSync(f, to);
  else await run(FF, ['-v', 'error', '-y', '-i', f, '-c:v', 'libwebp', '-quality', '82', '-compression_level', '5', to]);
  // a small copy for the cards in the grids (twice the size they are shown at, for sharp pictures on retina screens); the full picture is kept for the detail views
  const card = f.replace(/\\/g, '/').match(/catalog\/(?:[a-z]+\/)?(char|set|story|film)\/[^/]+$/);
  if (card && !/-(head|sheet)\.[a-z]+$/.test(f)) {
    await run(FF, ['-v', 'error', '-y', '-i', f, '-vf', `scale='min(${card[1] === 'char' ? 400 : 960},iw)':-2`, '-c:v', 'libwebp', '-quality', '78', to.replace(/\.(jpg|webp)$/, '.sm.webp')]);
  }
  if (++done % 500 === 0) console.log(`pictures ${done}/${jobs.length}`);
});
// 3. the films, 720p (the catalogue then gives their size on the website)
const cat = JSON.parse(readFileSync('public/catalog/catalog.json', 'utf8'));
cat.films = cat.films.filter((f) => !isHidden(f.file));
mkdirSync(join(out, 'out'), { recursive: true });
for (const f of cat.films) {
  const to = join(out, f.file);
  if (existsSync(to) && statSync(to).mtimeMs > statSync(f.file).mtimeMs) continue;
  const scale = f.tall ? 'scale=720:-2' : 'scale=-2:720';
  execFileSync(FF, ['-v', 'error', '-y', '-i', f.file, '-vf', scale, '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-maxrate', '1200k', '-bufsize', '2400k',
    '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', to]);
  console.log(`${f.file}  ${(statSync(to).size / 1e6).toFixed(1)} MB`);
}
for (const f of cat.films) f.bytes = statSync(join(out, f.file)).size;
cat.characters = cat.characters.filter((c) => !hidden.includes(c.id));
for (const st of cat.stories ?? []) if (Array.isArray(st.cast)) st.cast = st.cast.filter((c) => !hidden.includes(c.actor ?? c.id ?? c));
writeFileSync(join(out, 'catalog/catalog.json'), JSON.stringify(cat).replace(/(catalog\/[^"]+)\.png"/g, '$1.webp"'));

console.log(`website in ${out}`);
