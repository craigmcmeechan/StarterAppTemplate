/**
 * Ambient module declarations for ESLint plugins that do not ship their own
 * TypeScript type definitions. The declared shapes mirror the flat-config
 * objects each plugin exposes at runtime.
 */
declare module 'eslint-config-prettier' {
  const config: import('eslint').Linter.Config;
  export default config;
}