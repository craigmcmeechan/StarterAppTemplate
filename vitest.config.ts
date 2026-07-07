import { defineConfig } from 'vitest/config';

/**
 * Base Vitest configuration for the monorepo.
 *
 * Workspace packages (`packages/*`, `apps/*`) extend this config via their own
 * `vitest.config.ts` once they add tests. The workspace definition in
 * `vitest.workspace.ts` references this file as the shared base.
 */
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    passWithNoTests: true,
    include: ['**/*.test.{ts,tsx}'],
    exclude: [
      'node_modules',
      'dist',
      '**/dist/**',
      '**/target/**',
      'storybook-static',
      '**/.vitest-cache/**',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
