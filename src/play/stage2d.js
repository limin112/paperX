// A small 2D stage for rigged paper puppets. Everything is a function of story time t:
// the same t always gives the same picture, so a scene can be scrubbed, replayed or filmed.
//
// Drawings (SVG, in whatever style is loaded) are rasterised once into bitmaps cropped to
// their ink; after that a frame only moves bitmaps, so every style plays at the same speed.

const RES = 1.6; // bitmap pixels per drawing unit
// Everything is drawn this much coarser or finer. A small picture (a thumbnail) does not need full-size
// bitmaps, and the styles with heavy filters take most of their time making them.
let QUALITY = 1;
export const setQuality = (k) => { QUALITY = k; };

export async function raster(svgText, res = RES) {
  res *= QUALITY;
  const m = svgText.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const w = Number(m[1]), h = Number(m[2]);
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * res); c.height = Math.ceil(h * res);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  // crop to the ink
  const a = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (a[(y * c.width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { canvas: null, x: 0, y: 0, w: 0, h: 0, full: [w, h] };
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(c.width - 1, x1 + 4); y1 = Math.min(c.height - 1, y1 + 4);
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, -x0, -y0);
  return { canvas: out, x: x0 / res, y: y0 / res, w: out.width / res, h: out.height / res, full: [w, h] };
}

const DEG = Math.PI / 180;

// A rigged character. pose = { x, y, scale, flip, rot, angles: { partId: degrees }, look: [-1..1, -1..1],
//   show: { eyes: 'open' | 'shut', mouth: 'smile' | ... },
//   top: ['upperBack', 'foreBack']   parts to draw last, in front of the body (a hug, clapping, holding with both hands)
//   alphas: { partId: 0..1 }         see-through parts (a glow fading in)
//   flipY: true                      upside down (a reflection in water) }
// A part marked `upright: true` in the rig keeps its drawing upright whatever its parents do (a candle, a potion).
export class Puppet {
  static async load(rig) {
    const p = new Puppet();
    p.rig = rig;
    p.parts = [];
    for (const part of rig.parts) p.parts.push({ ...part, bmp: await raster(part.svg) });
    p.byId = new Map(p.parts.map((q) => [q.id, q]));
    p.rootPivot = p.byId.get(rig.root).pivot;
    return p;
  }
  // matrix of a part in drawing units, parents first
  matrix(part, pose, memo) {
    if (memo.has(part.id)) return memo.get(part.id);
    const m = part.parent ? this.matrix(this.byId.get(part.parent), pose, memo).translate(0, 0) : new DOMMatrix();
    const [px, py] = part.pivot;
    if (part.slide) {
      const [lx, ly] = pose.look ?? [0, 0];
      m.translateSelf(lx * part.slide[0], ly * part.slide[1]);
    } else {
      let a = pose.angles?.[part.id] ?? 0;
      if (part.upright) a -= (Math.atan2(m.b, m.a) * 180) / Math.PI;
      if (a) { m.translateSelf(px, py); m.rotateSelf(a); m.translateSelf(-px, -py); }
    }
    memo.set(part.id, m);
    return m;
  }
  draw(g, view, pose) {
    const s = pose.scale ?? 1;
    const base = new DOMMatrix(view).translateSelf(pose.x, pose.y).rotateSelf(pose.rot ?? 0).scaleSelf(s * (pose.flip ? -1 : 1), s * (pose.flipY ? -1 : 1)).translateSelf(-this.rootPivot[0], -this.rootPivot[1]);
    const memo = new Map();
    const top = pose.top?.length ? new Set(pose.top) : null;
    const order = top ? [...this.parts.filter((q) => !top.has(q.id)), ...this.parts.filter((q) => top.has(q.id))] : this.parts;
    const whole = g.globalAlpha;
    for (const part of order) {
      if (!part.bmp.canvas) continue;
      if (part.show) { const want = pose.show?.[part.show] ?? (part.show === 'mouth' ? 'smile' : part.show === 'eyes' ? 'open' : undefined); if (want !== part.when) continue; }
      const m = base.multiply(this.matrix(part, pose, memo));
      g.setTransform(m);
      const a = pose.alphas?.[part.id];
      if (a != null) { if (a <= 0.004) continue; g.globalAlpha = whole * a; }
      g.drawImage(part.bmp.canvas, part.bmp.x, part.bmp.y, part.bmp.w, part.bmp.h);
      if (a != null) g.globalAlpha = whole;
    }
  }
}

// A plain picture placed in the world. o = { x, y, w (world units), anchor: [u, v], rot, flip, alpha, depth }
export class Sprite {
  static async load(svgText, res) { const s = new Sprite(); s.bmp = await raster(svgText, res); return s; }
  draw(g, view, o) {
    if (!this.bmp.canvas) return;
    const [fw, fh] = this.bmp.full;
    const k = (o.w ?? fw) / fw;
    const [au, av] = o.anchor ?? [0.5, 0.5];
    const m = new DOMMatrix(view).translateSelf(o.x, o.y).rotateSelf(o.rot ?? 0).scaleSelf(k * (o.flip ? -1 : 1) * (o.sx ?? 1), k * (o.sy ?? 1)).translateSelf(-au * fw, -av * fh);
    g.setTransform(m);
    if (o.alpha != null) g.globalAlpha = o.alpha;
    g.drawImage(this.bmp.canvas, this.bmp.x, this.bmp.y, this.bmp.w, this.bmp.h);
    g.globalAlpha = 1;
  }
}

// The camera looks at world point (x, y); zoom 1 shows `span` world units across the frame.
// depth < 1 moves slower than the camera (far away), depth > 1 faster (close to the lens).
export function viewMatrix(canvas, cam, depth = 1, span = cam.span ?? (canvas.width >= canvas.height ? 1920 : 1080)) {
  const k = (canvas.width / span) * cam.zoom;
  return new DOMMatrix().translateSelf(canvas.width / 2, canvas.height / 2).scaleSelf(k, k).translateSelf(-cam.x * depth, -cam.y * depth);
}

// ---- time helpers ---------------------------------------------------------------
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const ease = (u) => u * u * (3 - 2 * u);
export const easeOut = (u) => 1 - Math.pow(1 - u, 3);
export const span = (t, a, b) => clamp01((t - a) / (b - a));
// keys: [[t, value], ...] with numbers or arrays; eased between neighbours
export function key(keys, t, f = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const u = f(span(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1];
      return Array.isArray(a) ? a.map((v, k) => v + (b[k] - v) * u) : a + (b - a) * u;
    }
  }
  return keys[keys.length - 1][1];
}
// a repeatable random number for index i
export const rnd = (i, salt = 0) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };
export { DEG };

