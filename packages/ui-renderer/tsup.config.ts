import { defineConfig } from 'tsup';

/**
 * Build config for `@starter/ui-renderer`.
 *
 * Emits ESM + CJS + `.d.ts` from `src/index.ts`. The renderer is headless: it
 * depends only on `@starter/ui-spec` + React, so those are marked `external`
 * (not bundled into the output). `treeshake` drops the unused placeholder
 * barrel's no-op exports until real modules land in 03.2–03.6.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom', '@starter/ui-spec'],
});
