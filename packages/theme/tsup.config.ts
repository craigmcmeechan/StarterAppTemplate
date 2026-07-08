import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** CSS files to copy from `src/` into `dist/` after the JS build. */
const cssFiles = ['tokens.css', 'base.css'];

/**
 * Build config for `@starter/theme`.
 *
 * Emits ESM + CJS + `.d.ts` from `src/index.ts`. After the JS build completes,
 * copies `src/tokens.css` and `src/base.css` into `dist/` so the
 * `./tokens.css` and `./base.css` export subpaths resolve. The CSS files are
 * added in a later substep (01.2+); the copy is a no-op until they exist, so
 * this substep's build does not fail on their absence.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  onSuccess: async () => {
    const distDir = resolve(__dirname, 'dist');
    mkdirSync(distDir, { recursive: true });
    for (const file of cssFiles) {
      const from = resolve(__dirname, 'src', file);
      if (existsSync(from)) {
        copyFileSync(from, join(distDir, file));
      }
    }
  },
});
