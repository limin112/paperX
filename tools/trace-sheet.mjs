// Shared by the importers: find the pieces drawn on a sheet and trace each back into flat-colour outlines.
import { readFileSync } from 'node:fs';

export const uri = (f) => `data:image/${f.toLowerCase().endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(f).toString('base64')}`;

// ---- in the browser: find the pieces of a sheet; for each, its outline regions by colour ----------
export const analyse = async ([src, want]) => {
  const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('图片打不开')); img.src = src; });
  const W = img.naturalWidth, H = img.naturalHeight;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, W, H).data;
  const bg = [0, 0, 0]; let n = 0;   // the paper colour: the four corners
  for (const [cx, cy] of [[12, 12], [W - 13, 12], [12, H - 13], [W - 13, H - 13]]) for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const k = ((cy + j) * W + cx + i) * 4; bg[0] += d[k]; bg[1] += d[k + 1]; bg[2] += d[k + 2]; n++; }
  for (let k = 0; k < 3; k++) bg[k] /= n;
  const dist = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) dist[i] = Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]);
  const on = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += dist[(y + j) * W + x + i]; if (s / 9 > 8) on[y * W + x] = 1; }
  const label = new Int32Array(W * H), found = [], stack = [];
  for (let s = 0; s < W * H; s++) {
    if (!on[s] || label[s]) continue;
    const idn = found.length + 1; let x0 = W, y0 = H, x1 = 0, y1 = 0, area = 0; stack.push(s); label[s] = idn;
    while (stack.length) { const p = stack.pop(), x = p % W, y = (p / W) | 0; area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < W * H && on[q] && !label[q]) { label[q] = idn; stack.push(q); } }
    found.push({ id: idn, x0, y0, x1, y1, area });
  }
  const big = found.filter((f) => f.area > 1200).sort((a, b) => b.area - a.area).slice(0, want);
  big.sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
  const rows = []; for (const f of big) { const m = (f.y0 + f.y1) / 2; const row = rows.find((r) => Math.abs(r.m - m) < H * 0.16); if (row) { row.items.push(f); row.m = (row.m * (row.items.length - 1) + m) / row.items.length; } else rows.push({ m, items: [f] }); }
  rows.forEach((r) => r.items.sort((a, b) => a.x0 - b.x0));
  const bb = bg[0] * bg[0] + bg[1] * bg[1] + bg[2] * bg[2];

  const piece = (f) => {
    const pad = 4, x0 = Math.max(0, f.x0 - pad), y0 = Math.max(0, f.y0 - pad), w = Math.min(W - 1, f.x1 + pad) - x0 + 1, h = Math.min(H - 1, f.y1 + pad) - y0 + 1;
    const at = (x, y) => ((y0 + y) * W + x0 + x) * 4;
    // paper of this piece (1) or only the soft shadow the picture drew under it (2, dropped: styles draw their own)
    const kind = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (label[(y0 + y) * W + x0 + x] !== f.id) continue;
      const k = at(x, y), ratio = (d[k] * bg[0] + d[k + 1] * bg[1] + d[k + 2] * bg[2]) / bb;
      kind[y * w + x] = Math.hypot(d[k] - ratio * bg[0], d[k + 1] - ratio * bg[1], d[k + 2] - ratio * bg[2]) < 9 && ratio < 0.985 && ratio > 0.6 ? 2 : 1;
    }
    // grey or beige paper looks just like a shadow on beige paper; a real shadow is a thin band along the outside,
    // so shadow-like pixels far from the background are paper after all, and so is all shadow-like paper joined to them
    const far = 10, gap = new Int16Array(w * h).fill(far), ring = [];
    for (let i = 0; i < w * h; i++) if (!kind[i]) { gap[i] = 0; ring.push(i); }
    for (let r = 1; r < far && ring.length; r++) {
      const next = [];
      for (const p of ring) { const x = p % w; for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || gap[q] <= r) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue; gap[q] = r; next.push(q); } }
      ring.length = 0; ring.push(...next);
    }
    const back = [];
    for (let i = 0; i < w * h; i++) if (kind[i] === 2 && gap[i] >= far) { kind[i] = 1; back.push(i); }
    while (back.length) { const p = back.pop(), x = p % w; for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || kind[q] !== 2) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue; kind[q] = 1; back.push(q); } }
    // the few colours the piece is made of
    const bins = new Map();
    for (let i = 0; i < w * h; i++) { if (kind[i] !== 1) continue; const k = at(i % w, (i / w) | 0), key = ((d[k] >> 3) << 10) | ((d[k + 1] >> 3) << 5) | (d[k + 2] >> 3); const e = bins.get(key) ?? [0, 0, 0, 0]; e[0]++; e[1] += d[k]; e[2] += d[k + 1]; e[3] += d[k + 2]; bins.set(key, e); }
    const centres = [];
    for (const e of [...bins.values()].sort((a, b) => b[0] - a[0])) {
      const c = [e[1] / e[0], e[2] / e[0], e[3] / e[0]];
      const near = centres.find((o) => Math.hypot(o.c[0] - c[0], o.c[1] - c[1], o.c[2] - c[2]) < 46);
      if (near) { near.sum[0] += e[1]; near.sum[1] += e[2]; near.sum[2] += e[3]; near.n += e[0]; } else if (centres.length < 14) centres.push({ c, sum: [e[1], e[2], e[3]], n: e[0] });
    }
    const pal = centres.filter((o) => o.n >= 10).map((o) => o.sum.map((v) => v / o.n));
    let lab = new Int16Array(w * h).fill(-1);
    for (let i = 0; i < w * h; i++) { if (kind[i] !== 1) continue; const k = at(i % w, (i / w) | 0); let best = 0, bd = 1e9; for (let q = 0; q < pal.length; q++) { const dd = (d[k] - pal[q][0]) ** 2 + (d[k + 1] - pal[q][1]) ** 2 + (d[k + 2] - pal[q][2]) ** 2; if (dd < bd) { bd = dd; best = q; } } lab[i] = best; }
    for (let pass = 0; pass < 3; pass++) {   // a vote among neighbours removes paper grain
      const nx = new Int16Array(lab);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (lab[i] < 0) continue; const cnt = new Map(); for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const v = lab[i + j * w + k]; if (v >= 0) cnt.set(v, (cnt.get(v) ?? 0) + 1); } let bv = lab[i], bn = 0; for (const [v, c] of cnt) if (c > bn) { bn = c; bv = v; } nx[i] = bv; }
      lab = nx;
    }
    // regions of one colour, each as its outer outline
    const seen = new Uint8Array(w * h), regions = [];
    for (let s = 0; s < w * h; s++) {
      if (lab[s] < 0 || seen[s]) continue;
      const k0 = lab[s], px = [], st = [s]; seen[s] = 1; const sum = [0, 0, 0];
      while (st.length) { const p = st.pop(); px.push(p); const k = at(p % w, (p / w) | 0); sum[0] += d[k]; sum[1] += d[k + 1]; sum[2] += d[k + 2]; const x = p % w; for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || seen[q] || lab[q] !== k0) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue; seen[q] = 1; st.push(q); } }
      if (px.length < 14) continue;
      const inside = new Uint8Array(w * h); for (const p of px) inside[p] = 1;
      const is = (x, y) => x >= 0 && y >= 0 && x < w && y < h && inside[y * w + x];
      const next = new Map(), key = (x, y) => y * (w + 1) + x;
      const add = (xa, ya, xb, yb) => { const a = key(xa, ya); (next.get(a) ?? next.set(a, []).get(a)).push([xb, yb]); };
      for (const p of px) { const x = p % w, y = (p / w) | 0; if (!is(x, y - 1)) add(x, y, x + 1, y); if (!is(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (!is(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!is(x - 1, y)) add(x, y + 1, x, y); }
      let bestLoop = null, bestArea = 0;
      for (const [a0] of next) {
        while (next.get(a0)?.length) {
          const loop = []; let cx = a0 % (w + 1), cy = (a0 / (w + 1)) | 0; const sx = cx, sy = cy;
          for (let guard = 0; guard < 200000; guard++) { const arr = next.get(key(cx, cy)); if (!arr || !arr.length) break; const [xn, yn] = arr.pop(); loop.push([cx, cy]); cx = xn; cy = yn; if (cx === sx && cy === sy) break; }
          let area = 0; for (let i = 0; i < loop.length; i++) { const [xa, ya] = loop[i], [xb, yb] = loop[(i + 1) % loop.length]; area += xa * yb - xb * ya; }
          if (Math.abs(area) > bestArea) { bestArea = Math.abs(area); bestLoop = loop; }
        }
      }
      if (!bestLoop || bestLoop.length < 6) continue;
      const dp = (pts, eps) => { if (pts.length < 3) return pts; let far = 0, idx = 0; const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], len = Math.hypot(bx - ax, by - ay) || 1; for (let i = 1; i < pts.length - 1; i++) { const dd = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / len; if (dd > far) { far = dd; idx = i; } } if (far <= eps) return [pts[0], pts[pts.length - 1]]; return [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)]; };
      const half = bestLoop.length >> 1;
      const eps = px.length > 400 ? 1.7 : 1.1;   // big shapes a little smoother, small ones (eyes, buttons) keep their detail
      const simple = [...dp(bestLoop.slice(0, half + 1), eps).slice(0, -1), ...dp([...bestLoop.slice(half), bestLoop[0]], eps).slice(0, -1)];
      if (simple.length >= 3) regions.push({ area: px.length, colour: sum.map((v) => Math.round(v / px.length)), pts: simple });
    }
    regions.sort((a, b) => b.area - a.area);
    // where the solid paper is near the top and the bottom (to hang a limb by), and the dark round blobs (pupils)
    const mid = (ya, yb) => { let s = 0, m = 0; for (let y = ya; y < yb; y++) for (let x = 0; x < w; x++) if (kind[y * w + x] === 1) { s += x; m++; } return m ? s / m : w / 2; };
    const dark = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = at(x, y); if (kind[y * w + x] === 1 && d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11 < 95) dark[y * w + x] = 1; }
    const blobs = [], st2 = [], seen2 = new Uint8Array(w * h);
    for (let s = 0; s < w * h; s++) { if (!dark[s] || seen2[s]) continue; let a0 = w, b0 = h, a1 = 0, b1 = 0, ar = 0; st2.push(s); seen2[s] = 1; while (st2.length) { const p = st2.pop(), x = p % w, y = (p / w) | 0; ar++; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && dark[q] && !seen2[q]) { seen2[q] = 1; st2.push(q); } } blobs.push({ ar, box: [a0, b0, a1, b1] }); }
    blobs.sort((a, b) => b.ar - a.ar);
    // a small picture of what was cut, for the look sheet
    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const g2 = c2.getContext('2d'); const im = g2.createImageData(w, h);
    for (let i = 0; i < w * h; i++) if (kind[i] === 1) { const k = at(i % w, (i / w) | 0); im.data.set([d[k], d[k + 1], d[k + 2], 255], i * 4); }
    g2.putImageData(im, 0, 0);
    return { sheet: [x0, y0, w, h], topCx: mid(Math.round(h * 0.04), Math.round(h * 0.18)), botCx: mid(Math.round(h * 0.82), Math.round(h * 0.96)), pupils: blobs.slice(0, 2).filter((b) => b.ar > w * h * 0.004).map((b) => b.box), regions, png: c2.toDataURL('image/png') };
  };
  return { seen: found.filter((f) => f.area > 1200).length, rows: rows.map((r) => r.items.map(piece)) };
};

// ---- smooth closed paths, in canvas units --------------------------------------------------
export const r1n = (v) => Math.round(v * 10) / 10;
export const smooth = (pts) => {
  const n = pts.length; let s = `M ${r1n(pts[0][0])} ${r1n(pts[0][1])}`;
  for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], k = 0.5 / 3; s += ` C ${r1n(p1[0] + (p2[0] - p0[0]) * k)} ${r1n(p1[1] + (p2[1] - p0[1]) * k)} ${r1n(p2[0] - (p3[0] - p1[0]) * k)} ${r1n(p2[1] - (p3[1] - p1[1]) * k)} ${r1n(p2[0])} ${r1n(p2[1])}`; }
  return s + ' Z';
};
export const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
