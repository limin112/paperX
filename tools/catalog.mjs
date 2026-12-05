// Builds the workbench catalogue: one JSON file listing every story, character, place, element,
// style and film, plus a thumbnail for each. Only thumbnails whose source file changed are redrawn
// (after changing how this file draws them, delete public/catalog to draw everything again).
//   node tools/catalog.mjs               ->  public/catalog/catalog.json and public/catalog/*   (pictures in the paper style)
//   node tools/catalog.mjs --all-styles  the same pictures in every other style too, under public/catalog/<style>/...,
//                                        so the workbench can show the whole library in that style (about a quarter of an hour the first time)
import { chromium } from 'playwright-core';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { loadStyle } from './paper/kit.mjs';

const OUT = 'public/catalog';
for (const d of ['', '/style', '/film']) mkdirSync(OUT + d, { recursive: true });
const mtime = (f) => (existsSync(f) ? statSync(f).mtimeMs : 0);
const stale = (out, ...src) => mtime(out) < Math.max(...src.map(mtime));
const list = (dir, ext = '.mjs') => (existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(ext)).sort() : []);
const GROUP = { sky: '天空', sea: '海洋', surface: '海面', cave: '洞穴', palace: '宫廷', street: '街道', farm: '农场', thumbelina: '拇指姑娘的世界', castle: '城堡', ice: '冰宫', shore: '海岸', snowqueen: '冰雪女王的世界', toys: '玩具房' };

// ---- stories ----------------------------------------------------------------------
const stories = list('universe/stories', '.json').map((f) => ({ ...JSON.parse(readFileSync(`universe/stories/${f}`, 'utf8')), file: `universe/stories/${f}` }));
for (const s of stories) if (s.cover) s.thumb = `catalog/story/${s.id}.jpg`;
const usedBy = (kind, id) => stories.filter((s) => (kind === 'actor' ? s.cast.some((c) => c.actor === id) : s.places.some((p) => p.set === id))).map((s) => s.id);

// ---- styles -----------------------------------------------------------------------
const styles = [];
for (const f of list('tools/paper/styles')) {
  const mod = (await import(`./paper/styles/${f}`)).default;
  styles.push({ id: mod.name, name: mod.label ?? mod.name, ground: mod.ground ?? '#e9dcc3', thumb: `catalog/style/${mod.name}.png`, file: `tools/paper/styles/${f}` });
}
await loadStyle('paper');
// Paper pictures live at catalog/<kind>/..., the same picture in another style at catalog/<style>/<kind>/...
const ALL_STYLES = process.argv.includes('--all-styles');
const styled = (path, st) => (st.id === 'paper' ? path : path.replace('catalog/', `catalog/${st.id}/`));
const want = styles.filter((st) => st.id === 'paper' || ALL_STYLES);
for (const st of styles) for (const d of ['char', 'set', 'el', 'story']) mkdirSync(`public/${styled(`catalog/${d}`, st)}`, { recursive: true });

// ---- characters -------------------------------------------------------------------
const { CHARACTERS } = await import('./paper/characters.mjs');
const SRC = { mermaid: 'tools/paper/mermaid.mjs' };
const characters = Object.entries(CHARACTERS).map(([id, c]) => ({
  id, name: c.name, skeleton: c.skeleton, status: 'ready', file: SRC[id] ?? `tools/paper/cast/${id}.mjs`,
  moods: c.moods.map((m) => m[0]), poses: c.poses.map((p) => p[0]), palette: c.palette,
  stories: usedBy('actor', id), thumb: `catalog/char/${id}.png`, head: `catalog/char/${id}-head.png`, sheet: existsSync(`shots/sheet-${id}-paper.png`) ? `catalog/char/${id}-sheet.jpg` : null,
  ...portraits(id),
}));
// The pictures a character was made from: the image model's reference (paper look) and, for some, an anime
// portrait drawn first. Shown as the character's face in the workbench, copied small into the catalogue.
function portraits(id) {
  const ref = `refs/${id}-ref.png`, base = id.replace(/-g$/, '');
  const art = [`refs/${id}-anime.png`, `refs/${base}-anime.png`].find(existsSync);
  return { portrait: existsSync(ref) ? `catalog/char/${id}-portrait.jpg` : null, art: art ? `catalog/char/${id}-anime.jpg` : null,
    _src: { portrait: existsSync(ref) ? ref : null, art, sheet: existsSync(`shots/sheet-${id}-paper.png`) ? `shots/sheet-${id}-paper.png` : null } };
}
mkdirSync(`${OUT}/char`, { recursive: true });
for (const c of characters) {
  for (const k of ['portrait', 'art', 'sheet']) if (c[k] && stale(`public/${c[k]}`, c._src[k]))
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', c._src[k], '-vf', k === 'sheet' ? 'scale=1600:-2' : 'scale=720:-2', '-q:v', '3', `public/${c[k]}`]);
  delete c._src;
}
for (const s of stories) for (const c of s.cast) if (!CHARACTERS[c.actor] && !characters.some((x) => x.id === c.actor)) characters.push({ id: c.actor, name: c.role, status: 'planned', stories: usedBy('actor', c.actor), owner: c.owner ?? s.owner });

