import { defineWorkspace } from 'vitest/config';

/**
 * Vitest workspace projects.
 *
 * - The `root` project runs the repo-level `sanity.test.ts` to prove the
 *   runner works end-to-end.
 * - `packages/*` and `apps/*` are registered as projects so that, once a
 *   package adds its own `vitest.config.ts`, its tests are picked up
 *   automatically. Packages without tests (or without a config) are tolerated
 *   via `passWithNoTests: true` in the base config.
 */
export default defineWorkspace([
  {
    // Root project runs only the repo-level `sanity.test.ts`.
    // Declared standalone (no `extends`) because Vitest merges `include`
    // arrays on extend rather than replacing them — extending the base would
    // leak its broad `**/*.test.{ts,tsx}` glob into this project and cause it
    // to (re)run every package's tests and to scan nested `node_modules`.
    test: {
      name: 'root',
      environment: 'jsdom',
      globals: true,
      passWithNoTests: true,
      include: ['sanity.test.ts'],
      exclude: ['**/node_modules/**', '**/dist/**', '**/target/**', '**/.vitest-cache/**'],
    },
  },
  'packages/*',
  'apps/*',
]);
