import reactLibrary from '@starter/eslint-config/react-library';

/**
 * ESLint flat config for `@starter/ui-core`.
 *
 * Uses the `react-library` preset (typescript-eslint + React + DOM rules),
 * matching `@starter/ui-renderer` and `@starter/theme`. ui-core is a React
 * component package that emits JSX, so React-aware lint rules are required.
 */
export default [...reactLibrary];
