import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Recursively collects every `*.css` file under `src/`, returning each as a
 * path relative to `src/` (e.g. `atoms/button/button.css`). Used by the
 * `onSuccess` hook to mirror the per-component CSS folder structure into
 * `dist/`. Node 20's `readdirSync` supports `recursive: true`.
 *
 * @returns An array of `src/`-relative CSS paths (possibly empty).
 */
function collectCssFiles(): string[] {
  const srcDir = resolve(__dirname, 'src');
  if (!existsSync(srcDir)) return [];
  const entries = readdirSync(srcDir, { recursive: true });
  return entries
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.replace(/\\/g, '/'))
    .filter((entry) => entry.endsWith('.css'))
    .filter((entry) => {
      const abs = resolve(srcDir, entry);
      return existsSync(abs) && statSync(abs).isFile();
    });
}

/**
 * Build config for `@starter/ui-core`.
 *
 * Emits ESM + CJS + `.d.ts` from `src/index.ts`. The package depends on
 * `@starter/theme`, `@starter/ui-spec`, and `@starter/ui-renderer` (plus
 * React), so all of those are marked `external` (not bundled into the output).
 * `treeshake` lets consumers' bundlers drop unused components.
 *
 * CSS HANDLING: per-component `.css` files (e.g. `src/atoms/button/button.css`)
 * are NOT inlined into the JS — they are copied verbatim into `dist/` after
 * the JS build via the `onSuccess` hook, preserving the `src/` folder structure.
 * This keeps CSS as separate side-effect imports per component so consumers'
 * bundlers can tree-shake unused styles. The copy is a no-op when no CSS files
 * exist yet (they arrive in 04.2+), so this substep's build does not fail on
 * their absence. Mirrors the PV-005 pattern from `@starter/theme`, generalised
 * to a recursive glob.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom', '@starter/theme', '@starter/ui-spec', '@starter/ui-renderer'],
  onSuccess: async () => {
    const srcDir = resolve(__dirname, 'src');
    const distDir = resolve(__dirname, 'dist');
    if (!existsSync(srcDir)) return;
    mkdirSync(distDir, { recursive: true });
    const cssFiles = collectCssFiles();
    for (const relPath of cssFiles) {
      const from = resolve(srcDir, relPath);
      const to = join(distDir, relPath);
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(from, to);
    }
  },
});
