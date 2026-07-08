import { defineConfig } from 'vitest/config';

/**
 * Vitest config for `@starter/ui-renderer`.
 *
 * Standalone (does NOT extend the root `vitest.config.ts`): Vitest 4 merges
 * `include` arrays when a config extends another, which would inherit the
 * base's broad test glob and scan nested `node_modules`. So the needed fields
 * are declared directly here.
 *
 * `environment: 'jsdom'` because the renderer produces React DOM (the
 * `<SchemaUI>` component tree). `setupFiles` registers
 * `@testing-library/jest-dom` matchers. `include` matches both `.ts` and
 * `.tsx` test files (registry tests are `.ts`; renderer/component tests are
 * `.tsx`). See PV-005.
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
