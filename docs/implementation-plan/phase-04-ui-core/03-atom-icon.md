# Phase 04 — ui-core · Substep 04.3 — Atom: `Icon`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Icon` atom — an SVG icon wrapper that renders an icon from a small bundled icon set by name, with `size` (`sm` / `md` / `lg` / custom via `width`/`height`) driven by theme tokens. `Icon` is a pure presentational atom: it depends on no other `ui-core` component (atoms are independent of each other unless one composes another, per the lower-only rule). It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `atom`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders the right SVG by name, size tokens applied, a11y: decorative vs. labelled) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/atoms/Icon/index.ts` — barrel: re-exports `Icon`, `IconProps`, `iconSpec`.
- `packages/ui-core/src/atoms/Icon/Icon.tsx` — the React component. Renders an inline `<svg>` for the requested `name`; sets `aria-hidden` when decorative, or `aria-label`/`role="img"` when a `title` is provided. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Icon/icon.css` — styles consuming tokens via `var(--token)` (e.g. `var(--space-3)` / `var(--icon-size-md)` for sizes, `var(--color-fg)` for currentColor). Size classes for sm/md/lg. No hard-coded values.
- `packages/ui-core/src/atoms/Icon/types.ts` — `IconProps` interface (`name: IconName`, `size?: IconSize`, `title?: string`, `className?: string`), `IconName` union (a small set of starter icons), `IconSize` (`'sm' | 'md' | 'lg'`), and `iconPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Icon/Icon.test.tsx` — Vitest + Testing Library cases: renders the SVG for a known name; unknown name renders nothing (or a fallback) without throwing; `size` applies the right class; `title` sets `role="img"` + `aria-label`; no `title` sets `aria-hidden`; spec is valid; registration resolves `Icon` after `registerAll()`.
- `packages/ui-core/src/atoms/Icon/Icon.stories.tsx` — CSF 3 stories: Default (a few names), Small/Medium/Large, WithTitle (labelled), DarkTheme.
- `packages/ui-core/src/atoms/Icon/Icon.spec.ts` — `iconSpec = defineComponentSpec({ name: 'Icon', level: 'atom', package: '@starter/ui-core', category: 'media', summary: 'Renders an SVG icon by name.', component: Icon, props: iconPropsSchema, slots: [], events: [], defaults: { size: 'md' }, themeKeys: ['icon.size.sm', 'icon.size.md', 'icon.size.lg', 'color.fg'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./atoms/Icon` and call `register(iconSpec, Icon)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Icon atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (registry.register; importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/03-atom-icon.md  (this substep)

Scope (do ONLY this — implement only the Icon atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Icon/ exactly as listed in this substep's Files
   section, following the per-component folder pattern from docs/ui-library.md.
2. Icon.tsx:
   - `export function Icon(props: IconProps): JSX.Element` rendering an inline <svg> for the requested
     `name`. Ship a small starter set of inline SVG path data (e.g. 4–6 icons: check, close, chevron-down,
     search, plus, info) keyed by `IconName`; unknown `name` renders nothing (or a fallback placeholder)
     without throwing.
   - When `title` is provided, set `role="img"` and `aria-label={title}`; otherwise set `aria-hidden="true"`
     (decorative). Set `focusable="false"` for decorative icons.
   - Apply size via class names (`icon--sm`/`icon--md`/`icon--lg`); use `currentColor` so the icon inherits
     text color.
   - JSDoc on the component and on every prop in IconProps.
3. icon.css: size classes using `var(--token)` (e.g. width/height via `var(--icon-size-sm|md|lg)` or
   `var(--space-*)`); `color: currentColor`. No hard-coded values.
4. types.ts:
   - `IconName` union of the starter icons you ship; `IconSize = 'sm' | 'md' | 'lg'`.
   - `IconProps = { name: IconName; size?: IconSize; title?: string; className?: string }`.
   - `iconPropsSchema = z.object({ name: z.string().min(1), size: z.enum(['sm','md','lg']).optional(),
     title: z.string().optional(), className: z.string().optional() })` (use `z.string()` for name if the
     exact union is too narrow for the registry — document the choice).
   - JSDoc on every exported type and the schema.
5. Icon.test.tsx (Vitest + Testing Library):
   - Renders a known icon: an <svg> element is present.
   - Unknown name: no <svg> (or a fallback) and no throw.
   - `size` applies the matching class (`icon--sm|md|lg`).
   - `title` sets `role="img"` + `aria-label`; absence sets `aria-hidden="true"` and `focusable="false"`.
   - a11y: no axe violations (or assert the documented a11y invariants directly if axe is not importable).
   - Spec validity: `iconSpec` has `name === 'Icon'`, `level === 'atom'`; `componentSpecSchema.parse(iconSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Icon')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Icon.stories.tsx (CSF 3): Default (grid of the starter names), Small, Medium, Large, WithTitle, DarkTheme.
7. Icon.spec.ts: `export const iconSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above (level 'atom', category 'media', slots [], events [], defaults { size: 'md' }, themeKeys
   for the size + color tokens, version 1). Re-export from index.ts.
8. index.ts (barrel): `export { Icon } from './Icon'; export type { IconProps, IconName, IconSize } from
   './types'; export { iconSpec } from './Icon.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ iconSpec }` and `{ Icon }` from './atoms/Icon' and
   call `register(iconSpec, Icon)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Icon, IconProps, IconName, IconSize,
  iconPropsSchema, iconSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification.
- The story file is authored now but the Storybook catalog runs in Phase 06 — do NOT add Storybook config
  to this package.

When done, run and report results for:
- pnpm --filter @starter/ui-core build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-core)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from
the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a
PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-core build` succeeds and `icon.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Icon.test.tsx`: renders a known icon's `<svg>`; unknown name does not throw; size class applied; `title` sets `role="img"` + `aria-label`; absence sets `aria-hidden="true"` + `focusable="false"`; a11y invariants hold; `iconSpec` parses; after `registerAll()`, `lookup('Icon')` resolves.
  - All prior component tests (Button) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Icon folder files exist with JSDoc on `Icon`, `IconProps`, `IconName`, `IconSize`, `iconPropsSchema`, and `iconSpec`.
- `icon.css` uses only `var(--token)`; `iconSpec.themeKeys` lists every token consumed.
- `iconSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Icon'`, `slots: []`, `events: []`.
- `registerAll()` registers `Icon`; `lookup('Icon')` resolves after `registerAll()`.
- `Icon.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define explicit `--icon-size-*` tokens — fall back to `--space-*` tokens (e.g. `var(--space-3)`) for sizes and update `themeKeys` accordingly; log.
- Bundling inline SVG path data as TS constants may trip the react-library ESLint preset (e.g. `no-large-object`-style rules) — keep the icon set small (4–6 icons) and log if a rule needs an inline override.
- `IconName` as a string union may be too narrow for the registry's generic `props` validation — widen to `z.string()` in the schema and log the trade-off (the TS union stays for editor autocomplete; the schema is permissive).
