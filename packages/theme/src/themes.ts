/**
 * Theme registry for `@starter/theme`.
 *
 * Light and dark ship built-in. Apps can register additional (custom) themes
 * at runtime via {@link registerTheme}. A custom theme is a set of token
 * overrides applied in CSS under a `[data-theme='<name>']` selector.
 *
 * NOTE: the `overrides` field on a {@link ThemeDefinition} is informational
 * metadata only (token-name -> value). The actual CSS for custom themes is
 * added by extending `tokens.css` in the consuming app — this module does NOT
 * inject CSS at runtime. The metadata exists so registry consumers (e.g. docs
 * tooling, Storybook) can introspect registered themes.
 */

/**
 * A theme registered with the {@link registerTheme} API.
 *
 * `overrides` is informational metadata mapping token names to their override
 * values for this theme. It is NOT applied at runtime — the consuming app is
 * responsible for adding the corresponding `[data-theme='<name>']` rules to
 * its `tokens.css`.
 */
export interface ThemeDefinition {
  /** The theme name; also the `data-theme` attribute value used to select it. */
  readonly name: string;
  /**
   * Optional informational metadata: token-name -> value overrides for this
   * theme. Not applied at runtime — the app extends `tokens.css` with the
   * actual CSS under `[data-theme='<name>']`.
   */
  readonly overrides?: Record<string, string>;
}

/** The built-in light theme definition. */
export const lightTheme: ThemeDefinition = { name: 'light' };

/** The built-in dark theme definition. */
export const darkTheme: ThemeDefinition = { name: 'dark' };

/** Module-private registry of registered themes, keyed by name. */
const registry = new Map<string, ThemeDefinition>([
  [lightTheme.name, lightTheme],
  [darkTheme.name, darkTheme],
]);

/**
 * Register a custom theme. If a theme with the same name is already
 * registered, this is a no-op and a warning is logged (no throw) — this keeps
 * hot-reload safe and avoids crashing apps on duplicate registration.
 *
 * The actual CSS for the theme must be added by the consuming app via
 * `tokens.css`; this call only records the theme name + metadata.
 *
 * @param def - The theme definition to register.
 */
export function registerTheme(def: ThemeDefinition): void {
  if (registry.has(def.name)) {
    console.warn(
      `[starter/theme] Theme '${def.name}' is already registered; ignoring duplicate registration.`,
    );
    return;
  }
  registry.set(def.name, def);
}

/**
 * Returns a fresh readonly snapshot of the names of all registered themes
 * (including the built-in `light` and `dark`). A new array is returned on
 * each call so callers cannot mutate the internal registry.
 *
 * @returns A readonly array of registered theme names.
 */
export function getThemes(): readonly string[] {
  return [...registry.keys()];
}

/**
 * Returns true when a theme with the given name is registered.
 *
 * @param name - The theme name to check.
 */
export function isKnownTheme(name: string): boolean {
  return registry.has(name);
}

/**
 * Returns the registered {@link ThemeDefinition} for the given name, or
 * `undefined` when no such theme is registered.
 *
 * @param name - The theme name to look up.
 */
export function getTheme(name: string): ThemeDefinition | undefined {
  return registry.get(name);
}
