// Watercolour. Same contract as styles/paper.mjs: filters p0 p1 p2 p3 s1 s2 t.
// Every shape becomes a wash: the edge wanders and spills a little, the pigment
// pools darker along the rim, the colour inside is uneven (pale blooms, darker
// pools), granulates in the tooth of the paper, and a light pencil line runs
// round it, drawn with its own wobble so paint and line never quite agree.
// Two more filters, skin and skinS, are for the skin of characters: a clean wash (see the end of the file).
const r1 = (v) => Math.round(v * 100) / 100;

// One wash filter.
//   wob    how far the edge wanders (the spill)
//   rim    how much darker the pigment dries along the edge, 0..1
//   rimW   how wide that dark rim is
//   bloom  strength of pale / dark patches inside the wash
//   gran   strength of the granulation and paper tooth
//   line   pencil line width (0 = none)
//   m      filter region margin in % of the shape's box (small shapes need more)
function washFilter(id, { seed = 1, wob = 6, rim = 0.62, rimW = 2.4, bloom = 1, gran = 0.8, line = 1.7, m = 12, halo = 0.16, thin = 0.3, tide = 1, alpha = 1 }) {
  const lineSeed = seed + 40;
  const parts = [];
  // the edge: a slow wander plus a fine ragged one
  parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="${seed}" result="warp"/>`);
  parts.push(`<feDisplacementMap in="SourceGraphic" in2="warp" scale="${wob}" xChannelSelector="R" yChannelSelector="G" result="w1"/>`);
  parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="1" seed="${seed + 3}" result="warp2"/>`);
  parts.push(`<feDisplacementMap in="w1" in2="warp2" scale="${r1(wob * 0.45)}" xChannelSelector="G" yChannelSelector="R" result="shape"/>`);
  // pigment bleeding a little way into the damp paper
  if (halo) {
    parts.push(`<feGaussianBlur in="shape" stdDeviation="${r1(Math.max(1, wob * 0.5))}" result="hb"/>`);
    parts.push(`<feComponentTransfer in="hb" result="halo"><feFuncA type="linear" slope="${halo}"/></feComponentTransfer>`);
  }
  // uneven colour: pale blooms (R channel) and darker pools (B channel) of a slow noise
  parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.011 0.014" numOctaves="2" seed="${seed + 7}" result="mot"/>`);
  parts.push(`<feComponentTransfer in="shape" result="lift"><feFuncR type="linear" slope="1.2" intercept="0.13"/><feFuncG type="linear" slope="1.2" intercept="0.13"/><feFuncB type="linear" slope="1.2" intercept="0.12"/></feComponentTransfer>`);
  parts.push(`<feColorMatrix in="mot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${r1(3.2 * bloom)} 0 0 0 ${r1(-1.55 * bloom)}" result="paleN"/>`);
  parts.push(`<feComposite in="lift" in2="paleN" operator="in" result="pale"/>`);
  parts.push(`<feComponentTransfer in="shape" result="deep"><feFuncR type="gamma" exponent="1.7"/><feFuncG type="gamma" exponent="1.8"/><feFuncB type="gamma" exponent="1.7"/></feComponentTransfer>`);
  parts.push(`<feColorMatrix in="mot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 ${r1(2.2 * bloom)} 0 ${r1(-1.12 * bloom)}" result="poolN"/>`);
  parts.push(`<feComposite in="deep" in2="poolN" operator="in" result="pool"/>`);
  // backruns: hard-edged pale pools with a darker tide line where wet paint crept back
  if (tide) {
    parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="${seed + 27}" result="tn"/>`);
    parts.push(`<feColorMatrix in="tn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -8.1" result="tm"/>`);
    parts.push(`<feComposite in="tm" in2="shape" operator="in" result="tmS"/>`);
    parts.push(`<feMorphology in="tmS" operator="erode" radius="1.3" result="tmE"/>`);
    parts.push(`<feComposite in="tmS" in2="tmE" operator="out" result="tl"/>`);
    parts.push(`<feComposite in="lift" in2="tmE" operator="in" result="tpC"/>`);
    parts.push(`<feComponentTransfer in="tpC" result="tidePale"><feFuncA type="linear" slope="${r1(0.5 * tide)}"/></feComponentTransfer>`);
    parts.push(`<feComposite in="deep" in2="tl" operator="in" result="tlC"/>`);
    parts.push(`<feComponentTransfer in="tlC" result="tideLine"><feFuncA type="linear" slope="${r1(0.55 * tide)}"/></feComponentTransfer>`);
  }
  // the rim: pigment drying darker where the wash stops
  parts.push(`<feMorphology in="shape" operator="erode" radius="${rimW}" result="core"/>`);
  parts.push(`<feGaussianBlur in="core" stdDeviation="${r1(rimW * 0.45)}" result="coreB"/>`);
  parts.push(`<feComposite in="shape" in2="coreB" operator="out" result="edge"/>`);
  parts.push(`<feMorphology in="shape" operator="erode" radius="${r1(rimW * 3)}" result="mid"/>`);
  parts.push(`<feGaussianBlur in="mid" stdDeviation="${r1(rimW * 4)}" result="midB"/>`);
  parts.push(`<feComposite in="lift" in2="midB" operator="in" result="thinC"/>`);
  parts.push(`<feComponentTransfer in="thinC" result="thin"><feFuncA type="linear" slope="${thin}"/></feComponentTransfer>`);
  parts.push(`<feComponentTransfer in="edge" result="rimC"><feFuncR type="gamma" exponent="2.6" amplitude="0.92"/><feFuncG type="gamma" exponent="2.8" amplitude="0.9"/><feFuncB type="gamma" exponent="2.6" amplitude="0.88"/><feFuncA type="linear" slope="${rim}"/></feComponentTransfer>`);
  // granulation and paper tooth: tiny darker and paler flecks in the paint's own hue
  parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="2" seed="${seed + 11}" result="g"/>`);
  parts.push(`<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${r1(2.2 * gran)} 0 0 0 ${r1(-1.12 * gran)}" result="gDn"/>`);
  parts.push(`<feComposite in="deep" in2="gDn" operator="in" result="gD"/>`);
  parts.push(`<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 ${r1(2.2 * gran)} 0 0 ${r1(-1.14 * gran)}" result="gLn"/>`);
  parts.push(`<feComposite in="lift" in2="gLn" operator="in" result="gL"/>`);
  parts.push(`<feMerge result="gr"><feMergeNode in="gD"/><feMergeNode in="gL"/></feMerge>`);
  parts.push(`<feComposite in="gr" in2="shape" operator="in" result="grain"/>`);
  parts.push(`<feMerge result="paint0">${halo ? '<feMergeNode in="halo"/>' : ''}<feMergeNode in="shape"/><feMergeNode in="thin"/><feMergeNode in="pale"/><feMergeNode in="pool"/>${tide ? '<feMergeNode in="tidePale"/><feMergeNode in="tideLine"/>' : ''}<feMergeNode in="rimC"/><feMergeNode in="grain"/></feMerge>`);
  // a wash is never quite opaque: let a little of the paper through
  parts.push(`<feComponentTransfer in="paint0" result="paint"><feFuncA type="linear" slope="${alpha}"/></feComponentTransfer>`);
  // the pencil line, wobbling on its own so the paint over- and under-shoots it
  if (line) {
    parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="${lineSeed}" result="lw"/>`);
    parts.push(`<feDisplacementMap in="SourceAlpha" in2="lw" scale="${r1(wob * 0.9)}" xChannelSelector="R" yChannelSelector="G" result="la"/>`);
    parts.push(`<feMorphology in="la" operator="dilate" radius="${line}" result="laD"/>`);
    parts.push(`<feComposite in="laD" in2="la" operator="out" result="ring"/>`);
    parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves="2" seed="${lineSeed + 1}" result="pn"/>`);
    parts.push(`<feColorMatrix in="pn" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.17  3 0 0 0 -0.85" result="lead"/>`);
    parts.push(`<feComposite in="lead" in2="ring" operator="in" result="pencil"/>`);
    parts.push(`<feMerge><feMergeNode in="paint"/><feMergeNode in="pencil"/></feMerge>`);
  }
  return `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%" color-interpolation-filters="sRGB">\n${parts.join('\n')}\n</filter>`;
}

