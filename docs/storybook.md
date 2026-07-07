# Storybook

StarterAppTemplate uses a **single Storybook instance** — `@starter/storybook` (UI Package 4) — that aggregates the stories from every UI component package. No UI package ships its own Storybook configuration; stories live with their components, and one Storybook renders them all. This keeps one source of truth for the catalog and one set of addons/decorators.

Storybook is the latest **8.x** with CSF 3 and the Vite builder. See [ui-library.md](./ui-library.md) for where stories live and [theming.md](./theming.md) for the theme decorator.

## The package

```
packages/storybook/
├── .storybook/
│   ├── main.ts         # story globs + addons
│   ├── preview.tsx     # global decorators (ThemeProvider) + theme-switcher toolbar
│   └── manager.ts     # (optional) UI/theme customisation
├── package.json        # storybook deps; scripts: storybook, build-storybook
└── tsconfig.json
```

`@starter/storybook` depends on `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, and `@starter/ui-spec` so it can import components and specs for docs.

## Story glob configuration

`main.ts` pulls stories from every UI package by glob — **no per-package Storybook config**:

```ts
// packages/storybook/.storybook/main.ts
export default {
  framework: '@storybook/react-vite',
  stories: [
    '../../ui-core/src/**/*.stories.@(ts|tsx)',
    '../../ui-ribbon/src/**/*.stories.@(ts|tsx)',
    // add future UI packages here
  ],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-a11y',
    '@storybook/addon-themes',     // theme switching in the toolbar
    // a custom docs addon that reads ComponentSpec (see below)
  ],
};
```

Adding a new UI package only requires adding its glob to `stories`.

## ThemeProvider decorator + theme switcher

Every story is wrapped in `@starter/theme`'s `ThemeProvider` so components render with real tokens, and a toolbar switcher lets reviewers flip between light/dark/custom without leaving Storybook:

```tsx
// packages/storybook/.storybook/preview.tsx
import { ThemeProvider } from '@starter/theme';
import type { Preview } from '@storybook/react';

const preview: Preview = {
  decorators: [
    (Story) => (
      <ThemeProvider defaultTheme="light" storageKey="storybook-theme">
        <Story />
      </ThemeProvider>
    ),
  ],
  parameters: {
    // addon-themes config: light, dark, + registered custom themes
  },
};
export default preview;
```

## Docs derive from `ComponentSpec` (source of truth)

To avoid drift between Storybook docs and the docs site, component documentation is **derived from each component's `ComponentSpec`** (see [ui-library.md](./ui-library.md) and [schema-driven-ui.md](./schema-driven-ui.md)):

- A custom Storybook docs page (or docs addon) reads the component's `ComponentSpec` and renders: the summary, the atomic level, the props table (from the Zod `props` schema), the slots, the events, the default values, and the theme tokens consumed.
- Stories demonstrate variants/states; the props table and contract come from the spec, not from hand-written docs.
- The docs site (in this `docs/` folder) links to Storybook for live examples rather than duplicating prop tables — the spec is the source of truth in both places.

This means a component's contract is defined once (`*.spec.ts`) and surfaced everywhere: the registry, Storybook docs, and the docs site.

## Addons

- **`@storybook/addon-essentials`** — Docs, Controls, Actions, Viewport, Measure, Outline, Backgrounds.
- **`@storybook/addon-a11y`** — axe checks per story; catches a11y regressions in review.
- **`@storybook/addon-themes`** — toolbar theme switching (light/dark/custom).
- **Custom docs addon** — renders props/slots/events/defaults/theme-keys from the `ComponentSpec`.

## Running it

```bash
# from repo root (Turborepo)
pnpm storybook          # turbo run storybook → starts @starter/storybook
pnpm build-storybook    # turbo run build-storybook → static build for hosting/CI
```

`turbo.json` declares `storybook` (long-running, not cached) and `build-storybook` (cached). CI builds the static Storybook and can publish it as the component catalog.

## Relationship to the docs folder

- This `docs/` folder holds the **architecture and how-to** documentation (how the UI library, schema-driven UI, theming, and Storybook fit together).
- Storybook holds the **live component catalog** (every component, every state, interactive).
- Both pull component contract details from the same `ComponentSpec`, so they cannot disagree.

## Related

- [ui-library.md](./ui-library.md) — where stories live + the `ComponentSpec`.
- [theming.md](./theming.md) — the `ThemeProvider` used as the Storybook decorator.
- [ADR 0009 — Single Storybook package](./decisions/0009-single-storybook-package.md)