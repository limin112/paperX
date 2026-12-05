// The cut-paper look. A style is a plain object:
//   name, label         id and display name
//   ground              the colour of the surface drawings sit on (sheet background, previews)
//   groundCss           optional: a CSS background value used instead of ground on preview sheets,
//                       e.g. a data-URL texture tile, so the paper under the drawings has tooth
//   defs()              the <defs> block: it must define the filters p0 p1 p2 p3 s1 s2 t
//                         p0      the bottom shape of a drawing (in this style: no shadow of its own)
//                         p1..p3  ordinary large shapes (three variants so neighbours differ)
//                         s1, s2  small shapes
//                         t       tiny details (eyes, buttons, thin strips)
//   pathAttrs(fill, kind)  optional: extra SVG attributes for every shape, e.g. a pencil outline.
//                          kind is 'piece' (a shape with its own filter) or 'flat' (inside a layer)
// A drawing never names a style: the same character file renders in any of them.
const r1 = (v) => Math.round(v * 10) / 10;

// One paper filter. `rough` is how far the scissors wander, `lift` how high the
// piece sits above what is under it (its shadow), `grain` the fibre direction.
function paperFilter(id, { rough = 4, lift = 5, seed = 1, grain = 'h', shade = 0.4 }) {
  const fib = grain === 'h' ? '0.75 0.2' : '0.2 0.75';
  const m = lift === 0 ? 8 : lift < 2.5 ? 40 : lift < 4 ? 25 : 12;
  return `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${106 + 2 * m}%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="${seed}" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
<feTurbulence type="fractalNoise" baseFrequency="${fib}" numOctaves="3" seed="${seed + 20}" result="fib"/>
<feColorMatrix in="fib" type="matrix" values="0.2 0 0 0 0.9  0.2 0 0 0 0.9  0.2 0 0 0 0.9  0 0 0 0 1" result="fibG"/>
<feComposite in="fibG" in2="shape" operator="in" result="fibC"/>
<feBlend in="shape" in2="fibC" mode="multiply" result="body"/>
<feOffset in="shape" dy="${r1(Math.max(1.2, lift * 0.4))}" result="down"/>
<feComposite in="shape" in2="down" operator="out" result="topRim"/>
<feFlood flood-color="#fffaf0" flood-opacity="0.22"/><feComposite in2="topRim" operator="in" result="hi"/>
<feOffset in="shape" dy="${r1(-Math.max(1.2, lift * 0.4))}" result="up"/>
<feComposite in="shape" in2="up" operator="out" result="botRim"/>
<feFlood flood-color="#1c1208" flood-opacity="0.2"/><feComposite in2="botRim" operator="in" result="lo"/>
<feGaussianBlur in="shape" stdDeviation="${r1(lift * 0.85)}" result="blur"/>
<feOffset in="blur" dx="${r1(lift * 0.25)}" dy="${r1(lift)}" result="sh"/>
<feFlood flood-color="#1e1409" flood-opacity="${lift ? shade : 0}"/><feComposite in2="sh" operator="in" result="shadow"/>
<feMerge><feMergeNode in="shadow"/><feMergeNode in="body"/><feMergeNode in="hi"/><feMergeNode in="lo"/></feMerge>
</filter>`;
}

// p0: the bottom sheet (no shadow of its own, the 3D light gives it one)
// p1..p3: ordinary pieces, three fibre seeds;  s1,s2: small pieces;  t: tiny details
const DEFS = `<defs>
${paperFilter('p0', { rough: 4, lift: 0, seed: 3 })}
${paperFilter('p1', { rough: 4, lift: 5, seed: 7 })}
${paperFilter('p2', { rough: 4.5, lift: 5.5, seed: 12, grain: 'v' })}
${paperFilter('p3', { rough: 3.5, lift: 4.5, seed: 19 })}
${paperFilter('s1', { rough: 2.4, lift: 3, seed: 5 })}
${paperFilter('s2', { rough: 2.4, lift: 3, seed: 9, grain: 'v' })}
${paperFilter('t', { rough: 1.2, lift: 1.8, seed: 2, shade: 0.34 })}
</defs>`;


export default {
  name: 'paper',
  label: '彩纸叠层',
  ground: '#e9dcc3',
  defs: () => DEFS,
};
