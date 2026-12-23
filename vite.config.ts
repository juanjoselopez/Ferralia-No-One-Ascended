import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// El juego se entrega como un único HTML que se abre con doble clic,
// por eso imágenes y código se incrustan en el archivo.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 4000 },
});
