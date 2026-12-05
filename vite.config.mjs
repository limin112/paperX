// The preview server (port 5183): the book, the player and the workbench.
// The workbench page can ask it to rebuild the catalogue.
import { workbenchApi, filesApi } from './tools/vite-plugins.mjs';

export default {
  plugins: [workbenchApi(), filesApi()],
  server: { port: 5183, strictPort: true, hmr: { overlay: false }, watch: { ignored: ['**/out/**', '**/shots/**', '**/logs/**', '**/public/catalog/**', '**/universe/reports/**'] } },
  clearScreen: false,
};
