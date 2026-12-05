// The face every character shares: big low-set eyes far apart, round cheeks, a small mouth.
// Characters live one per file in ./cast/ (and ./mermaid.mjs); they all call face() so the
// whole troupe looks like one family.
//
// face(options) returns { open: [...svg], blink: svg }: the features with the eyes open,
// and a "blink" overlay of closed eyes. Options: cx, cy (centre between the eyes), gap (half
// the distance between them), eye [rx, ry], pupil, look [x, y] in -1..1, iris, skin, lid (0..1,
// how far the upper lid comes down), lidColor, brow { dy, len, tilt, w, color, arch } or null,
// cheek { dx, dy, r, color, op } or null, mouth 'smile' | 'grin' | 'o' | 'smirk' | 'frown' | 'none',
// my (mouth below the eyes), mouthColor, nose, lashes.
import { C, ellipsePath, flat, flatStrip, layer, ribbon } from './kit.mjs';

export function face(o) {
  const { cx, cy, gap = 48, eye = [22, 26], look = [0, 0], pupil = 12, skin = C.snow, lid = 0, lidColor = skin,
    brow = null, cheek = { dx: 72, dy: 42, r: 21, color: C.blush, op: 0.78 }, mouth = 'smile', my = 62, mouthColor = C.lip,
    nose = true, noseColor = C.skinDeep, lashes = false, white = C.white, iris = C.ink } = o;
  const out = [];
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  if (cheek) out.push(layer('t', eyes.map(([, , s]) => flat(ellipsePath(cx + s * cheek.dx, cy + cheek.dy, cheek.r, cheek.ry ?? cheek.r), cheek.color)), { op: cheek.op ?? 0.8 }));
  out.push(layer('t', eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, eye[0], eye[1]), white))));
  out.push(...eyes.map(([ex, ey]) => {
    const px = ex + look[0] * (eye[0] - pupil - 1), py = ey + look[1] * (eye[1] - pupil - 1);
    return flat(ellipsePath(px, py, pupil, pupil * 1.06), iris) + flat(ellipsePath(px - pupil * 0.34, py - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 });
  }));
  if (lid > 0) {
    out.push(layer('t', eyes.map(([ex, ey]) => {
      // the lid is the top slice of a slightly larger eye shape, so its upper edge follows the eye
      const y = ey - eye[1] + 2 * eye[1] * lid, RX = eye[0] + 3, RY = eye[1] + 3;
      const w = RX * Math.sqrt(Math.max(0.02, 1 - ((y - ey) / RY) ** 2));
      return flat(`M ${ex - w} ${y} A ${RX} ${RY} 0 ${y > ey ? 1 : 0} 1 ${ex + w} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex - w} ${y} Z`, lidColor);
    })));
  }
  if (lashes) out.push(...eyes.map(([ex, ey, s]) => flatStrip(`M ${ex + s * (eye[0] - 2)} ${ey - eye[1] * 0.55} l ${s * 11} ${-8} M ${ex + s * (eye[0] + 1)} ${ey - eye[1] * 0.15} l ${s * 12} ${-3}`, C.ink, 3.4)));
  if (brow) {
    const { dy = -40, len = 30, tilt = 0, w = 6, color = C.ink, arch = 5 } = brow;
    out.push(layer('t', eyes.map(([ex, ey, s]) => {
      const a = [ex - s * len * 0.55, ey + dy + tilt], b = [ex, ey + dy - arch], c = [ex + s * len * 0.55, ey + dy - tilt * 0.6];
      return flat(ribbon([a, b, c], w, w * 0.55), color);
    })));
  }
  if (nose) out.push(flatStrip(`M ${cx - 5} ${cy + my * 0.44} q 5 7 11 0`, noseColor, 4));
  const y = cy + my;
  if (mouth === 'smile') out.push(flat(`M ${cx - 17} ${y - 4} Q ${cx} ${y + 16} ${cx + 17} ${y - 4} Q ${cx} ${y + 4} ${cx - 17} ${y - 4} Z`, mouthColor));
  if (mouth === 'grin') out.push(flat(`M ${cx - 26} ${y - 8} Q ${cx} ${y + 30} ${cx + 26} ${y - 8} Q ${cx} ${y - 1} ${cx - 26} ${y - 8} Z`, mouthColor), flat(`M ${cx - 20} ${y - 4} Q ${cx} ${y + 2} ${cx + 20} ${y - 4} Q ${cx} ${y + 9} ${cx - 20} ${y - 4} Z`, '#fff'));
  if (mouth === 'o') out.push(flat(ellipsePath(cx, y + 2, 9, 12), mouthColor));
  if (mouth === 'smirk') out.push(flat(`M ${cx - 16} ${y + 3} Q ${cx + 2} ${y + 9} ${cx + 19} ${y - 7} Q ${cx + 3} ${y + 1} ${cx - 16} ${y + 3} Z`, mouthColor));
  if (mouth === 'frown') out.push(flat(`M ${cx - 16} ${y + 6} Q ${cx} ${y - 10} ${cx + 16} ${y + 6} Q ${cx} ${y - 2} ${cx - 16} ${y + 6} Z`, mouthColor));
  // closed eyes, to lay over the open ones
  const blink = layer('t', eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, eye[0] + 2.5, eye[1] + 2.5), lidColor)))
    + eyes.map(([ex, ey]) => flatStrip(`M ${ex - eye[0] + 2} ${ey + 3} Q ${ex} ${ey + eye[1] * 0.55} ${ex + eye[0] - 2} ${ey + 3}`, C.ink, 4.2)).join('');
  return { open: out, blink };
}
