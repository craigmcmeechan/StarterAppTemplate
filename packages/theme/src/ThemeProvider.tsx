import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeContext, type ThemeContextValue } from './theme-context';
import { getThemes } from './themes';

/** Default `storageKey` used when none is provided. */
const DEFAULT_STORAGE_KEY = 'starter-theme';

/** Default `defaultTheme` used when none is provided. */
const DEFAULT_THEME = 'light';

/**
 * Resolve `root` to an `HTMLElement`, handling both the direct element form and
 * the lazy function form. Returns `null` when the function form yields `null`
 * (or when `document` is unavailable, e.g. in a non-DOM environment).
 */
function resolveRoot(root: HTMLElement | (() => HTMLElement | null)): HTMLElement | null {
  if (typeof root === 'function') {
    return root();
  }
  return root;
}

/**
 * Read a persisted theme name from `localStorage[storageKey]` without throwing.
 * Returns `null` when storage is unavailable, empty, or throws on access.
 */
function readStoredTheme(storageKey: string): string | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const value = window.localStorage.getItem(storageKey);
    return value ?? null;
  } catch {
    return null;
  }
}

/**
 * Persist the active theme name to `localStorage[storageKey]` without throwing.
 * Guards against environments where `localStorage` throws (e.g. privacy mode,
 * disabled cookies, or non-DOM runtimes).
 */
function writeStoredTheme(storageKey: string, name: string): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, name);
  } catch {
    // Ignore storage failures: theme still applies in-memory for this session.
  }
}

/**
 * Probe the OS color-scheme preference once. Returns `true` when the user's OS
 * preference is dark, `false` otherwise (including when `matchMedia` is missing
 * or throws). Read exactly once at mount — no subscription (follow-up substep).
 */
function prefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

/**
 * Props for {@link ThemeProvider}.
 */
export interface ThemeProviderProps {
  /**
   * Theme to use when no persisted preference is found and (when omitted) the
   * OS `prefers-color-scheme` fallback is also used. Must be a member of
   * {@link ThemeProviderProps.themes}. Defaults to `'light'`.
   */
  readonly defaultTheme?: string;
  /**
   * `localStorage` key the active theme is persisted under. Defaults to
   * `'starter-theme'`.
   */
  readonly storageKey?: string;
  /**
   * Root element that receives the `data-theme` attribute. Either an element
   * directly, or a lazy function returning the element (or `null`). Defaults to
   * `document.documentElement`. The function form is resolved lazily inside the
   * effect that applies the attribute, so it is safe to pass a getter that
   * references an element rendered later.
   */
  readonly root?: HTMLElement | (() => HTMLElement | null);
  /**
   * Read-only list of valid theme names. Stored values and `setTheme` calls
   * that are not in this list are ignored. When omitted, the list is sourced
   * from the theme registry (`getThemes()`), so registered custom themes
   * appear in `useTheme().themes`.
   */
  readonly themes?: readonly string[];
  /** Children rendered inside the theme context provider. */
  readonly children: ReactNode;
}

/**
 * Makes the `@starter/theme` system active: resolves the initial theme on mount
 * (persisted preference → {@link ThemeProviderProps.defaultTheme} → OS
 * `prefers-color-scheme`), sets `data-theme` on the configured root element so
 * CSS custom-property tokens resolve to the active theme, exposes the theme
 * context value (`theme`, `themes`, `setTheme`) to descendants via
 * {@link ThemeContext}, and persists theme changes to `localStorage`.
 *
 * Switching themes is an instant CSS-variable swap — the token layer is not
 * re-rendered. Both frontends are CSR, so `localStorage` and `document` are
 * safe to access in effects/render; access is still guarded defensively.
 *
 * NOTE: applying the stored theme *before* first paint to avoid a flash
 * requires an inline script outside React and is an explicit follow-up
 * (out of scope for this substep).
 */
export function ThemeProvider({
  defaultTheme,
  storageKey = DEFAULT_STORAGE_KEY,
  root = () => (typeof document === 'undefined' ? null : document.documentElement),
  themes,
  children,
}: ThemeProviderProps): ReactNode {
  // When no `themes` prop is provided, snapshot the registry once (stable ref)
  // so the context memos don't churn on every render. `getThemes()` returns a
  // fresh array each call, so it must be called inside the memo — never as a
  // destructuring default, which would create a new array ref every render.
  // When the `themes` prop IS provided, it wins for both the list and
  // validation (preserving 01.4 custom-`themes` behavior).
  const themesList = useMemo(() => themes ?? getThemes(), [themes]);

  const [theme, setThemeState] = useState<string>(() => {
    const stored = readStoredTheme(storageKey);
    if (stored !== null && themesList.includes(stored)) {
      return stored;
    }
    if (defaultTheme !== undefined && themesList.includes(defaultTheme)) {
      return defaultTheme;
    }
    // Final fallback: OS preference, then 'light'.
    return prefersDark() ? 'dark' : DEFAULT_THEME;
  });

  // Apply `data-theme` to the root element whenever the active theme changes.
  // The function form of `root` is resolved lazily here so a getter can target
  // an element that exists by the time the effect runs.
  useEffect(() => {
    const target = resolveRoot(root);
    if (target === null) {
      return;
    }
    target.setAttribute('data-theme', theme);
  }, [theme, root]);

  const setTheme = useCallback(
    (name: string) => {
      if (!themesList.includes(name)) {
        // Ignore unknown theme names: no state, storage, or attribute change.
        return;
      }
      setThemeState(name);
      writeStoredTheme(storageKey, name);
      // The effect above re-applies the attribute in response to the state change.
    },
    [storageKey, themesList],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, themes: themesList, setTheme }),
    [theme, themesList, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
