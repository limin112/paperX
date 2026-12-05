// Everything a film can call on by name: rigs, places, elements, films.
// Files are imported by path at the moment they are asked for, so a character or place someone
// has just added works without restarting the server.
export { ELEMENTS } from './elements.js';
import { inCharacter } from '/tools/paper/kit.mjs';
const load = async (path, what) => { try { return await import(/* @vite-ignore */ `${path}?t=${Date.now()}`); } catch (e) { throw new Error(`${what} did not load (${path}): ${e.message}`); } };

// options are passed to the character's rig(): an outfit, a colour variant ...
export async function loadRig(id, options) {
  // rigs are built "as a character": a style may treat a character's skin on its own terms
  if (id === 'mermaid') { const m = await load('/tools/paper/mermaid.mjs', 'the mermaid'); return inCharacter(() => m.mermaidRig()); }
  const mod = await load(`/tools/paper/cast/${id}.mjs`, `character "${id}"`);
  if (!mod.rig) throw new Error(`character "${id}" has no rig()`);
  return inCharacter(() => mod.rig(options));
}
export async function loadSet(id) { return (await load(`/tools/paper/sets/${id}.mjs`, `place "${id}"`)).set; }
export async function loadFilm(id) {
  const film = structuredClone((await load(`/universe/films/${id}.mjs`, `film "${id}"`)).film);
  // if the film has been voiced, keep each line on screen until its voice has finished
  try {
    const r = await fetch(`/universe/films/${id}.voice.json?${Date.now()}`);
    if (r.ok && (r.headers.get('content-type') ?? '').includes('json')) {
      for (const v of await r.json()) { const b = film.scenes[v.scene]?.beats.find((x) => x.t === v.t && (x.caption ?? x.say) === v.text); if (b) b.for = Math.max(b.for ?? 0, v.dur + 0.5); }
    }
  } catch { /* not voiced yet */ }
  return film;
}
