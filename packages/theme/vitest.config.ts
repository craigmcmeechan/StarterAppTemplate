import { defineConfig } from 'vitest/config';

/**
 * Vitest config for `@starter/theme`.
 *
 * Re-declares the fields from the root `vitest.config.ts` base (jsdom
 * environment, globals, `passWithNoTests`, excludes) and scopes setup/include
 * to this package. `mergeConfigs` is not exported by `vitest/config` in
 * Vitest 4.x, so the needed base fields are re-declared here instead of
 * merging against `../../vitest.config.ts`.
 */
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    passWithNoTests: true,
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/target/**',
      '**/storybook-static/**',
      '**/.vitest-cache/**',
    ],
  },
});
