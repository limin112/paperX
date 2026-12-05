// Small server-side helpers shared by the preview server (5183) and the filming server (5184).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { execFile } from 'node:child_process';

// GET /api/files -> { cast: [...], sets: [...], elements: [...], films: [...] } (file names without .mjs).
// Pages ask this instead of a build-time file list, so a file someone has just added is found at once.
export const filesApi = () => ({
  name: 'files-api',
  configureServer(server) {
    // Catalogue thumbnails are read from disk on every request. Vite lists the public folder once at start-up,
    // so a thumbnail made after that would otherwise come back as the HTML fallback page (a blank tile).
    const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8' };
    const root = resolve('public/catalog');
    server.middlewares.use('/catalog', (req, res, next) => {
      const file = resolve(root, '.' + decodeURIComponent((req.url ?? '/').split('?')[0]));
      const type = TYPES[extname(file)];
      if (!type || !file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) return next();
      res.setHeader('content-type', type);
      res.setHeader('cache-control', 'no-cache');
      res.end(readFileSync(file));
    });
    server.middlewares.use('/api/files', (req, res) => {
      const ls = (dir) => (existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.mjs')).map((n) => n.replace(/\.mjs$/, '')).sort() : []);
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify({ cast: ls('tools/paper/cast'), sets: ls('tools/paper/sets'), elements: ls('tools/paper/elements'), films: ls('universe/films') }));
    });
  },
});

export const workbenchApi = () => ({
  name: 'workbench-api',
  configureServer(server) {
    // rebuild the catalogue (new characters, places and elements show up in the workbench); builds run one after another.
    // /api/rebuild?all=1 also draws everything in the other styles, which takes a quarter of an hour the first time.
    let queue = Promise.resolve();
    const build = (all) => new Promise((done) => execFile('node', ['tools/catalog.mjs', ...(all ? ['--all-styles'] : [])], { timeout: 2400000, maxBuffer: 16 * 1024 * 1024 },
      (err, out, errOut) => done(err ? { error: (errOut || err.message).slice(-400) } : { ok: true, log: out.trim().split('\n').pop() })));
    server.middlewares.use('/api/rebuild', (req, res) => {
      res.setHeader('content-type', 'application/json; charset=utf-8');
      if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"error":"POST"}'); }
      const mine = queue.then(() => build((req.url ?? '').includes('all=1')));
      queue = mine;
      mine.then((r) => res.end(JSON.stringify(r)));
    });
  },
});

