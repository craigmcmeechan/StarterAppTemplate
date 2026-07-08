import base from '@starter/eslint-config/base';
import web from '@starter/eslint-config/web';
import node from '@starter/eslint-config/node';
import reactLibrary from '@starter/eslint-config/react-library';

/** File types linted across the repo. */
const FILE_TYPES = ['**/*.{ts,tsx,js,mjs,cjs}'];

/**
 * Apply a preset globally while preserving its internal file scoping.
 * Config objects without `files` are pinned to {@link FILE_TYPES}; objects
 * that already declare `files` (e.g. typescript-eslint's TS-only rules)
 * keep their own patterns.
 *
 * @param {import('eslint').Linter.Config[]} preset - Flat-config preset to apply.
 * @param {string[]} [files] - File globs to pin on unscoped config objects.
 * @returns {import('eslint').Linter.Config[]} The scoped preset.
 */
const withFiles = (preset, files = FILE_TYPES) =>
  preset.map((c) => ({
    ...c,
    files: c.files && c.files.length ? c.files : files,
  }));

/**
 * Scope a preset to a directory glob so it only applies to files under that
 * directory. Each config object's `files` patterns are rewritten relative to
 * the scope; objects without `files` are pinned to the scope's TS/JS files.
 *
 * @param {import('eslint').Linter.Config[]} preset - Flat-config preset to scope.
 * @param {string} scopeGlob - Directory glob (e.g. `apps/web`) to restrict to.
 * @returns {import('eslint').Linter.Config[]} The scoped preset.
 */
const scopePreset = (preset, scopeGlob) =>
  preset.map((c) => {
    const scopeAll = [`${scopeGlob}/**/*.{ts,tsx,js,mjs,cjs}`];
    if (!c.files || c.files.length === 0) {
      return { ...c, files: scopeAll };
    }
    return { ...c, files: c.files.map((f) => `${scopeGlob}/${f}`) };
  });

export default [
  {
    name: 'starter-app-template/ignores',
    ignores: [
      'dist',
      '**/dist',
      'node_modules',
      '**/node_modules',
      'coverage',
      'storybook-static',
      '**/target',
      '.turbo',
      'src-tauri/target',
      '**/.vitest-cache',
    ],
  },
  ...withFiles(base).map((c) => ({
    ...c,
    name: `starter-app-template/base${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'apps/web').map((c) => ({
    ...c,
    name: `starter-app-template/apps-web${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'apps/desktop/src').map((c) => ({
    ...c,
    name: `starter-app-template/apps-desktop${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'packages/theme').map((c) => ({
    ...c,
    name: `starter-app-template/theme${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'packages/ui-core').map((c) => ({
    ...c,
    name: `starter-app-template/ui-core${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'packages/ui-renderer').map((c) => ({
    ...c,
    name: `starter-app-template/ui-renderer${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(reactLibrary, 'packages/ui-ribbon').map((c) => ({
    ...c,
    name: `starter-app-template/ui-ribbon${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(node, 'apps/api').map((c) => ({
    ...c,
    name: `starter-app-template/apps-api${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(node, 'packages/database').map((c) => ({
    ...c,
    name: `starter-app-template/database${c.name ? ':' + c.name : ''}`,
  })),
  ...scopePreset(web, 'packages/storybook').map((c) => ({
    ...c,
    name: `starter-app-template/storybook${c.name ? ':' + c.name : ''}`,
  })),
];
