# A character made from one finished picture instead of traced parts, so it looks exactly like the drawing.
# The body is the whole picture without its arms; the arms are separate pieces hung at the shoulders; each other
# expression is the face cut out of a copy of the picture where only the expression changed (aligned to the body
# first, then feathered in). The head and legs do not move on their own: arms, expressions, hops and sways do.
#   python3 tools/picture-character.py <config.json>   ->  tools/paper/cast/<id>.mjs
# config: { "id", "name", "body": png, "faces": { "happy": png, ... }, "arms": png (four pieces in a row:
#           left upper, left fore, right upper, right fore), "shoulders": [[x, y], [x, y]] (in body pixels),
#           "arm_length": px from shoulder to fingertips, "face": [cx, cy, rx, ry] (ellipse in body pixels) }
import base64, json, os, subprocess, sys
import numpy as np

FF = os.environ.get('FFMPEG', 'ffmpeg')
cfg = json.load(open(sys.argv[1]))

def load(path):
    w, h = probe(path)
    o = subprocess.run([FF, '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(o, np.uint8).reshape(h, w, 4).copy()

def probe(path):
    import re
    e = subprocess.run([FF, '-i', path], capture_output=True, text=True).stderr
    w, h = re.search(r', (\d{2,5})x(\d{2,5})', e).groups()
    return int(w), int(h)

def webp(img):
    h, w = img.shape[:2]
    out = subprocess.run([FF, '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{w}x{h}', '-i', '-', '-c:v', 'libwebp', '-quality', '92',
                          '-pix_fmt', 'yuva420p', '-f', 'webp', '-'], input=img.tobytes(), capture_output=True, check=True).stdout
    return 'data:image/webp;base64,' + base64.b64encode(out).decode()

def cut_background(img, tol=18):
    """alpha = 0 for the paper background reachable from the border"""
    rgb = img[..., :3].astype(np.int16)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    near = np.abs(rgb - bg).max(axis=2) < tol
    reach = np.zeros_like(near)
    reach[0, :] = near[0, :]; reach[-1, :] = near[-1, :]; reach[:, 0] = near[:, 0]; reach[:, -1] = near[:, -1]
    while True:
        grown = reach.copy()
        grown[1:] |= reach[:-1]; grown[:-1] |= reach[1:]; grown[:, 1:] |= reach[:, :-1]; grown[:, :-1] |= reach[:, 1:]
        grown &= near
        if (grown == reach).all(): break
        reach = grown
    keep = ~reach
    # one pixel in from the edge, softened, so no paper-coloured fringe shows
    inner = keep.copy(); inner[1:] &= keep[:-1]; inner[:-1] &= keep[1:]; inner[:, 1:] &= keep[:, :-1]; inner[:, :-1] &= keep[:, 1:]
    a = inner.astype(np.float32)
    soft = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    img[..., 3] = (np.minimum(soft, keep) * 255).astype(np.uint8)
    return img

def gray(img): return img[..., :3].astype(np.float32).mean(axis=2)

def align(base, other, cx, cy, rx, ry, reach=24):
    """shift (dx, dy) that best lays `other` on `base`, judged on a ring of hair around the face"""
    g0, g1 = gray(base), gray(other)
    y0, y1, x0, x1 = int(cy - ry * 1.6), int(cy + ry * 1.6), int(cx - rx * 1.5), int(cx + rx * 1.5)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    ring = (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) > 1.15
    best = (1e18, 0, 0)
    for step, rng, around in ((3, range(-reach, reach + 1, 3), (0, 0)), (1, range(-3, 4), None)):
        cands = [(dx, dy) for dx in rng for dy in rng] if around else [(best[1] + dx, best[2] + dy) for dx in rng for dy in rng]
        for dx, dy in cands:
            a = g0[y0:y1, x0:x1][ring]; b = g1[y0 - dy:y1 - dy, x0 - dx:x1 - dx][ring]
            d = float(np.abs(a - b).mean())
            if d < best[0]: best = (d, dx, dy)
    return best[1], best[2], best[0]

def face_patch(base, other, cx, cy, rx, ry):
    dx, dy, err = align(base, other, cx, cy, rx, ry)
    shifted = np.roll(np.roll(other, dy, 0), dx, 1)
    h, w = base.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    alpha = np.clip((1.0 - r) / 0.18, 0, 1)            # solid inside, fading over the outer 18 %
    patch = shifted.copy(); patch[..., 3] = (alpha * 255).astype(np.uint8)
    y0, y1, x0, x1 = int(cy - ry - 2), int(cy + ry + 2), int(cx - rx - 2), int(cx + rx + 2)
    return patch[y0:y1, x0:x1], (x0, y0), (dx, dy, err)

def pieces(sheet):
    """the separate pieces of a sheet, left to right, as (image, x0, y0)"""
    img = cut_background(sheet)
    solid = img[..., 3] > 0
    cols = np.where(solid.any(axis=0))[0]
    groups, start = [], cols[0]
    for a, b in zip(cols, cols[1:]):
        if b - a > 20: groups.append((start, a)); start = b
    groups.append((start, cols[-1]))
    out = []
    for x0, x1 in groups:
        rows = np.where(solid[:, x0:x1 + 1].any(axis=1))[0]
        out.append((img[rows[0]:rows[-1] + 1, x0:x1 + 1], x0, rows[0]))
    return out

# ---- the body, placed on the 600 x 900 canvas with its feet on the ground -------------------------------
body = cut_background(load(cfg['body']))
ys, xs = np.where(body[..., 3] > 0)
top, bottom = ys.min(), ys.max()
GROUND, TOP = 868, 20
k = (GROUND - TOP) / (bottom - top)                    # body pixels -> canvas units
ox, oy = 300 - k * (xs.min() + xs.max()) / 2, GROUND - k * bottom
C = lambda x, y: [round(ox + k * x, 1), round(oy + k * y, 1)]
H, W = body.shape[:2]
img = lambda data, x, y, w, h: ['@img', data, *C(x, y), round(w * k, 1), round(h * k, 1), 0]

SHAPES = {'torso': [img(webp(body), 0, 0, W, H)]}
FACES = {}
cx, cy, rx, ry = cfg['face']
report = {}
for e, path in cfg['faces'].items():
    patch, (x0, y0), info = face_patch(body, load(path), cx, cy, rx, ry)
    FACES[e] = [img(webp(patch), x0, y0, patch.shape[1], patch.shape[0])]
    report[e] = info

# ---- arms: four pieces, upper above fore, scaled to the arm's length --------------------------------------
arm = pieces(load(cfg['arms']))
assert len(arm) == 4, f'arms sheet: found {len(arm)} pieces, want 4'
(ub, _, _), (fb, _, _), (uf, _, _), (ff, _, _) = arm
OVER = 0.12                                             # the forearm tucks this much (of the upper arm) under it
s = cfg['arm_length'] / (ub.shape[0] * (1 - OVER) + fb.shape[0])
PARTS, J = [], {}
for side, (up, fo), (sx, sy) in (('Back', (ub, fb), cfg['shoulders'][0]), ('Front', (uf, ff), cfg['shoulders'][1])):
    uw, uh, fw, fh = up.shape[1] * s, up.shape[0] * s, fo.shape[1] * s, fo.shape[0] * s
    ex, ey = sx, sy + uh * (1 - OVER) - uw * 0.15     # elbow
    SHAPES[f'upper{side}'] = [img(webp(up), sx - uw / 2, sy - uw * 0.15, uw, uh)]
    SHAPES[f'fore{side}'] = [img(webp(fo), ex - fw / 2, ey - fw * 0.1, fw, fh)]
    J[f'upper{side}'] = C(sx, sy); J[f'fore{side}'] = C(ex, ey)

FACE_PART = {'happy': ['mouth', 'grin'], 'surprised': ['mouth', 'o'], 'sad': ['mouth', 'frown'], 'shy': ['mouth', 'shy'], 'closed': ['eyes', 'shut']}
pivot = C(cx, cy + ry)
PARTS.append({'id': 'torso', 'parent': None, 'pivot': C((xs.min() + xs.max()) / 2, cy + ry * 2.2)})
for e in FACES: g, when = FACE_PART[e]; PARTS.append({'id': f'face-{e}', 'parent': 'torso', 'pivot': pivot, 'show': g, 'when': when, 'shapes': e})
for side in ('Back', 'Front'):
    PARTS.append({'id': f'upper{side}', 'parent': 'torso', 'pivot': J[f'upper{side}']})
    PARTS.append({'id': f'fore{side}', 'parent': f'upper{side}', 'pivot': J[f'fore{side}']})
headCrop = [round(v, 1) for v in (ox + k * (cx - rx * 2.2), oy + k * (cy - ry * 3.2), k * rx * 4.4, k * ry * 5.2)]

J2 = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
js = f'''// {cfg["name"]}（{cfg["id"]}）：用一张画好的图直接做成的角色，样子和图一模一样。由 tools/picture-character.py 生成。
// 身体是去掉手臂的整张图；手臂四段挂在肩上；别的表情是只改了表情的同一张图，对齐后剪下脸那一块。
// 头和腿不单独动：手臂、表情、跳、晃都能演。只有彩纸一种画风（图本身就是彩纸画法）。
import {{ svg }} from '../kit.mjs';

const SHAPES = {J2(SHAPES)};
const FACES = {J2(FACES)};
const PARTS = {J2(PARTS)};
// 手调：零件整体挪动 at: [dx, dy]、放大 scale（一个数，或 [横, 竖]）、转 turn 度（以 about: [x, y] 或零件的转轴为准）
const NUDGE = {{}};

const picture = ([, href, x, y, w, h]) => `<image href="${{href}}" x="${{x}}" y="${{y}}" width="${{w}}" height="${{h}}" preserveAspectRatio="none"/>`;
function bodyOf(p) {{
  const cut = (p.shapes ? FACES[p.shapes] : SHAPES[p.id] ?? []).map(picture);
  const n = NUDGE[p.id];
  if (!n) return cut;
  const [px, py] = n.about ?? p.pivot, [sx, sy] = [n.scale ?? 1].flat().concat(n.scale ?? 1).slice(0, 2), [dx, dy] = n.at ?? [0, 0];
  return [`<g transform="translate(${{dx}} ${{dy}}) rotate(${{n.turn ?? 0}} ${{px}} ${{py}}) translate(${{px}} ${{py}}) scale(${{sx}} ${{sy}}) translate(${{-px}} ${{-py}})">`, ...cut, '</g>'];
}}

export function rig() {{
  return {{
    name: '{cfg["id"]}', size: [600, 900], root: 'torso', feet: [300, {GROUND}],
    parts: PARTS.map((p) => ({{ id: p.id, parent: p.parent, pivot: p.pivot, ...(p.show ? {{ show: p.show, when: p.when }} : {{}}), svg: svg(600, 900, bodyOf(p)) }})),
  }};
}}

const rad = (d) => (d * Math.PI) / 180;
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const about = ([x, y], deg) => {{ const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; }};
function figure({{ mood = {{}}, pose = {{}}, shut = false }} = {{}}) {{
  const A = {{ upperFront: pose.front?.[0], foreFront: pose.front?.[1], upperBack: pose.back?.[0], foreBack: pose.back?.[1] }};
  const show = {{ mouth: mood.mouth ?? 'smile', eyes: shut ? 'shut' : 'open' }};
  const byId = Object.fromEntries(PARTS.map((p) => [p.id, p])), M = {{}};
  const m = (id) => M[id] ?? (M[id] = byId[id].parent ? mul(m(byId[id].parent), about(byId[id].pivot, A[id] ?? 0)) : about(byId[id].pivot, A[id] ?? 0));
  return PARTS.filter((p) => !p.show || show[p.show] === p.when).map((p) => `<g transform="matrix(${{m(p.id).map((v) => +v.toFixed(4)).join(' ')}})">${{bodyOf(p).join('')}}</g>`);
}}
export const character = {{
  name: '{cfg["name"]}',
  skeleton: '整图·生成（一张画好的图，手臂单独动；由图像模型画出）',
  neck: {J2(pivot)}, headCrop: {J2(headCrop)},
  layers: (spec = {{}}) => [{{ svg: svg(600, 900, figure(spec)) }}],
  moods: [['平常', {{}}], ['开心', {{ mood: {{ mouth: 'grin' }} }}], ['惊讶', {{ mood: {{ mouth: 'o' }} }}], ['难过', {{ mood: {{ mouth: 'frown' }} }}], ['害羞', {{ mood: {{ mouth: 'shy' }} }}], ['闭眼', {{ shut: true }}]],
  poses: [
    ['挥手', {{ mood: {{ mouth: 'grin' }}, pose: {{ front: [-118, -26] }} }}],
    ['双手捧着', {{ pose: {{ front: [-45, 150], back: [45, -150] }} }}],
    ['欢呼', {{ mood: {{ mouth: 'grin' }}, pose: {{ front: [-150, -14], back: [150, 14] }} }}],
    ['拍手', {{ mood: {{ mouth: 'grin' }}, pose: {{ front: [-30, 100], back: [30, -100] }} }}],
  ],
  palette: {J2(cfg.get("palette", []))},
}};
'''
open(f'tools/paper/cast/{cfg["id"]}.mjs', 'w').write(js)
print(f'tools/paper/cast/{cfg["id"]}.mjs', f'{len(js) // 1024} KB', 'canvas scale', round(k, 3))
for e, (dx, dy, err) in report.items(): print(f'  {e}: shifted {dx:+d},{dy:+d}  (left-over difference {err:.1f})')
