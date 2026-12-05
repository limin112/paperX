// The gouache look (水粉厚涂): opaque, matte, saturated paint as in a picture-book
// gouache illustration. No outlines and no shadows. Every shape is a few strokes of thick paint:
//   - stroke patches: stretched noise, bent by a slow warp, cut into a few value steps,
//     so the shape reads as overlapping brush strokes each a touch lighter or darker
//   - bristle lines: finer stretched noise in the same direction, faint
//   - brush loading: a broad lighter / darker drift across the shape
//   all three are laid on with soft-light, so dark paint gets lighter strokes and pale
//   paint darker ones, and the colour stays the one the drawing asked for
//   - the edge wobbles a little and breaks up where the brush ran dry: near the edge the
//     bristle noise decides whether paint is there, so a little ground shows through
//   - small shapes break up less; tiny details (eyes, mouths) keep a clean edge and use the
//     same noise as p1 (the face), so a skin-coloured eyelid melts into the skin under it
// See styles/paper.mjs for the contract.

// One gouache filter.
//   wob    how far the edge wanders (displacement scale)
//   dry    width of the dry, broken band along the edge (blur of the alpha)
//   bite   how hard the dry band bites into the paint (0 = clean edge)
//   tex    strength of strokes and bristles; load: strength of the broad drift
//   dir    'h' | 'v' stroke direction;  seed: which noise
function gouacheFilter(id, { wob = 4, dry = 2.6, bite = 1, tex = 1, load = 1, lin = 0.22, seed = 1, dir = 'h', m = 10 }) {
  const f = (a, b) => (dir === 'v' ? `${b} ${a}` : `${a} ${b}`);
  const ch = dir === 'v' ? ['A', 'B'] : ['B', 'A'];
  // contrast around mid grey: v -> c*v + (0.5 - c/2)
  const con = (c) => `${c} 0 0 0 ${(0.5 - c / 2).toFixed(3)}`;
  const grey = (row) => `${row}  ${row}  ${row}  0 0 0 0 1`;
  const step = [0.5 - 0.09 * tex, 0.5 - 0.035 * tex, 0.5, 0.5 + 0.03 * tex, 0.5 + 0.08 * tex].map((v) => v.toFixed(3)).join(' ');
  // dry band: alpha = k2*soft + k3*noise + k4, centred on the edge (soft 0.5, noise 0.5 -> 0.5);
  // k2 >= 1 + 2.6*bite keeps the inside fully opaque whatever the noise
  const k2 = +(1.2 + 2.6 * bite).toFixed(2);
  const edge = bite > 0 ? `
<feGaussianBlur in="shape" stdDeviation="${dry}" result="soft"/>
<feColorMatrix in="bris" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 2 0 0 -0.5" result="dryN"/>
<feComposite in="soft" in2="dryN" operator="arithmetic" k2="${k2}" k3="${(2.6 * bite).toFixed(2)}" k4="${(0.5 - k2 / 2 - 1.3 * bite).toFixed(2)}" result="dryA"/>
<feComposite in="shape" in2="dryA" operator="in" result="cut"/>` : `
<feOffset in="shape" result="cut"/>`;
  return `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="2" seed="${seed}" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="${wob}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
<feTurbulence type="fractalNoise" baseFrequency="${f(0.006, 0.026)}" numOctaves="2" seed="${seed + 30}" result="sRaw"/>
<feDisplacementMap in="sRaw" in2="warp" scale="40" xChannelSelector="${ch[0]}" yChannelSelector="${ch[1]}" result="strokes"/>
<feTurbulence type="fractalNoise" baseFrequency="${f(0.01, 0.2)}" numOctaves="2" seed="${seed + 60}" result="bRaw"/>
<feDisplacementMap in="bRaw" in2="warp" scale="40" xChannelSelector="${ch[0]}" yChannelSelector="${ch[1]}" result="bris"/>
<feColorMatrix in="strokes" type="matrix" values="${grey(con(2.6))}"/>
<feComponentTransfer result="sG"><feFuncR type="discrete" tableValues="${step}"/><feFuncG type="discrete" tableValues="${step}"/><feFuncB type="discrete" tableValues="${step}"/></feComponentTransfer>
<feColorMatrix in="bris" type="matrix" values="${grey(con(+(0.9 * tex).toFixed(2)))}" result="bG"/>
<feColorMatrix in="warp" type="matrix" values="${grey(`0 0 ${(1.4 * load).toFixed(2)} 0 ${(0.5 - 0.7 * load).toFixed(3)}`)}" result="lG"/>
<feComposite in="sG" in2="bG" operator="arithmetic" k2="0.6" k3="0.4" result="sb"/>
<feComposite in="sb" in2="lG" operator="arithmetic" k2="0.7" k3="0.3" result="brush"/>${edge}
<feComponentTransfer in="cut" result="solid"><feFuncA type="table" tableValues="1 1"/></feComponentTransfer>
<feBlend in="brush" in2="solid" mode="soft-light"/>
<feComposite in2="brush" operator="arithmetic" k2="1" k3="${lin}" k4="${(-lin / 2).toFixed(3)}"/>
<feComposite in2="cut" operator="in"/>
</filter>`;
}

const DEFS = `<defs>
${gouacheFilter('p0', { wob: 4, dry: 4, bite: 0.85, seed: 3, dir: 'v' })}
${gouacheFilter('p1', { wob: 4, dry: 3.6, bite: 0.85, seed: 7, dir: 'h' })}
${gouacheFilter('p2', { wob: 4.5, dry: 3.8, bite: 0.85, seed: 12, dir: 'v' })}
${gouacheFilter('p3', { wob: 3.5, dry: 3.4, bite: 0.8, seed: 19, dir: 'h' })}
${gouacheFilter('s1', { wob: 2.4, dry: 1.6, bite: 0.6, seed: 5, dir: 'h', tex: 0.85, load: 0.6, m: 20 })}
${gouacheFilter('s2', { wob: 2.4, dry: 1.6, bite: 0.6, seed: 9, dir: 'v', tex: 0.85, load: 0.6, m: 20 })}
${gouacheFilter('t', { wob: 0.6, bite: 0, seed: 7, dir: 'h', m: 30 })}
</defs>`;

export default {
  name: 'gouache',
  label: '水粉厚涂',
  ground: '#ece0c8',
  defs: () => DEFS,
};
