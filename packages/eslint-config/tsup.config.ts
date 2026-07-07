import { defineConfig } from 'tsup';

/**
 * Build config for @starter/eslint-config.
 * Emits ESM + CJS + .d.ts for every flat-config preset entry point.
 */
export default defineConfig({
  entry: [
    'src/base.ts',
    'src/web.ts',
    'src/node.ts',
    'src/react-library.ts',
    'src/index.ts',
  ],
  format: ['esm'],
  dts: true,
  clean: true,
  outDir: 'dist',
  // This is a config preset package: keep all runtime deps external so
  // consumers resolve plugins from their own node_modules. Bundling would
  // pull eslint's internals (and its optional `jiti` dep) into the output.
  external: [
    'eslint',
    'typescript-eslint',
    '@eslint/eslintrc',
    '@eslint/core',
    'eslint-config-prettier',
    'eslint-plugin-react',
    'eslint-plugin-react-hooks',
    'eslint-plugin-react-refresh',
    'eslint-plugin-jsx-a11y',
  ],
  platform: 'node',
  target: 'node20',
  treeshake: false,
});