// ---- places -----------------------------------------------------------------------
const places = [];
for (const f of list('tools/paper/sets')) {
  const id = f.replace(/\.mjs$/, '');
  try {
    const { set } = await import(`./paper/sets/${f}`);
    const els = [...new Set(set.layers.flatMap((L) => (L.items ?? []).map((it) => it.el).filter((e) => typeof e === 'string')))];
    places.push({ id, name: set.name, status: 'ready', size: set.size, marks: Object.keys(set.marks ?? {}), elements: els, stories: usedBy('set', id), thumb: `catalog/set/${id}.jpg`, file: `tools/paper/sets/${f}` });
  } catch (e) { console.warn(`sets/${f} did not load: ${e.message}`); }
}
for (const s of stories) for (const p of s.places) if (!places.some((x) => x.id === p.set)) places.push({ id: p.set, name: p.use, status: 'planned', stories: usedBy('set', p.set), owner: p.owner ?? s.owner });

// ---- elements ---------------------------------------------------------------------
const elements = [];
const DRAW = {};   // element name -> the function that draws it (in whatever style is loaded)
for (const f of list('tools/paper/elements')) {
  const group = f.replace(/\.mjs$/, '');
  try {
    const mod = await import(`./paper/elements/${f}`);
    for (const [name, draw] of Object.entries(mod.files ?? {})) {
      const out = `${OUT}/el/${name}.svg`;
      DRAW[name] = draw;
      let text = null;
      if (stale(out, `tools/paper/elements/${f}`, 'tools/paper/kit.mjs', 'tools/paper/styles/paper.mjs')) { text = draw(); writeFileSync(out, text); }
      const m = (text ?? readFileSync(out, 'utf8')).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      elements.push({ id: name, name: name.replace(/^el-/, ''), group, groupName: GROUP[group] ?? group, size: [Number(m[1]), Number(m[2])], usedIn: places.filter((p) => p.elements?.includes(name)).map((p) => p.id), thumb: `catalog/el/${name}.png`, svg: `catalog/el/${name}.svg`, file: `tools/paper/elements/${f}` });
    }
  } catch (e) { console.warn(`elements/${f} did not load: ${e.message}`); }
}

