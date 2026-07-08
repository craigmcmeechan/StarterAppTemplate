import reactLibrary from '@starter/eslint-config/react-library';

/**
 * ESLint flat config for `@starter/ui-renderer`.
 *
 * Uses the `react-library` preset (typescript-eslint + React + DOM rules),
 * matching `@starter/theme`. The renderer is a React package that emits JSX
 * (`<SchemaUI>`), so React-aware lint rules are required.
 */
export default [...reactLibrary];
