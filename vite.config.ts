import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// El juego se entrega como un único HTML que se abre con doble clic,
// por eso imágenes y código se incrustan en el archivo.
/** Identifica la versión en las notas de prueba. */
function version(): string {
  const day = new Date().toISOString().slice(0, 16);
  try {
    return `${execSync('git rev-parse --short HEAD').toString().trim()} · ${day}`;
  } catch {
    return day;
  }
}

// `vite build --mode itch` arma la versión pública, sin las herramientas de notas.
export default defineConfig(({ mode }) => ({
  define: { __BUILD__: JSON.stringify(version()), __NOTES__: JSON.stringify(mode !== 'itch') },
  base: './',
  assetsInclude: ['**/*.bin'],
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 4000 },
}));
