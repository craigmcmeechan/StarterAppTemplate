# Phase 04 — ui-core · Substep 04.2 — Atom: `Button`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Button` atom — the first real component in `@starter/ui-core` and the reference implementation of the per-component folder pattern. `Button` is a presentational React button supporting variants (`primary` / `secondary` / `ghost`), sizes (`sm` / `md` / `lg`), a `loading` state (shows a spinner, disables interaction), and a `disabled` state. It consumes `@starter/theme` tokens via `var(--token)` only (no hard-coded colors/sizes/radii), ships a Zod-validated `ComponentSpec` (level `atom`) that self-registers with `@starter/ui-renderer`'s registry, and is covered by Vitest + Testing Library tests (rendering, variant/sizes, loading disables clicks, a11y) plus a Storybook CSF 3 story set. This substep also wires the atom into the package's `registerAll()` so importing `@starter/ui-core` registers `Button`.

## Files

- `packages/ui-core/src/atoms/Button/index.ts` — barrel: re-exports `Button`, `ButtonProps`, `buttonSpec`. Pure re-export; no logic.
- `packages/ui-core/src/atoms/Button/Button.tsx` — the React component. Imports `ButtonProps` from `./types`, imports `./button.css`, renders a `<button>` with variant/size/loading/disabled applied via class names. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Button/button.css` — styles consuming `@starter/theme` tokens via `var(--token)` (e.g. `var(--color-primary)`, `var(--color-bg)`, `var(--radius-button)`, `var(--space-2)`, `var(--font-size-md)`). Variant + size + loading classes. No hard-coded values.
- `packages/ui-core/src/atoms/Button/types.ts` — `ButtonProps` interface (extends `React.ButtonHTMLAttributes<HTMLButtonElement>`), `ButtonVariant` (`'primary' | 'secondary' | 'ghost'`), `ButtonSize` (`'sm' | 'md' | 'lg'`), and the Zod `buttonPropsSchema` (`z.object({ variant: z.enum([...]).optional(), size: z.enum([...]).optional(), loading: z.boolean().optional(), disabled: z.boolean().optional(), children: z.any().optional(), onClick: z.any().optional(), ... })`) so the spec's `props` schema and the TS props stay consistent. JSDoc on every exported type.
- `packages/ui-core/src/atoms/Button/Button.test.tsx` — Vitest + Testing Library cases: renders with default props; applies variant/size classes; `loading` shows a spinner and `disabled`/`loading` prevent `onClick`; `disabled` sets `aria-disabled`/`disabled` attribute; axe/a11y pass; the spec is valid (`buttonSpec` parses); importing the atom registers `Button` in the registry (when wired through `registerAll`).
- `packages/ui-core/src/atoms/Button/Button.stories.tsx` — Storybook CSF 3 stories: Default, Primary, Secondary, Ghost, Small/Medium/Large, Loading, Disabled, DarkTheme. (The catalog is aggregated by `@starter/storybook` in Phase 06 — the story file is authored now, the catalog runs later.)
- `packages/ui-core/src/atoms/Button/Button.spec.ts` — `buttonSpec = defineComponentSpec({ name: 'Button', level: 'atom', package: '@starter/ui-core', category: 'actions', summary: 'Triggers an action.', component: Button, props: buttonPropsSchema, slots: ['children'], events: ['onClick', 'onFocus'], defaults: { variant: 'primary', size: 'md', loading: false, disabled: false }, themeKeys: ['color.primary', 'color.bg', 'radius.button', 'space.2', 'font.size.md'], version: 1 })`. JSDoc on the spec export.
- `packages/ui-core/src/registry.ts` — updated (started in 04.1) to import `./atoms/Button` and call `register(buttonSpec, Button)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Button atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern: index.ts, Button.tsx, button.css, types.ts, Button.test.tsx, Button.stories.tsx, Button.spec.ts; the ComponentSpec contract; naming conventions; self-registration)
- docs/schema-driven-ui.md  (ComponentSpec shape; registry.register(spec, component); importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; never hard-coded; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ folder layout)
- docs/implementation-plan/phase-04-ui-core/02-atom-button.md  (this substep)

