// The wax-crayon look: a child pressing hard on rough drawing paper.
// Same contract as styles/paper.mjs (filters p0 p1 p2 p3 s1 s2 t).
//   - the edge wobbles and spills a little past the line, in grainy crumbs
//   - the paper's tooth (one fixed texture shared by every shape, as on a real sheet)
//     stays white where the wax skipped over it
//   - back-and-forth strokes of heavier wax, leaning a different way on neighbouring shapes
//   - a heavier, darker band just inside the edge, where the outline was gone over twice
// Speed: the strokes are a pattern drawn once (pulled into each filter with feImage), not
// computed per pixel; the filters use two cheap noises, no convolution and no lighting.
const PAPER = '#f7f1e3';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (v) => Math.round(v * 10) / 10;

// ---- the stroke tile -----------------------------------------------------------
// A seamless square of fat, blunt wax strokes laid in rows. Each row is a run of strokes
// that tilt a little one way then the other (the hand going back and forth); how hard
// the hand pressed swells and fades across the tile.
const T = 260;
function strokeTile(seed) {
  const R = rng(seed);
  const press = (x, y) => 0.5 + 0.5 * (0.6 * Math.sin((2 * Math.PI * x) / T + 1.3) * Math.sin((2 * Math.PI * y) / T) + 0.4 * Math.sin((4 * Math.PI * (x + y)) / T));
  const segs = [];
  for (let p = 0; p < T; p += 6.5) {
    let s = R() * T, flip = R() < 0.5 ? 1 : -1;
    const end = s + T;
    while (s < end - 10) {
      const l = 40 + R() * 70, q = p + (R() - 0.5) * 3, sm = s + l / 2;
      const cx = ((sm % T) + T) % T, cy = ((q % T) + T) % T;
      const o = Math.min(1, 0.25 + 0.75 * press(cx, cy) + (R() - 0.5) * 0.3);
      segs.push({ cx, cy, l, w: 3.2 + R() * 3.4, o, rot: flip * (2 + R() * 5) });
      flip = -flip;
      s += l * (0.55 + R() * 0.4); // overlapping, like strokes going over each other
    }
  }
  const groups = [[], [], [], [], []];
  for (const { cx, cy, l, w, o, rot } of segs) {
    if (o < 0.12) continue;
    const r = (rot * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
    const pt = (x, y, dx, dy) => `${f1(dx + x * c - y * sn)} ${f1(dy + x * sn + y * c)}`;
    const h = l / 2 + w;
    for (const dx of [cx - T, cx, cx + T]) for (const dy of [cy - T, cy, cy + T]) {
      if (dx + h < 0 || dx - h > T || dy + h < 0 || dy - h > T) continue;
      // a blunt stroke: fat in the middle, rounded ends
      groups[Math.min(4, Math.floor(o * 5))].push(`M${pt(-l / 2, -w * 0.3, dx, dy)}Q${pt(0, -w, dx, dy)} ${pt(l / 2, -w * 0.4, dx, dy)}Q${pt(l / 2 + w * 0.6, 0, dx, dy)} ${pt(l / 2, w * 0.4, dx, dy)}Q${pt(0, w, dx, dy)} ${pt(-l / 2, w * 0.3, dx, dy)}Q${pt(-l / 2 - w * 0.6, 0, dx, dy)} ${pt(-l / 2, -w * 0.3, dx, dy)}Z`);
    }
  }
  return groups.map((ds, i) => (ds.length ? `<path fill-opacity="${(0.3 + i * 0.17).toFixed(2)}" d="${ds.join('')}"/>` : '')).join('');
}
// one tile, leaned differently per filter
const LEAN = { a: 'rotate(-40)', b: 'rotate(35)', c: 'rotate(-62) scale(1.1)', d: 'rotate(8)', t: 'rotate(-45) scale(0.6)' };
const STROKE_DEFS = `<pattern id="cr-strokes" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><g fill="#000">${strokeTile(23)}</g></pattern>\n`
  + Object.entries(LEAN).map(([k, tf]) => `<pattern id="cr-${k}" href="#cr-strokes" patternTransform="${tf}"/>`
  + `<rect id="cr-${k}-r" x="-3000" y="-3000" width="12000" height="12000" fill="url(#cr-${k})"/>`).join('\n');

// ---- one crayon filter -----------------------------------------------------------
// rough: how far the edge wanders; spill: how far wax crumbs reach past it;
// rim: width of the pressed-hard band inside the edge; skip: how much paper shows (0..1);
// lean: which stroke pattern; m: filter margin in % of the bounding box
function crayonFilter(id, { rough = 7, spill = 2.5, rim = 3.5, skip = 0.5, seed = 1, lean = 'a', m = 20, streak = 0.38 }) {
  const thr = 0.45 + skip * 0.2; // higher = more paper shows
  return `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="${seed}" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="4" result="tn"/>
<feColorMatrix in="tn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 0 0 0 -0.5" result="tooth"/>
<feImage href="#cr-${lean}-r" result="strk"/>
<feComposite in="tooth" in2="strk" operator="arithmetic" k2="1" k3="${streak}" k4="0" result="cover"/>
<feComponentTransfer in="cover" result="holes"><feFuncA type="linear" slope="-7" intercept="${(thr * 7).toFixed(2)}"/></feComponentTransfer>
<feFlood flood-color="${PAPER}" flood-opacity="0.92"/><feComposite in2="holes" operator="in"/><feComposite in2="shape" operator="in" result="specks"/>
<feBlend in="shape" in2="shape" mode="multiply" result="deep"/>
<feComposite in="deep" in2="strk" operator="in" result="deepStrk0"/>
<feComponentTransfer in="deepStrk0" result="deepStrk"><feFuncA type="linear" slope="0.75"/></feComponentTransfer>
<feMorphology in="shape" operator="erode" radius="${rim}" result="inner"/>
<feComposite in="shape" in2="inner" operator="out" result="rimZone"/>
<feComposite in="deep" in2="rimZone" operator="in" result="rimC"/>
<feMorphology in="shape" operator="dilate" radius="${spill}" result="fat"/>
<feComposite in="fat" in2="shape" operator="out" result="fringe"/>
<feComponentTransfer in="tooth" result="crumbMask"><feFuncA type="discrete" tableValues="0 0 0 0 1 1"/></feComponentTransfer>
<feComposite in="fringe" in2="crumbMask" operator="in" result="crumbs"/>
<feMerge result="body"><feMergeNode in="crumbs"/><feMergeNode in="shape"/><feMergeNode in="deepStrk"/><feMergeNode in="rimC"/><feMergeNode in="specks"/></feMerge>
<feComposite in="rimZone" in2="holes" operator="in" result="edgeBite"/>
<feComposite in="body" in2="edgeBite" operator="out"/>
</filter>`;
}

const DEFS = `<defs>
${STROKE_DEFS}
${crayonFilter('p0', { rough: 8, seed: 3, lean: 'a', m: 10 })}
${crayonFilter('p1', { rough: 7, seed: 7, lean: 'b', m: 12 })}
${crayonFilter('p2', { rough: 7.5, seed: 12, lean: 'c', m: 12 })}
${crayonFilter('p3', { rough: 6.5, seed: 19, lean: 'd', m: 12 })}
${crayonFilter('s1', { rough: 4.5, spill: 2, rim: 2.5, seed: 5, lean: 'b', m: 30 })}
${crayonFilter('s2', { rough: 4.5, spill: 2, rim: 2.5, seed: 9, lean: 'a', m: 30 })}
${crayonFilter('t', { rough: 2.5, spill: 1.2, rim: 1.6, skip: 0.25, seed: 2, lean: 't', m: 60, streak: 0.3 })}
</defs>`;

export default {
  name: 'crayon',
  label: '蜡笔',
  ground: '#f1ead9',
  defs: () => DEFS,
};
