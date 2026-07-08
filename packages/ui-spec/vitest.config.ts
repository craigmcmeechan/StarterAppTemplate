import { defineConfig } from 'vitest/config';

/**
 * Vitest config for `@starter/ui-spec`.
 *
 * Standalone (does NOT extend the root `vitest.config.ts`): Vitest 4 merges
 * `include` arrays when a config extends another, which would inherit the
 * base's broad test glob (matching both `.ts` and `.tsx` test files) and scan
 * nested `node_modules`
 * type-test files. So `test.environment`, `globals`, `include`, and `exclude`
 * are declared directly here.
 *
 * `environment: 'node'` because ui-spec is pure Zod schemas with no DOM —
 * NOT jsdom like `@starter/theme`. No `setupFiles` (no
 * `@testing-library/jest-dom`). `include` is `.ts` only (ui-spec has no
 * `.tsx`).
 */
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    passWithNoTests: true,
    include: ['src/**/*.test.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/target/**',
      '**/storybook-static/**',
      '**/.vitest-cache/**',
    ],
  },
});
