# ADR 0010 — Theme and design tokens

- **Status:** Locked
- **Date:** 2026-07-07

## Context

The shared UI library must be themeable — light/dark/custom themes, switchable at runtime — and the same components must render identically in the Vite web app and the Tauri desktop webview. We need a theming approach that works in both targets without runtime overhead and lets components reference tokens rather than hard-coded values.

## Decision

Build theming on **CSS custom properties (design tokens)** in `@starter/theme` (UI Package 1), with a React `ThemeProvider` + context for programmatic switching.

- **Tokens** are CSS variables defined in `tokens.css`, switched by a `data-theme` attribute (`[data-theme='light']`, `[data-theme='dark']`, custom themes), with `prefers-color-scheme` as the default when no explicit theme is set. Tokens cover color, spacing, radius, typography, shadow, z-index.
- **`ThemeProvider`** sets `data-theme` on a root element, reads/persists the preference (localStorage in web and the Tauri webview), and exposes `useTheme()`.
- **Components consume tokens via `var(--token)`**, never hard-coded values. Each component's `ComponentSpec` lists its `themeKeys` so docs can show token dependencies.
- **No runtime CSS-in-JS.** Styles are static CSS; theme switching is a CSS-variable swap, instant and free.
- **Storybook** wraps stories in `ThemeProvider` and offers a theme-switcher toolbar (ADR 0009).

## Consequences

**Positive**

- Zero runtime theme cost; themes switch instantly.
- Works identically in the web SPA and the Tauri webview (both CSR — ADR 0005); no SSR concerns.
- Tokens are plain CSS, consumable by non-React code and by the Storybook/docs site directly.
- Custom themes are just token overrides under a new `data-theme` selector — easy to add per product.

**Negative**

- No dynamic per-component styled generation (e.g. emotion/styled-components). Acceptable — components are presentational and token-driven; dynamic styling uses props + CSS variables.
- Token taxonomy must be maintained centrally; a missing token surfaces as a `var()` with no value. Mitigated by defining the full token set up front and linting for unknown tokens.
- `ThemeProvider` applies the stored theme pre-paint to avoid a flash; in a CSR SPA this is a small inline resolver.

## Alternatives considered

- **Runtime CSS-in-JS (emotion/styled-components):** rejected — runtime cost, extra dependency, and SSR friction (even though we're CSR-only now, staying static-CSS keeps the door open and is simpler).
- **Tailwind-only theming (utility classes, dark variant):** viable for styling, but the library needs a runtime theme-switching context and token semantics for the schema-driven docs; CSS variables give both and compose with Tailwind if added later.
- **Separate tokens package + theme package:** considered; kept as one package (`@starter/theme`) for simplicity, with tokens and provider as distinct sub-exports.
