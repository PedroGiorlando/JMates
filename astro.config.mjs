import { defineConfig } from 'astro/config';

// Sitio 100% estático: cada guardado del panel admin commitea data/*.json
// → Vercel rebuildea. Las funciones de /api las despliega Vercel aparte.
export default defineConfig({
  trailingSlash: 'never',
  build: { format: 'file' },
});