// ---- films ------------------------------------------------------------------------
// A film file is out/<film id>-<style>[-tall].mp4. Its title comes from the film script when there is one.
const NAMED = { 'hook-five-styles': '开场镜头 · 五种画风连播', 'workbench-demo': '工作台操作演示', 'mermaid-opening': '海的女儿 · 开场（早期版本）' };
const films = [];
for (const f of list('out', '.mp4')) {
  const name = f.replace(/\.mp4$/, '');
  const tall = name.endsWith('-tall'), base = tall ? name.slice(0, -5) : name;
  const style = styles.find((st) => base.endsWith(`-${st.id}`));
  const id = style ? base.slice(0, -style.id.length - 1) : base;
  let title = NAMED[name] ?? NAMED[id] ?? null;
  if (!title && existsSync(`universe/films/${id}.mjs`)) { try { title = (await import(`../universe/films/${id}.mjs`)).film.title; } catch { /* keep the file name */ } }
  // whose voice it speaks with: GenAI TTS (the script's voices name ZenMux voices) or the Mac's own; none when nobody speaks
  let voice = null;
  if (existsSync(`universe/films/${id}.mjs`)) {
    try {
      const fm = (await import(`../universe/films/${id}.mjs`)).film;
      if (fm.scenes?.some((sc) => (sc.beats ?? []).some((bt) => bt.say || bt.caption))) voice = Object.values(fm.voices ?? {}).some((v) => v?.zen) ? 'genai' : 'mac';
    } catch { /* unknown */ }
  }
  // length, read from what ffmpeg prints about the file
  const m = (spawnSync('ffmpeg', ['-hide_banner', '-i', `out/${f}`], { encoding: 'utf8' }).stderr ?? '').match(/Duration: (\d+):(\d+):([\d.]+)/);
  const seconds = m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
  const story = stories.find((s) => s.id === id);
  films.push({ file: `out/${f}`, name, id, title: title ?? name, style: style?.name ?? null, voice, tall, seconds, story: story?.id ?? null, bytes: statSync(`out/${f}`).size, poster: story?.thumb && !tall ? story.thumb : `catalog/film/${name}.jpg` });
}
films.sort((a, b) => (a.story ? 0 : 1) - (b.story ? 0 : 1) || (b.seconds ?? 0) - (a.seconds ?? 0));
for (const fm of films) if (fm.seconds && fm.poster.startsWith('catalog/film/') && stale(`public/${fm.poster}`, fm.file)) {
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String((fm.seconds * (fm.story ? 0.22 : 0.8)).toFixed(2)), '-i', fm.file, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '3', `public/${fm.poster}`]);
  console.log(`public/${fm.poster}`);
}
for (const s of stories) s.film = films.find((fm) => fm.story === s.id && !fm.tall)?.name ?? null;

// ---- pictures ---------------------------------------------------------------------
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
const stack = (layers, w, crop) => { const k = w / crop[2]; return `<div style="position:relative;width:${w}px;height:${crop[3] * k}px;overflow:hidden">${layers.map((L) => `<img src="${uri(L.svg)}" style="position:absolute;left:${-crop[0] * k}px;top:${-crop[1] * k}px;width:${600 * k}px">`).join('')}</div>`; };
const jobs = [];        // drawn here: a page of SVG, photographed. html() runs with the job's style loaded
const coverJobs = [];   // drawn by the player: story covers
const setJobs = [];     // drawn by the player: places
const fileOf = Object.fromEntries(elements.map((e) => [e.id, e.file]));   // element name -> the file that draws it
for (const st of want) {
  const paper = st.id === 'paper';
  for (const c of characters) if (c.status === 'ready') {
    const src = [c.file, 'tools/paper/kit.mjs', 'tools/paper/cast.mjs', st.file];
    const thumb = `public/${styled(c.thumb, st)}`, face = `public/${styled(c.head, st)}`;
    if (stale(thumb, ...src)) jobs.push({ out: thumb, style: st.id, quiet: !paper, html: () => stack(CHARACTERS[c.id].layers({}), 480, CHARACTERS[c.id].thumbCrop ?? [0, 0, 600, 900]) });
    if (stale(face, ...src)) jobs.push({ out: face, style: st.id, quiet: !paper, html: () => stack(CHARACTERS[c.id].layers({}), 160, CHARACTERS[c.id].headCrop) });
  }
  // elements: the grid shows a small picture (a few hundred drawings with filters are slow to paint); the drawing itself is kept for the close look
  for (const e of elements) {
    const svg = `public/${styled(e.svg, st)}`, png = `public/${styled(e.thumb, st)}`;
    if (!stale(png, e.file, 'tools/paper/kit.mjs', st.file)) continue;
    const k = Math.min(240 / e.size[0], 240 / e.size[1], 1);
    jobs.push({ out: png, style: st.id, quiet: true, html: () => {
      if (!paper) writeFileSync(svg, DRAW[e.id]());   // the paper drawing was written when the elements were listed
      return `<img src="${uri(readFileSync(svg, 'utf8'))}" style="display:block;width:${Math.max(8, Math.round(e.size[0] * k))}px;height:${Math.max(8, Math.round(e.size[1] * k))}px">`;
    } });
  }
  // story covers: a moment of the story's film, or the scene staged in the story file
  for (const s of stories) if (s.thumb) {
    const out = `public/${styled(s.thumb, st)}`;
    const src = [s.file, st.file, 'src/play/director.js', ...(s.cover.film ? [`universe/films/${s.cover.film}.mjs`] : [`tools/paper/sets/${s.cover.scene.place}.mjs`, ...Object.values(s.cover.scene.cast).map((c) => SRC[c.actor] ?? `tools/paper/cast/${c.actor}.mjs`)])];
    if (stale(out, ...src)) coverJobs.push({ id: s.id, style: st.id, out });
  }
  for (const p of places) if (p.status === 'ready') {
    const out = `public/${styled(p.thumb, st)}`;
    if (stale(out, p.file, st.file, ...new Set(p.elements.map((e) => fileOf[e]).filter(Boolean)))) setJobs.push({ id: p.id, style: st.id, out });
  }
}
// the styles tab: one face in each style
for (const st of styles) if (stale(`public/${st.thumb}`, st.file, 'tools/paper/mermaid.mjs')) jobs.push({ out: `public/${st.thumb}`, style: st.id, html: () => stack(CHARACTERS.mermaid.layers({}), 300, CHARACTERS.mermaid.headCrop) });

