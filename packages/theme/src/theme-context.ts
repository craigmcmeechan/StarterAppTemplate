import { createContext, useContext } from 'react';

/**
 * The value provided by {@link ThemeContext} and returned by {@link useTheme}.
 *
 * - `theme` is the name of the currently active theme (e.g. `'light'` or
 *   `'dark'`).
 * - `themes` is the read-only list of available theme names.
 * - `setTheme` switches the active theme to the given name.
 */
export interface ThemeContextValue {
  /** The name of the currently active theme. */
  readonly theme: string;
  /** The available theme names. */
  readonly themes: readonly string[];
  /** Switch the active theme to the given name. */
  readonly setTheme: (name: string) => void;
}

/**
 * React context that carries the active theme name, the available theme names,
 * and a setter. The value is `undefined` until a `ThemeProvider` mounts, so
 * {@link useTheme} can detect missing providers and fail fast.
 *
 * Exported so `ThemeProvider` (substep 01.4) can render `ThemeContext.Provider`.
 */
export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * Read the active theme and switcher from context.
 *
 * Must be called within a `ThemeProvider`; throws
 * `new Error('useTheme must be used within a ThemeProvider')` otherwise so
 * missing providers fail fast.
 *
 * @returns The current {@link ThemeContextValue}.
 */
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return value;
}