Scope (do ONLY this — implement only the Button atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Button/ exactly as listed in this substep's
   Files section, following the per-component folder pattern from docs/ui-library.md.
2. Button.tsx:
   - `export function Button(props: ButtonProps): JSX.Element` rendering a <button> with class names
     derived from variant/size/loading/disabled (e.g. `btn btn--primary btn--md`).
   - When `loading` is true, render a spinner element and set `disabled` to true (so clicks cannot fire).
   - Spread through legitimate native button attributes (onClick, type, aria-*); do NOT allow `disabled`
     and `loading` to both be silently ignored — `loading` implies disabled.
   - JSDoc on the component and on every prop in ButtonProps.
3. button.css:
   - Class rules using only `var(--token)` from @starter/theme. Cover base button, the three variants
     (primary/secondary/ghost), the three sizes (sm/md/lg), and the loading spinner. No hard-coded colors,
     radii, font-sizes, or spacing.
4. types.ts:
   - `ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>` with `variant?: ButtonVariant`,
     `size?: ButtonSize`, `loading?: boolean` (disabled is inherited from the native attributes).
   - `ButtonVariant = 'primary' | 'secondary' | 'ghost'`; `ButtonSize = 'sm' | 'md' | 'lg'`.
   - `buttonPropsSchema = z.object({ variant: z.enum(['primary','secondary','ghost']).optional(),
     size: z.enum(['sm','md','lg']).optional(), loading: z.boolean().optional(),
     disabled: z.boolean().optional(), type: z.enum(['button','submit','reset']).optional(),
     children: z.any().optional(), onClick: z.any().optional(), onFocus: z.any().optional() })`.
   - JSDoc on every exported type and the schema.
5. Button.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - Renders a default Button: asserts the <button> element exists and text content appears.
   - Applies the `primary`/`secondary`/`ghost` variant classes and `sm`/`md`/`lg` size classes.
   - `loading` renders a spinner and the button is disabled: clicking does not fire onClick.
   - `disabled` sets the `disabled` attribute and `aria-disabled`.
   - Keyboard: a focused, enabled Button fires onClick on Enter/Space.
   - a11y: no axe violations on the default or disabled stories (use the test util available; if axe is not
     directly importable, assert the documented a11y invariants — role, disabled state, aria attributes).
   - Spec validity: `buttonSpec` is an object with `name === 'Button'`, `level === 'atom'`,
     `package === '@starter/ui-core'`; `componentSpecSchema.parse(buttonSpec)` does not throw.
   - Registration: after calling `registerAll()` (from src/registry.ts), `lookup('Button')` resolves.
     Use `clearRegistry()` in `beforeEach` and call `registerAll()` inside each registration test.
6. Button.stories.tsx (CSF 3): export the `Button` as default with stories: Default, Primary, Secondary,
   Ghost, Small, Medium, Large, Loading, Disabled, DarkTheme. Keep stories presentational.
7. Button.spec.ts: `export const buttonSpec = defineComponentSpec({ ... })` exactly as specified in the
   Files section above (name 'Button', level 'atom', category 'actions', the props schema, slots
   ['children'], events ['onClick','onFocus'], defaults, themeKeys, version 1). Re-export it from index.ts.
8. index.ts (barrel): `export { Button } from './Button'; export type { ButtonProps, ButtonVariant,
   ButtonSize } from './types'; export { buttonSpec } from './Button.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ buttonSpec }` and `{ Button }` from './atoms/Button'
   and call `register(buttonSpec, Button)` inside `registerAll()`. Remove the sample atom from 04.1 if it
   was only a placeholder (or leave it if it is still registered — but prefer a clean registry with only
   real components once Button lands; if you remove the sample, also remove its folder and update index.ts).

Conventions:
- JSDoc on all public functions, types, and React component props (Button, ButtonProps, ButtonVariant,
  ButtonSize, buttonSpec, buttonPropsSchema).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files, no more, no less.
- CSS consumes `var(--token)` only; no hard-coded values. The spec's themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (`children`/`onClick` as `z.any()` in the schema is the
  justified exception — React nodes/handlers are not Zod-serialisable; document it in a JSDoc note).
- The story file is authored now but the Storybook catalog runs in Phase 06 — do NOT add Storybook config
  to this package.

When done, run and report results for:
- pnpm --filter @starter/ui-core build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-core — Button.test.tsx must pass; the registry.test.ts from 04.1 must
  still pass after the sample atom is removed/replaced)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from
the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a
PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-core build` succeeds (tsup emits dist; `button.css` is copied to `dist/atoms/Button/` or otherwise bundled per the tsup config from 04.1).
- `pnpm -r typecheck` passes for `@starter/ui-core` (the Button folder + registry.ts typecheck).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Button.test.tsx`: renders; variant/size classes applied; `loading` shows spinner and prevents `onClick`; `disabled` sets the attribute and `aria-disabled`; keyboard activation fires `onClick`; a11y invariants hold; `buttonSpec` parses (`componentSpecSchema.parse` does not throw); after `registerAll()`, `lookup('Button')` resolves.
  - `registry.test.ts` (from 04.1) still passes after the sample atom is replaced by `Button`.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Button folder files exist with JSDoc on `Button`, `ButtonProps`, `ButtonVariant`, `ButtonSize`, `buttonPropsSchema`, and `buttonSpec`.
- `button.css` uses only `var(--token)`; `buttonSpec.themeKeys` lists every token consumed.
- `buttonSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Button'`, `package: '@starter/ui-core'`, slots `['children']`, events `['onClick','onFocus']`.
- `registerAll()` registers `Button`; `lookup('Button')` resolves after `registerAll()`.
- `Button.stories.tsx` exists with CSF 3 stories (default, each variant, sizes, loading, disabled, dark theme).
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `ComponentSpec` `component` field handling may have deviated in Phase 02/03 (e.g. the registry takes `register(spec)` and reads `spec.component`) — adapt `registerAll()` to the actual `register` signature and log.
- axe may not be importable from the test setup in this phase (the `@storybook/addon-a11y` runs in Phase 06) — assert the documented a11y invariants (role, disabled state, aria attributes, keyboard activation) directly via Testing Library and log the substitution.
- tsup's per-component CSS bundling may require a different loader/plugin than the one configured in 04.1 — adapt and log; the contract is that `button.css` reaches consumers when they import `@starter/ui-core`.
- The `React.ButtonHTMLAttributes` extension plus a Zod schema with overlapping optional keys may surface a type clash in strict mode — resolve by widening the schema's native-attribute fields with `z.any().optional()` and log.
