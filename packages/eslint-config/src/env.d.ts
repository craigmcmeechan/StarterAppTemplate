/**
 * Ambient module declarations for ESLint plugins that do not ship their own
 * TypeScript type definitions. The declared shapes mirror the flat-config
 * objects each plugin exposes at runtime.
 *
 * NOTE: This file intentionally has NO top-level import/export so it remains
 * an ambient script. A top-level `import type` would turn it into a module,
 * converting `declare module '…'` into a no-op augmentation (nothing to merge
 * onto) and re-introducing TS7016. The `Linter` type import is therefore kept
 * scoped inside the `declare module` block.
 */
declare module 'eslint-config-prettier' {
  import type { Linter } from 'eslint';
  const config: Linter.Config;
  export default config;
}