const DEFS = `<defs>
${washFilter('p0', { seed: 3, wob: 10, halo: 0 })}
${washFilter('p1', { seed: 7, wob: 9 })}
${washFilter('p2', { seed: 12, wob: 10 })}
${washFilter('p3', { seed: 19, wob: 8.5 })}
${washFilter('s1', { seed: 5, wob: 4, rimW: 1.8, line: 1.4, m: 30, thin: 0.22, gran: 0.7 })}
${washFilter('s2', { seed: 9, wob: 4, rimW: 1.8, line: 1.4, m: 30, thin: 0.22, gran: 0.7 })}
${washFilter('skin', { seed: 4, wob: 7, rim: 0.34, rimW: 2, bloom: 0, gran: 0.1, line: 1.6, halo: 0, thin: 0, tide: 0 })}
${washFilter('skinS', { seed: 6, wob: 3.5, rim: 0.34, rimW: 1.6, bloom: 0, gran: 0.1, line: 1.3, m: 30, halo: 0, thin: 0, tide: 0 })}
${washFilter('t', { seed: 2, wob: 1.6, rim: 0.6, rimW: 1.2, bloom: 0.5, gran: 0.5, line: 0, m: 45, halo: 0.1, thin: 0.12, tide: 0, alpha: 1 })}
</defs>`;

export default {
  name: 'watercolor',
  label: '水彩',
  ground: '#f4efe3',
  defs: () => DEFS,
  // A face painted as a blotchy wash looks dirty. A character's skin is one clean, even layer of paint:
  // no blooms, no backruns, almost no granulation; it keeps the wandering edge, a soft rim and the pencil line.
  skinTone: (fill) => { const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(fill); if (!m) return false; const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16)); return r >= 228 && g >= 185 && b >= 140 && r >= g && g >= b && r - b >= 18 && r - b <= 110; },
  skinFilter: (size) => (size === 'small' ? 'skinS' : 'skin'),
};
