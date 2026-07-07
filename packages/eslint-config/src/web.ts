import { FlatCompat } from '@eslint/eslintrc';
import reactRefresh from 'eslint-plugin-react-refresh';
import base from './base.js';
import type { Linter } from 'eslint';

/**
 * Browser globals for flat-config `languageOptions.globals`.
 * Inlined to avoid an extra `globals` dependency.
 */
const browserGlobals: Record<string, 'readonly' | 'writable' | 'off'> = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
  location: 'readonly',
  history: 'readonly',
  console: 'readonly',
  fetch: 'readonly',
  localStorage: 'readonly',
  sessionStorage: 'readonly',
  alert: 'readonly',
  confirm: 'readonly',
  prompt: 'readonly',
  HTMLElement: 'readonly',
  Event: 'readonly',
  CustomEvent: 'readonly',
  MouseEvent: 'readonly',
  KeyboardEvent: 'readonly',
  requestAnimationFrame: 'readonly',
  cancelAnimationFrame: 'readonly',
  URL: 'readonly',
  URLSearchParams: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
};

/**
 * ESLint flat-config preset for browser / React apps (`apps/web`, `apps/desktop/src`).
 *
 * Composes {@link base} and adds:
 * - `eslint-plugin-react` recommended
 * - `eslint-plugin-react-hooks` recommended
 * - `eslint-plugin-jsx-a11y` recommended
 * - `eslint-plugin-react-refresh` recommended (Vite HMR-safe exports)
 * - browser globals
 *
 * `FlatCompat` from `@eslint/eslintrc` shims the legacy `plugin:*` presets
 * shipped by `eslint-plugin-react`, `eslint-plugin-react-hooks`, and
 * `eslint-plugin-jsx-a11y` into flat-config objects.
 */
const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const webConfig: Linter.Config[] = [
  ...base,
  {
    name: '@starter/eslint-config/web/globals',
    languageOptions: {
      globals: browserGlobals,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
  },
  ...compat.extends(
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
  ),
  reactRefresh.configs.recommended,
  {
    name: '@starter/eslint-config/web/rules',
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react/jsx-key': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'jsx-a11y/alt-text': 'error',
    },
  },
];

export default webConfig;
