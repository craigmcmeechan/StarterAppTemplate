import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import type { Linter } from 'eslint';

/**
 * Base ESLint flat-config preset shared by every workspace.
 *
 * - TypeScript parser via `typescript-eslint`.
 * - `typescript-eslint` recommended ruleset.
 * - `eslint-config-prettier` disables formatting rules that conflict with Prettier.
 * - A small set of sensible base rules.
 *
 * @example
 * ```ts
 * import base from '@starter/eslint-config/base';
 * export default [...base];
 * ```
 */
const baseConfig: Linter.Config[] = [
  {
    name: '@starter/eslint-config/base/ignores',
    // Global ignores inherited by every preset consumer (including per-package
    // `eslint .` runs, which — unlike the root config — do not pick up the
    // root `ignores`). Without this, a package's own `pnpm --filter <pkg> lint`
    // would lint its built `dist/` output (CJS `var`/`prefer-const` violations).
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/coverage/**',
      '**/.turbo/**',
      '**/.vitest-cache/**',
      '**/storybook-static/**',
      '**/.next/**',
      '**/target/**',
    ],
  },
  {
    name: '@starter/eslint-config/base/setup',
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
      },
    },
  },
  ...tseslint.configs.recommended,
  prettier,
  {
    name: '@starter/eslint-config/base/rules',
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
];

export default baseConfig;
