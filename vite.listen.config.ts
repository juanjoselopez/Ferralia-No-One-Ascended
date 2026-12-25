import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Página para escuchar la música sin jugar: `npm run listen` la deja en dist-listen/index.html. */
export default defineConfig({
  root: 'tools/listen',
  base: './',
  assetsInclude: ['**/*.bin'],
  plugins: [viteSingleFile()],
  build: { outDir: '../../dist-listen', emptyOutDir: true, assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 9000 },
});
