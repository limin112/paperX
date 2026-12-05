// Builds the workbench page for the website (see tools/export-site.mjs). The catalogue and films are copied by that script.
export default {
  publicDir: false,
  build: { target: 'esnext', rollupOptions: { input: { workbench: 'workbench.html' } } },
};
