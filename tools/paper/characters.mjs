// What the sheet tool needs to know about each character: how to stack its layers for a given
// look, mood and pose, which layers belong to the head, and what to show.
import { C, svg, group, inCharacter } from './kit.mjs';
import { mermaidHead, mermaidBody, MER } from './mermaid.mjs';

export const CHARACTERS = {
  mermaid: {
    name: '小美人鱼', skeleton: '鱼尾（头、飘发、身体、带手肘的两臂、三节尾巴）', neck: [300, 450], headCrop: [30, 10, 540, 500],
    layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
      const h = mermaidHead(look, mood), b = mermaidBody(pose);
      return [
        { svg: svg(600, 900, [group('hair-back', h.hairBack)]), head: true },
        { svg: svg(600, 900, [b.back, b.costume]) },
        { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
        { svg: svg(600, 900, [b.front]) },
      ];
    },
    moods: [
      ['平常', {}], ['开心', { mood: { mouth: 'grin', brow: { dy: -58, len: 24, tilt: -6, w: 5, color: MER.hairDeep, arch: 6 } } }],
      ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: { dy: -64, len: 22, tilt: -7, w: 5, color: MER.hairDeep, arch: 7 } } }],
      ['难过', { mood: { mouth: 'frown', lid: 0.2, look: [-0.3, 0.7], brow: { dy: -50, len: 26, tilt: -12, w: 5, color: MER.hairDeep, arch: 0 } } }],
      ['害羞', { look: 1, mood: { mouth: 'smile', lid: 0.36, look: [0.6, 0.6], cheek: { dx: 118, dy: 52, r: 34, color: C.blush, op: 0.95 } } }], ['闭眼', { shut: true }],
    ],
    poses: [
      ['打招呼', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-96, -62], tail: [-6, 18, 14] }, tilt: 6 }],
      ['游动', { look: 1, pose: { front: [-46, -14], back: [52, 16], tail: [14, -28, -26] }, tilt: 8 }],
      ['捧在手心', { look: 0, mood: { look: [0, 0.7], mouth: 'smile' }, pose: { front: [-12, 112], back: [12, -112], tail: [0, 14, 12] } }],
      ['坐在礁石上', { look: -1, mood: { look: [-0.7, -0.3] }, pose: { front: [-18, 20], back: [24, 0], tail: [38, 30, 14] }, tilt: -5 }],
    ],
    palette: [['肤色', MER.skin], ['金发', MER.hair], ['发丝深金', MER.hairDeep], ['瞳色', MER.iris], ['腮红', C.blush], ['海星珊瑚', C.coral], ['鳞片青', MER.tail], ['鳞片浅', MER.tailPale], ['尾鳍', MER.fin]],
  },
};

// More characters live one per file in ./cast/<id>.mjs. Each file exports
//   character   the same shape as the entries above (name, skeleton, neck, headCrop, layers, moods, poses, palette)
//   rig()       the jointed parts for the player, like mermaidRig() in ../mermaid.mjs
// The sheet tool picks them up by file name: node tools/sheet.mjs <id>
if (typeof process !== 'undefined' && process.versions?.node) {
  const { readdirSync, existsSync } = await import('node:fs');
  const dir = new URL('./cast/', import.meta.url);
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.mjs')).sort()) {
      try { const mod = await import(`./cast/${f}`); if (mod.character) CHARACTERS[f.replace(/\.mjs$/, '')] = mod.character; }
      catch (e) { console.warn(`cast/${f} did not load: ${e.message}`); }
    }
  }
}

// Everything a character draws is drawn "as a character", so a style can treat its skin on its own terms
// (watercolour paints faces as one clean wash).
for (const c of Object.values(CHARACTERS)) { const draw = c.layers; c.layers = (spec) => inCharacter(() => draw.call(c, spec)); }
