import web from './web.js';
import type { Linter } from 'eslint';

/**
 * ESLint flat-config preset for shareable React component libraries
 * (`packages/ui-core`, `packages/ui-ribbon`, `packages/ui-renderer`, `packages/theme`).
 *
 * Composes {@link web} and relaxes rules that conflict with library build/tooling:
 * - allows `devDependencies` in `package.json` rule (tooling: tsup, vitest, storybook)
 * - permits test/storybook/dev files to use dev deps
 * - keeps the rest of the web preset intact
 */
const reactLibraryConfig: Linter.Config[] = [
  ...web,
  {
    name: '@starter/eslint-config/react-library/rules',
    rules: {
      // Allow devDependencies for build tooling (tsup, vitest, storybook, etc.)
      'import/no-extraneous-dependencies': 'off',
      // Libraries often re-export; keep unused exports allowed during scaffolding
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    name: '@starter/eslint-config/react-library/dev-files',
    files: [
      '**/*.test.{ts,tsx}',
      '**/*.stories.{ts,tsx}',
      '**/vite.config.ts',
      '**/vitest.config.ts',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
];

export default reactLibraryConfig;