// ---- places ---------------------------------------------------------------------
// A place ("set") is data: layers from far to near, each a list of placed elements.
//   set = { name, size: [w, h], sky: [[y, colour], ...] | colour, marks: { name: [x, y] }, layers: [...] }
//   layer = { depth, items: [...] }  or  { actors: true }  (where the cast is drawn)
//           A place may have more than one cast layer: { actors: true, name: 'inFire' } sits wherever it is
//           listed, and a film puts a cast member there with `layer: 'inFire'` (behind the flames, inside the boat).
//   item  may carry `id`, so a film can move, hide or show it (several items may share an id and move together)
//   item  = { glow: { r, color } , x, y, alpha, pulse, flash }   a soft light drawn as a smooth gradient, no drawing needed
//   item  = { el: 'el-name' | () => svgText, x, y, w, anchor: [u, v] = [0.5, 1], rot, flip, alpha, res,
//             sway: { amp, speed, phase }   turn to and fro about the anchor (weed, flags)
//             bob:  { amp, speed, phase }   ride up and down (boats, floating things)
//             drift: { speed, from, to }    travel along x and come round again (fish, clouds)
//             pulse: { amp, speed, phase, even }  breathe in size (jellyfish); even: true grows evenly (lights)
//             drift may also carry `angle` (degrees; 90 falls straight down) and `fromY`, `toY` for rain and snow
//             flash: { speed, min, phase, sharp }  flicker in brightness; sharp: true gives short lightning flashes
//             rise:  { height, speed, phase }      float up from y by `height`, fading out, and start again (bubbles, sparks) }
// World units: x right, y down, origin at the set's top-left corner.
export class StageSet {
  static async load(def, elements = {}) {
    const s = new StageSet();
    s.def = def;
    const cache = new Map();
    for (const layer of def.layers) for (const it of layer.items ?? []) {
      if (it.glow) continue;
      const k = typeof it.el === 'string' ? it.el : it.el;
      if (!cache.has(k)) {
        const draw = typeof it.el === 'string' ? elements[it.el] : it.el;
        if (!draw) { console.warn(`set "${def.name}": no element ${it.el}`); cache.set(k, null); continue; }
        cache.set(k, Sprite.load(draw(), it.res ?? 1));
      }
      it._sprite = cache.get(k);
    }
    for (const layer of def.layers) for (const it of layer.items ?? []) it._sprite = await it._sprite;
    return s;
  }
  // over: { itemId: { x, y, dx, dy, alpha, hidden } }  changes a film makes to items that have an id
  draw(g, canvas, cam, t, drawActors, over = null) {
    const d = this.def;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height); // a place with a see-through sky must not pile up frames
    if (d.sky == null || d.sky === 'transparent') { /* leave it clear */ }
    else if (Array.isArray(d.sky)) {
      const V = viewMatrix(canvas, cam, 1);
      const y0 = V.transformPoint({ x: 0, y: d.sky[0][0] }).y, y1 = V.transformPoint({ x: 0, y: d.sky[d.sky.length - 1][0] }).y;
      const grad = g.createLinearGradient(0, y0, 0, y1);
      const span0 = d.sky[d.sky.length - 1][0] - d.sky[0][0];
      for (const [y, c] of d.sky) grad.addColorStop((y - d.sky[0][0]) / span0, c);
      g.fillStyle = grad;
    } else g.fillStyle = d.sky;
    if (d.sky != null && d.sky !== 'transparent') g.fillRect(0, 0, canvas.width, canvas.height);
    for (const layer of d.layers) {
      if (layer.actors) { drawActors?.(viewMatrix(canvas, cam, layer.depth ?? 1), layer.name); continue; }
      const V = viewMatrix(canvas, cam, layer.depth ?? 1);
      for (const it of layer.items) {
        if (!it._sprite && !it.glow) continue;
        const o = it.id && over ? over[it.id] : null;
        if (o?.hidden) continue;
        let x = (o?.x ?? it.x) + (o?.dx ?? 0), y = (o?.y ?? it.y) + (o?.dy ?? 0), rot = it.rot ?? 0, sx = 1;
        if (it.sway) rot += Math.sin(t * (it.sway.speed ?? 1) + (it.sway.phase ?? 0)) * it.sway.amp;
        if (it.bob) y += Math.sin(t * (it.bob.speed ?? 1) + (it.bob.phase ?? 0)) * it.bob.amp;
        let alpha = (it.alpha ?? 1) * (o?.alpha ?? 1);
        const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
        if (it.drift) {
          const a = ((it.drift.angle ?? 0) * Math.PI) / 180, d = t * it.drift.speed;
          if (it.drift.to != null) x = wrap(x + d * Math.cos(a), it.drift.from, it.drift.to);
          if (it.drift.toY != null) y = wrap(y + d * Math.sin(a), it.drift.fromY, it.drift.toY);
        }
        if (it.rise) { const u = (((t * (it.rise.speed ?? 0.3) + (it.rise.phase ?? 0)) % 1) + 1) % 1; y -= u * it.rise.height; alpha *= Math.min(1, u * 6) * (1 - u * u); }
        if (it.flash) {
          const w = Math.sin(t * (it.flash.speed ?? 3) + (it.flash.phase ?? 0));
          const k = it.flash.sharp ? Math.pow(Math.max(0, Math.sin(t * (it.flash.speed ?? 3) * 0.37 + (it.flash.phase ?? 0))), 24) * (0.6 + 0.4 * Math.sin(t * 43)) : 0.5 + 0.5 * w;
          alpha *= (it.flash.min ?? 0) + (1 - (it.flash.min ?? 0)) * k;
        }
        let sy = 1;
        if (it.pulse) { sx = 1 + Math.sin(t * (it.pulse.speed ?? 1) + (it.pulse.phase ?? 0)) * it.pulse.amp; sy = it.pulse.even ? sx : 2 - sx; }
        if (alpha <= 0.004) continue;
        if (it.glow) {
          const r = it.glow.r * sx;
          g.setTransform(V);
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          // fade to the glow's own colour at zero strength, so the edge does not drift toward white
          const col = it.glow.color ?? '#ffe9b0', hex = /^#([0-9a-f]{6})$/i.exec(col);
          gr.addColorStop(0, col);
          gr.addColorStop(1, hex ? `rgba(${parseInt(hex[1].slice(0, 2), 16)},${parseInt(hex[1].slice(2, 4), 16)},${parseInt(hex[1].slice(4, 6), 16)},0)` : 'rgba(255,255,255,0)');
          g.globalAlpha = alpha; g.globalCompositeOperation = it.glow.blend ?? 'screen'; g.fillStyle = gr;
          g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
          continue;
        }
        it._sprite.draw(g, V, { x, y, w: it.w, anchor: it.anchor ?? [0.5, 1], rot, flip: it.flip, alpha, sx, sy });
      }
    }
  }
}
