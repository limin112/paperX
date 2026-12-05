// Plays a film or shows a place.  /play.html?story=little-mermaid&style=paper[&ratio=9:16][&t=12][&film=1]
//                                 /play.html?set=seabed-garden&style=watercolor
//                                 /play.html?cover=snow-queen            the story's cover picture, held still
//                                 &q=0.5 draws everything at half resolution (thumbnails)
import { loadStyle } from '/tools/paper/kit.mjs';
const q = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
const tall = q.get('ratio') === '9:16';
canvas.width = Number(q.get('w') ?? (tall ? 1080 : 1920)); canvas.height = Math.round(canvas.width * (tall ? 16 / 9 : 9 / 16));
const g = canvas.getContext('2d');
await loadStyle(q.get('style') ?? 'paper');
if (q.has('q')) (await import('./stage2d.js')).setQuality(Number(q.get('q')));   // &q=0.5: coarser bitmaps, for small pictures
let scene, coverT = null;
if (q.has('set')) {
  // look at a place on its own: the whole set in frame, drifting slowly from side to side
  const { StageSet } = await import('./stage2d.js');
  const { ELEMENTS } = await import('./elements.js');
  const { loadSet } = await import('./registry.js');
  const def = await loadSet(q.get('set'));
  const set = await StageSet.load(def, ELEMENTS);
  const zoom = Number(q.get('zoom') ?? Math.max(1920 / def.size[0], 1080 / def.size[1]));
  scene = { duration: 20, render: (g, canvas, t) => {
    const room = Math.max(0, def.size[0] - 1920 / zoom) / 2, roomY = Math.max(0, def.size[1] - 1080 / zoom) / 2;
    set.draw(g, canvas, { x: def.size[0] / 2 + Math.sin(t * 0.3) * room, y: def.size[1] / 2 + Math.sin(t * 0.2) * roomY, zoom }, t);
  } };
} else {
  // a film written as data: universe/films/<id>.mjs, performed by the director
  const { buildFilm } = await import('./director.js');
  const { loadFilm } = await import('./registry.js');
  let film;
  if (q.has('cover')) {
    // a story's cover picture (universe/stories/<id>.json, "cover"): a moment of its finished film,
    // { film, t }, or one staged scene written in the story file, { scene, t }. No words on it.
    const story = await (await fetch(`/universe/stories/${q.get('cover')}.json?${Date.now()}`)).json();
    const c = story.cover ?? {};
    film = c.film ? await loadFilm(c.film) : { id: `cover-${story.id}`, scenes: [{ duration: 8, fade: false, beats: [], ...c.scene }] };
    for (const s of film.scenes) { delete s.title; s.beats = (s.beats ?? []).filter((b) => !b.caption && !b.say); }
    coverT = c.t ?? 3;
  } else film = await loadFilm(q.get('story') ?? 'little-mermaid');
  scene = await buildFilm(film);
  window.film = scene;
}
const draw = (t) => scene.render(g, canvas, Math.max(0, Math.min(scene.duration, t)));
window.play = { duration: scene.duration, render: draw, ready: true, coverT };
if (q.has('t')) draw(Number(q.get('t')));
else if (coverT !== null) draw(coverT);
else if (!q.has('film')) {
  const t0 = performance.now();
  const loop = (now) => { draw(((now - t0) / 1000) % (scene.duration + 1.5)); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
