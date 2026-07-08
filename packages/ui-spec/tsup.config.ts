import { defineConfig } from 'tsup';

/**
 * Build config for `@starter/ui-spec`.
 *
 * Emits ESM + CJS + `.d.ts` from `src/index.ts`. This package is pure
 * schemas and types (no CSS), so no `onSuccess` copy hook is needed.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  treeshake: true,
});
