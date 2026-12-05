// A second dev server for filming and stills. It still notices saved files (so it never serves
// a stale drawing), but it does not push reloads to open pages, so a render is not interrupted
// while other people are saving drawings.
//   npx vite --config vite.film.config.mjs
import { filesApi } from './tools/vite-plugins.mjs';
export default { plugins: [filesApi()], server: { port: 5184, strictPort: true, hmr: false }, clearScreen: false };
