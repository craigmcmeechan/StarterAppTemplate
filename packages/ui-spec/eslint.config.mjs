import base from '@starter/eslint-config/base';

/**
 * ESLint flat config for `@starter/ui-spec`.
 *
 * Uses the `base` preset (typescript-eslint + prettier, no React/DOM rules)
 * rather than `react-library`, because ui-spec is documented as "No React,
 * no UI — pure schemas and types" (`docs/repository-structure.md`). The root
 * `eslint.config.mjs` already applies `base` to `packages/ui-spec` repo-wide
 * via `withFiles(base)`, so this package-local config and root lint are
 * consistent.
 */
export default [...base];
