// Every reusable element by name: { 'el-sun': () => svgText, ... }.
// The list of element files comes from the server at load time, so new files are picked up without a restart.
const { elements } = await (await fetch('/api/files')).json();
export const ELEMENTS = {};
for (const name of elements) {
  try { Object.assign(ELEMENTS, (await import(/* @vite-ignore */ `/tools/paper/elements/${name}.mjs`)).files ?? {}); }
  catch (e) { console.warn(`elements/${name}.mjs did not load: ${e.message}`); }
}
