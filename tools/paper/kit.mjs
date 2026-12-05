// Paper-cut drawing kit. Every shape is one piece of coloured paper: no outline,
// a slightly uneven scissor edge, visible fibre, a lit top edge, and a soft
// shadow on whatever lies under it. Drawings are plain SVG, so the book's
// rasteriser needs nothing new.

export const C = {
  paper: '#f4ead8', cream: '#f7eedd', white: '#fbf7ee',
  snow: '#fbeee2', skin: '#f3d3b4', skinDeep: '#e2b08a', tan: '#d99e72',
  blush: '#ee8463', lip: '#c9372c',
  ink: '#27242a', inkSoft: '#3a3640',
  red: '#d4452d', redDeep: '#a8301f', coral: '#e8714f',
  mustard: '#e5a82e', gold: '#d9a441', goldPale: '#f1d27a', amber: '#f4bd4a',
  teal: '#2f6f72', tealDeep: '#1f5053', tealPale: '#7fb1ac',
  slate: '#55718e', slateDeep: '#3a5270', sky: '#a9c4d6', night: '#27304a',
  moss: '#6c8756', mossDeep: '#48633f', leaf: '#8fa863', sage: '#b4c39a',
  plum: '#6b3a60', plumDeep: '#472641', mauve: '#a8789c',
  stone: '#bdb6a8', stoneDeep: '#948d80', stonePale: '#d3ccbd',
  sand: '#e0cba6', wood: '#8a5c3b', woodDeep: '#5f3d27', woodPale: '#b98a5e',
  grey: '#8b8d94', smoke: '#5b5d68',
};

const r1 = (v) => Math.round(v * 10) / 10;

// The look (paper, watercolour, crayon ...) is a style file under ./styles; see styles/paper.mjs.
// Drawings only say which shapes exist and what colour they are.
import paper from './styles/paper.mjs';
let STYLE = paper;
export function useStyle(style) { STYLE = style; }
export const currentStyle = () => STYLE;
export async function loadStyle(name = 'paper') {
  const mod = await import(`./styles/${name}.mjs`);
  STYLE = mod.default;
  return STYLE;
}
const extra = (fill, kind) => { const a = STYLE.pathAttrs?.(fill, kind); return a ? ' ' + a : ''; };

let pick = 0;
const nextBig = () => `p${1 + (pick++ % 3)}`;
const nextSmall = () => `s${1 + (pick++ % 2)}`;
// Shapes drawn inside inCharacter() belong to a character. A style may give a character's skin its own,
// calmer treatment (watercolour keeps faces clean instead of blotchy): it says which fills are skin
// (skinTone) and which filter they get (skinFilter). Styles that say nothing treat skin like any shape.
let SCOPE = null;
export function inCharacter(fn) { const was = SCOPE; SCOPE = 'character'; try { return fn(); } finally { SCOPE = was; } }
const filt = (f, fill) => {
  const base = f === 'big' || f === 'skin' ? nextBig() : f === 'small' ? nextSmall() : f;
  const sized = f === 'big' || f === 'small' || /^p[0-3]$|^s[12]$/.test(f);
  if (f === 'skin' || (SCOPE === 'character' && sized && fill && STYLE.skinTone?.(fill))) return STYLE.skinFilter?.(f === 'small' || /^s[12]$/.test(f) ? 'small' : 'big') ?? base;
  return base;
};

// ---- path builders ---------------------------------------------------------
// A smooth closed outline through points (Catmull-Rom). `k` 0 = corners, 1 = round.
export function blob(pts, k = 1) {
  const n = pts.length;
  let d = `M ${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += ` C ${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + ' Z';
}
export const poly = (pts) => `M ${pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(' L ')} Z`;
export const rrect = (x, y, w, h, r = 8) => {
  r = Math.min(r, w / 2, h / 2);
  return `M ${r1(x + r)} ${r1(y)} H ${r1(x + w - r)} Q ${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + r)} V ${r1(y + h - r)} Q ${r1(x + w)} ${r1(y + h)} ${r1(x + w - r)} ${r1(y + h)} H ${r1(x + r)} Q ${r1(x)} ${r1(y + h)} ${r1(x)} ${r1(y + h - r)} V ${r1(y + r)} Q ${r1(x)} ${r1(y)} ${r1(x + r)} ${r1(y)} Z`;
};
export const ellipsePath = (cx, cy, rx, ry = rx) =>
  `M ${r1(cx - rx)} ${r1(cy)} A ${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx + rx)} ${r1(cy)} A ${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx - rx)} ${r1(cy)} Z`;

// ---- pieces ----------------------------------------------------------------
const tf = (o) => (o.rot ? ` transform="rotate(${o.rot} ${o.at ? o.at.join(' ') : '0 0'})"` : o.transform ? ` transform="${o.transform}"` : '');
// a cut piece: path data + colour. o.f = 'big' | 'small' | 't' | 'p0' | 'skin' (a character's skin, whatever its colour)
export const piece = (d, fill, o = {}) =>
  `<path d="${d}" fill="${fill}"${extra(fill, 'piece')}${o.rule ? ` fill-rule="${o.rule}"` : ''} filter="url(#${filt(o.f ?? 'big', fill)})"${o.op != null ? ` opacity="${o.op}"` : ''}${tf(o)}/>`;
export const oval = (cx, cy, rx, ry, fill, o = {}) => piece(ellipsePath(cx, cy, rx, ry ?? rx), fill, { f: 'small', ...o, at: o.at ?? [cx, cy] });
export const box = (x, y, w, h, fill, o = {}) => piece(rrect(x, y, w, h, o.r ?? 6), fill, o);
// a paper strip along a line or curve (a thin cut ribbon)
export const strip = (d, color, width, o = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="${o.cap ?? 'round'}" stroke-linejoin="round" filter="url(#${filt(o.f ?? 't')})"${tf(o)}/>`;
// flat ink inside a piece (pupils, mortar lines): no shadow, no rim
export const flat = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${extra(fill, 'flat')}${o.rule ? ` fill-rule="${o.rule}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${tf(o)}/>`;
export const flatStrip = (d, color, width, o = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
// Several flat shapes cut from papers lying at the same height: one filter for the lot.
// f = 'big' | 'small' | 't' | 'p0' ...; children are flat() / flatStrip() strings.
export const layer = (f, kids, o = {}) => `<g filter="url(#${filt(f)})"${o.op != null ? ` opacity="${o.op}"` : ''}${tf(o)}>${kids.flat(9).join('')}</g>`;
// a ribbon: a strip of paper following a smooth line through the points
export function ribbon(pts, w0, w1 = w0) {
  const smooth = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, t2 = t * t, t3 = t2 * t;
      smooth.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  smooth.push(pts[n - 1]);
  const L = [], R = [];
  smooth.forEach((p, i) => {
    const a = smooth[Math.max(0, i - 1)], b = smooth[Math.min(smooth.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (smooth.length - 1))) / 2;
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  return poly([...L, ...R.reverse()]);
}
export const group = (id, body, attrs = '') => `<g id="${id}"${attrs ? ' ' + attrs : ''}>\n${Array.isArray(body) ? body.join('\n') : body}\n</g>`;

export function svg(w, h, body, attrs = '') {
  pick = 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${attrs ? ' ' + attrs : ''}>\n${STYLE.defs()}\n${Array.isArray(body) ? body.join('\n') : body}\n</svg>\n`;
}

// Deterministic random numbers, so drawings come out the same on every run.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
