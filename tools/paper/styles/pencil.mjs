// The coloured-pencil look (彩铅). Same contract as styles/paper.mjs.
// Every shape is laid down as pencil on drawing paper:
//   - a light layer of the colour mixed with paper white, with dense diagonal hatching on
//     top (the strokes are a pattern drawn here, pulled into the filter with feImage; each
//     filter leans them a little differently so neighbouring shapes don't line up);
//     dark colours also get a second, flatter set of strokes (cross-hatching)
//   - paper tooth: fine grain knocks small holes in the pigment
//   - a thin, slightly wobbly outline in the shape's own colour, darkened toward graphite
//   - no drop shadow
const r1 = (v) => Math.round(v * 100) / 100;
const GROUND = '#f5f0e4';
const PAPER_HEX = '#f8f4ea';
const PAPER = [0xf8, 0xf4, 0xea].map((v) => v / 255); // the white of the drawing paper

// deterministic random numbers (same as kit.rng; kept local so the style has no imports)
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- the hatch tile ----------------------------------------------------------
// A seamless square of short, tapered pencil strokes, all leaning the same way (with a
// little scatter in angle, weight and pressure). It becomes a <pattern> in user space, so
// stroke density is the same on every shape and every canvas size.
const T = 200; // tile size in user units
function hatchTile(angle, seed, { gap = 4 } = {}) {
  const R = rng(seed);
  const a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
  const segs = [];
  // rows of strokes in the stroke direction, then wrapped into the tile
  for (let p = 0; p < T; p += gap) {
    let s = R() * T;
    const end = s + T;
    while (s < end - 6) {
      const l = 36 + R() * 80;
      const q = p + (R() - 0.5) * 1.4, sm = s + l / 2;
      const cx = ((sm * ux + q * px) % T + T) % T, cy = ((sm * uy + q * py) % T + T) % T;
      const w = 1.05 + R() * 1.1, o = 0.5 + R() * 0.5, bow = (R() - 0.5) * 2, da = ((R() - 0.5) * 3 * Math.PI) / 180;
      segs.push({ cx, cy, l, w, o, bow, rot: angle + (da * 180) / Math.PI });
      s += l + 2 + R() * 12;
    }
  }
  // a stroke is a thin lens (heaviest in the middle, pointed at both ends), drawn again one
  // tile over wherever it crosses an edge so the tile wraps without seams. Strokes are
  // baked to absolute coordinates and grouped by pressure, to keep the defs small.
  const f1 = (v) => Math.round(v * 10) / 10;
  const byO = [[], [], [], []];
  for (const { cx, cy, l, w, o, bow, rot } of segs) {
    const r = (rot * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
    const pt = (x, y, dx, dy) => `${f1(dx + x * c - y * sn)} ${f1(dy + x * sn + y * c)}`;
    const h = l / 2 + 3;
    for (const dx of [cx - T, cx, cx + T]) for (const dy of [cy - T, cy, cy + T]) {
      if (dx + h < 0 || dx - h > T || dy + h < 0 || dy - h > T) continue;
      byO[Math.min(3, Math.floor((o - 0.5) * 8))].push(
        `M${pt(-l / 2, 0, dx, dy)}Q${pt(0, bow - w, dx, dy)} ${pt(l / 2, 0, dx, dy)}Q${pt(0, bow + w, dx, dy)} ${pt(-l / 2, 0, dx, dy)}Z`);
    }
  }
  return byO.map((ds, i) => `<path fill-opacity="${0.55 + i * 0.15}" d="${ds.join('')}"/>`).join('');
}
// One set of strokes, leaned differently per use: patterns share the strokes through href.
const HATCH = { a: 'rotate(-48)', b: 'rotate(-38)', c: 'rotate(-56)', t: 'rotate(-42)', x: 'rotate(-8) scale(1.2)' };
// Each pattern fills a big rect (it must reach past the widest canvas, ~6000 units); the filters pull that rect in with feImage, which draws it in
// the shape's own user space and only inside the filter region.
const HATCH_DEFS = `<pattern id="pencil-strokes" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><g fill="#000">${hatchTile(0, 11)}</g></pattern>\n`
  + Object.entries(HATCH).map(([k, tf]) => `<pattern id="pencil-${k}" href="#pencil-strokes" patternTransform="${tf}"/>`
  + `<rect id="pencil-${k}-r" x="-3000" y="-3000" width="12000" height="12000" fill="url(#pencil-${k})"/>`).join('\n');
const tiled = (img, result) => `<feImage href="#pencil-${img}-r" result="${result}"/>`;

// ---- one pencil filter -------------------------------------------------------
// wash   alpha of the even layer under the strokes (how much colour without hatching)
// hatch  how much the strokes add on top
// tint   how far the opaque base under the strokes is mixed toward paper white
// boost  extra stroke density on dark colours;  cross  the second stroke direction (dark colours)
// lift   how much lighter the base gets on dark colours (their contrast comes from the strokes)
// deepen for tiny dark details (brows): lay the full colour back over the base, scaled by darkness
// faint  sparse, slightly darker strokes on light colours (skin, cream), so they read as pencil too
// line   outline thickness (erode radius); 0 = no outline
// wob    how far the outline wanders
// tooth  how much the paper grain eats the pigment
function pencilFilter(id, { m = 8, img = 'a', cross = 0, boost = 0.9, lift = 0.4, deepen = 0, faint = 0.34, wash = 0.16, hatch = 1, tint = 0.44, line = 1.3, wob = 2.2, tooth = 1, seed = 1, dark = 0.5 }) {
  const xh = cross > 0 ? `
${tiled('x', 'xImg')}
<feDisplacementMap in="xImg" in2="warp" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="xRaw"/>
<feColorMatrix in="xRaw" type="matrix" values="0 0 0 ${cross} 0  0 0 0 ${cross} 0  0 0 0 ${cross} 0  0 0 0 0 1" result="xG"/>
<feComposite in="xG" in2="darkG" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="xD"/>
<feComposite in="strokesB" in2="xD" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="strokes"/>` : '';
  // the even, light layer under the strokes: the colour mixed with paper (opaque, so what lies beneath stays hidden)
  const w = tint, k = r1(1 - w);
  // grain value v (fractal noise, ~0.5 avg) -> clamp(a*v + b): mostly 1, holes where the paper dips
  const ta = r1(4 * tooth), tb = r1(1 - 0.42 * 4 * tooth);
  const out = line > 0 ? `
<feMorphology in="shape" operator="erode" radius="${line}" result="inner"/>
<feColorMatrix in="shape" type="matrix" values="${dark} 0 0 0 0.04  0 ${dark} 0 0 0.035  0 0 ${dark} 0 0.03  0 0 0 0.92 0" result="darkC"/>
<feComposite in="darkC" in2="inner" operator="out" result="rim"/>
<feComposite in="rim" in2="toothA" operator="in" result="rimT"/>
<feComposite in="rimT" in2="lineA" operator="in" result="outline"/>` : '';
  return `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="${seed}" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="${wob}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
<feColorMatrix in="shape" type="matrix" values="-0.39 -0.77 -0.14 0 1  -0.39 -0.77 -0.14 0 1  -0.39 -0.77 -0.14 0 1  0 0 0 0 1" result="darkG"/>
<feColorMatrix in="shape" type="matrix" values="0.6 1.18 0.22 0 -0.9  0.6 1.18 0.22 0 -0.9  0.6 1.18 0.22 0 -0.9  0 0 0 0 1" result="lightG"/>
${tiled(img, 'hImg')}
<feDisplacementMap in="hImg" in2="warp" scale="1.4" xChannelSelector="G" yChannelSelector="R" result="hRaw"/>
<feColorMatrix in="hRaw" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" result="hG"/>
<feColorMatrix in="warp" type="matrix" values="0 0 1.2 0 0.22  0 0 1.2 0 0.22  0 0 1.2 0 0.22  0 0 0 0 1" result="press"/>
<feColorMatrix in="warp" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1.4 0 0.05" result="lineA"/>
<feComposite in="hG" in2="press" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="strokes1"/>
<feComposite in="strokes1" in2="darkG" operator="arithmetic" k1="${boost}" k2="1" k3="0" k4="0" result="strokes${cross > 0 ? 'B' : ''}"/>${xh}
<feTurbulence type="fractalNoise" baseFrequency="0.4 0.34" numOctaves="2" seed="${seed + 40}" result="grain"/>
<feColorMatrix in="grain" type="matrix" values="${ta} 0 0 0 ${tb}  ${ta} 0 0 0 ${tb}  ${ta} 0 0 0 ${tb}  0 0 0 0 1" result="toothG"/>
<feColorMatrix in="toothG" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="toothA"/>
<feColorMatrix in="strokes" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${hatch} 0 0 0 ${wash}" result="densA"/>
<feComposite in="densA" in2="toothA" operator="in" result="dens2A"/>
<feComposite in="shape" in2="dens2A" operator="in" result="pigment"/>
<feComposite in="strokes1" in2="lightG" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lightS"/>
<feColorMatrix in="lightS" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${r1(2.6 * faint)} 0 0 0 ${r1(-0.75 * faint)}" result="lightA"/>
<feColorMatrix in="shape" type="matrix" values="0.66 0 0 0 0.03  0 0.64 0 0 0.02  0 0 0.62 0 0.01  0 0 0 1 0" result="lightC"/>
<feComposite in="lightC" in2="lightA" operator="in"/><feComposite in2="toothA" operator="in" result="lightP"/>
<feComponentTransfer in="toothA" result="holeA"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>
<feFlood flood-color="${PAPER_HEX}" flood-opacity="${r1(0.5 * tooth)}"/><feComposite in2="holeA" operator="in"/><feComposite in2="shape" operator="in" result="specks"/>
<feColorMatrix in="shape" type="matrix" values="${k} 0 0 0 ${r1(w * PAPER[0])}  0 ${k} 0 0 ${r1(w * PAPER[1])}  0 0 ${k} 0 ${r1(w * PAPER[2])}  0 0 0 1 0" result="tint"/>
<feColorMatrix in="darkG" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${lift} 0 0 0 0" result="liftA"/>
<feFlood flood-color="${PAPER_HEX}"/><feComposite in2="liftA" operator="in"/><feComposite in2="shape" operator="in" result="lifted"/>
${deepen > 0 ? `<feColorMatrix in="darkG" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${deepen} 0 0 0 0" result="deepA"/>
<feComposite in="shape" in2="deepA" operator="in" result="deep"/>` : ''}
${out}
<feMerge><feMergeNode in="tint"/><feMergeNode in="lifted"/>${deepen > 0 ? '<feMergeNode in="deep"/>' : ''}<feMergeNode in="specks"/><feMergeNode in="pigment"/><feMergeNode in="lightP"/>${line > 0 ? '<feMergeNode in="outline"/>' : ''}</feMerge>
</filter>`;
}

const DEFS = `<defs>
${HATCH_DEFS}
${pencilFilter('p0', { m: 8, img: 'a', cross: 1, seed: 3 })}
${pencilFilter('p1', { m: 8, img: 'b', cross: 1, seed: 7 })}
${pencilFilter('p2', { m: 8, img: 'c', cross: 1, seed: 12 })}
${pencilFilter('p3', { m: 8, img: 'a', cross: 1, seed: 19 })}
${pencilFilter('s1', { m: 22, img: 'c', seed: 5, wob: 1.6, line: 1.1 })}
${pencilFilter('s2', { m: 22, img: 'b', seed: 9, wob: 1.6, line: 1.1 })}
${pencilFilter('t', { m: 40, img: 't', seed: 2, wob: 1, line: 0.8, wash: 0.14, hatch: 1.1, tint: 0.5, boost: 1.6, lift: 0, deepen: 0.75, faint: 0.3, tooth: 0.6, dark: 0.72 })}
</defs>`;

export default {
  name: 'pencil',
  label: '彩铅',
  ground: GROUND,
  defs: () => DEFS,
};