if (jobs.length || setJobs.length || coverJobs.length) {
  console.log(`drawing ${jobs.length} pictures, ${coverJobs.length} story covers, ${setJobs.length} places`);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] });
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 1 });
    let loaded = 'paper';
    for (const j of jobs) {
      if (j.style !== loaded) { await loadStyle(j.style); loaded = j.style; }
      await page.setContent(`<body style="margin:0;background:transparent"><div id="x" style="display:inline-block">${j.html()}</div></body>`);
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
      await page.locator('#x').screenshot({ path: j.out, omitBackground: true });
      if (!j.quiet) console.log(j.out);
    }
    await loadStyle('paper');
    if (setJobs.length || coverJobs.length) {
      const p2 = await browser.newPage({ viewport: { width: 960, height: 540 } });
      p2.on('pageerror', (e) => console.log('[pageerror]', e.message));
      const shoot = async (url, t, out, what) => {
        try {
          await p2.goto(`http://localhost:5184/play.html?${url}&film=1`);
          await p2.waitForFunction(() => window.play && window.play.ready, null, { timeout: 180000 });
          const data = await p2.evaluate((t) => { window.play.render(t ?? window.play.coverT); return document.getElementById('c').toDataURL('image/jpeg', 0.88); }, t);
          writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
          console.log(out);
        } catch (e) { console.warn(`${what}: no picture (${e.message.split('\n')[0]})`); }
      };
      for (const s of coverJobs) await shoot(`cover=${s.id}&style=${s.style}&w=1280`, null, s.out, `story ${s.id} in ${s.style}`);
      // a place is drawn at half resolution: the picture is small, and it is several times faster
      for (const s of setJobs) await shoot(`set=${s.id}&style=${s.style}&w=960&q=0.5`, 5.2, s.out, `place ${s.id} in ${s.style}`);
    }
  } finally { await browser.close(); }
}

// which styles the whole library has been drawn in (the workbench lets you switch between these)
const has = (path, st) => existsSync(`public/${styled(path, st)}`);
const complete = styles.filter((st) => characters.every((c) => c.status !== 'ready' || (has(c.thumb, st) && has(c.head, st)))
  && places.every((p) => p.status !== 'ready' || has(p.thumb, st)) && elements.every((e) => has(e.thumb, st) && has(e.svg, st)) && stories.every((s) => !s.thumb || has(s.thumb, st))).map((st) => st.id);
// the covers that are there, by style
for (const s of stories) if (s.thumb) s.covers = Object.fromEntries(styles.filter((st) => has(s.thumb, st)).map((st) => [st.id, styled(s.thumb, st)]));
// where the project lives, for the workbench's "how to use it" (package.json "repository"); empty until it is published
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const repo = (typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url) ?? '';
const catalog = { built: new Date().toISOString(), repo, styled: complete, stories, characters, places, elements, styles, films };
writeFileSync(`${OUT}/catalog.json`, JSON.stringify(catalog, null, 1));
const ready = (a) => a.filter((x) => x.status !== 'planned').length;
console.log(`catalogue: ${stories.length} stories, ${ready(characters)}/${characters.length} characters, ${ready(places)}/${places.length} places, ${elements.length} elements, ${styles.length} styles (${complete.length} drawn in full), ${films.length} films`);
