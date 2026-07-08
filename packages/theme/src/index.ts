/**
 * `@starter/theme` — public API barrel.
 *
 * Re-exports the package's full public surface:
 * - {@link ThemeProvider} + {@link ThemeProviderProps} from `./ThemeProvider`.
 * - {@link useTheme}, {@link ThemeContext}, {@link ThemeContextValue} from
 *   `./theme-context`.
 * - The theme registry: {@link registerTheme}, {@link getThemes},
 *   {@link isKnownTheme}, {@link getTheme}, {@link lightTheme},
 *   {@link darkTheme}, {@link ThemeDefinition} from `./themes`.
 *
 * CSS entry: the side-effect `import './index.css'` below pulls in
 * `tokens.css` (CSS custom-property tokens, switched via `[data-theme]`) and
 * `base.css` (minimal reset + base element styles) so a consumer that imports
 * `@starter/theme` gets the full token + base layer wired automatically. The
 * `./tokens.css`, `./base.css`, and `./index.css` subpath exports also allow
 * explicit CSS imports.
 */

// Side-effect import the CSS entry FIRST, so the token custom properties are
// defined before any module that might read them. esbuild/tsup extracts this
// into a bundled `dist/index.css` (tokens + base combined) and strips the
// import from the built JS; the `./index.css` export subpath exposes the
// combined CSS for explicit consumer import.
import './index.css';

export { useTheme, ThemeContext } from './theme-context';
export type { ThemeContextValue } from './theme-context';

export { ThemeProvider } from './ThemeProvider';
export type { ThemeProviderProps } from './ThemeProvider';

export { registerTheme, getThemes, isKnownTheme, getTheme, lightTheme, darkTheme } from './themes';
export type { ThemeDefinition } from './themes';
