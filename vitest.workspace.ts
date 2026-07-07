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
    extends: './vitest.config.ts',
    test: {
      name: 'root',
      include: ['sanity.test.ts'],
    },
  },
  'packages/*',
  'apps/*',
]);
