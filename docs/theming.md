# Theming

StarterAppTemplate ships a theme system in `@starter/theme` that every UI component consumes. Theming is built on **CSS custom properties (design tokens)** — not runtime CSS-in-JS — so the same components render identically in the Vite web app and the Tauri desktop app with no runtime theme cost, and themes can be switched at runtime.

`@starter/theme` is **UI Package 1** in the original proposal. It combines three concerns in one package: the token layer (CSS variables), the global CSS (reset/base), and the React layer (`ThemeProvider` + context).

## What's in the package

```
packages/theme/src/
├── tokens.css         # design tokens as CSS custom properties (light + dark + custom)
├── base.css          # CSS reset + base element styles (consumes tokens)
├── theme-context.ts  # React context + useTheme hook
├── ThemeProvider.tsx # sets data-theme on a root element + provides context
├── themes.ts         # theme registry: light, dark, custom theme definitions
└── index.ts          # barrel: ThemeProvider, useTheme, theme names, token helpers
```

## Design tokens as CSS variables

Tokens are defined as CSS custom properties on a root selector and switched by a `data-theme` attribute:

```css
/* tokens.css */
:root,
[data-theme='light'] {
  --color-bg: #ffffff;
  --color-fg: #1a1a1a;
  --color-primary: #2563eb;
  --radius-button: 6px;
  --space-1: 4px;
  --space-2: 8px;
  /* ...color, spacing, radius, typography, shadow, z-index tokens */
}

[data-theme='dark'] {
  --color-bg: #0b0b0c;
  --color-fg: #f5f5f5;
  --color-primary: #60a5fa;
  /* ...dark overrides only; tokens not overridden are inherited */
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    /* dark defaults when no explicit theme set */
  }
}
```

**Rule for components:** consume tokens via `var(--token)`, never hard-coded values. This is enforced in review and by `@starter/eslint-config` where feasible. A component's `ComponentSpec` lists which tokens it consumes via `themeKeys` (see [ui-library.md](./ui-library.md)), so the docs can show the token dependencies of each component.

## ThemeProvider + context

```tsx
import { ThemeProvider } from '@starter/theme';

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="starter-theme">
      <Pages />
    </ThemeProvider>
  );
}
```

`ThemeProvider`:

- Sets `data-theme` on a configurable root element (default `document.documentElement`) so CSS variables resolve to the active theme.
- Reads the persisted preference from `storageKey` on mount, falling back to `defaultTheme`, then to the OS `prefers-color-scheme`.
- Exposes React context via `useTheme()`.

```ts
const { theme, themes, setTheme } = useTheme();
// theme: current theme name ('light' | 'dark' | custom name)
// themes: available theme names
// setTheme(name): switches theme (updates data-theme + persists)
```

## Light / dark / custom themes

- **Light and dark** ship built-in.
- **Custom themes** are registered via `themes.ts`: a custom theme is a set of token overrides applied under a `[data-theme='<name>']` selector. Apps (or the library) can register additional themes at build time by extending `tokens.css` + `themes.ts`.
- Switching is instant (CSS-variable swap) and persisted across reloads.

## Storage & SSR note

Since the web and desktop frontends are both **Vite + React SPAs** (CSR only — see [architecture.md](./architecture.md)), persistence uses `localStorage` (web) and the same storage in Tauri's webview. There is no SSR hydration mismatch to handle. `ThemeProvider` applies the stored theme before first paint to avoid a flash (an inline script or a pre-paint theme resolver).

## Storybook integration

Storybook wraps every story in `ThemeProvider` via a global decorator and adds a **theme-switcher toolbar** (light/dark/custom) so every component is reviewed in every theme. See [storybook.md](./storybook.md).

## How apps consume the theme

- Import `@starter/theme` once in the app root; render `<ThemeProvider>`.
- Import `tokens.css` / `base.css` (or via the package's exported CSS entry).
- Components from `@starter/ui-core` / `@starter/ui-ribbon` automatically pick up the active theme because they use `var(--token)`.
- Apps may register custom themes by extending `themes.ts` / `tokens.css`.

## Related

- [ui-library.md](./ui-library.md) — the `themeKeys` field in `ComponentSpec`.
- [storybook.md](./storybook.md) — the theme decorator + switcher addon.
- [ADR 0010 — Theme and design tokens](./decisions/0010-theme-and-design-tokens.md)
