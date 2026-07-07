import base from './base.js';
import type { Linter } from 'eslint';

/**
 * Node.js globals for flat-config `languageOptions.globals`.
 * Inlined to avoid an extra `globals` dependency.
 */
const nodeGlobals: Record<string, 'readonly' | 'writable' | 'off'> = {
  console: 'readonly',
  process: 'readonly',
  Buffer: 'readonly',
  __dirname: 'readonly',
  __filename: 'readonly',
  module: 'readonly',
  require: 'readonly',
  exports: 'writable',
  global: 'readonly',
  URL: 'readonly',
  URLSearchParams: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setImmediate: 'readonly',
  clearImmediate: 'readonly',
  queueMicrotask: 'readonly',
};

/**
 * ESLint flat-config preset for Node.js workspaces (`apps/api`, `packages/database`).
 *
 * Composes {@link base} and adds Node globals plus Node-specific rules.
 */
const nodeConfig: Linter.Config[] = [
  ...base,
  {
    name: '@starter/eslint-config/node/globals',
    languageOptions: {
      globals: nodeGlobals,
    },
  },
  {
    name: '@starter/eslint-config/node/rules',
    rules: {
      'no-console': 'off',
      'no-process-exit': 'warn',
      '@typescript-eslint/no-var-requires': 'error',
    },
  },
];

export default nodeConfig;
