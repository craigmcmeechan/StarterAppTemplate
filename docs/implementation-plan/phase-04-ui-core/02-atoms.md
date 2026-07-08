# Phase 04 — ui-core · Substep 04.2 — Atoms: `Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Implement **all six `@starter/ui-core` atoms** in one substep, each in its own per-component folder under `src/atoms/<Name>/` following the seven-file pattern (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`) from `docs/ui-library.md`. The six atoms are `Button`, `Icon`, `Input`, `Label`, `Badge`, and `Text`. Each atom is presentational, depends on **no other `ui-core` component** (atoms are independent of each other unless one composes another, per the lower-only rule), consumes `@starter/theme` tokens via `var(--token)` only (no hard-coded colors/sizes/radii), ships a Zod-validated `ComponentSpec` (level `atom`) via `defineComponentSpec`, self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests plus a Storybook CSF 3 story set (authored now; the catalog is aggregated by `@starter/storybook` in Phase 06). This substep also wires all six atoms into the package's `registerAll()` so importing `@starter/ui-core` registers them, and removes the 04.1 placeholder/sample atom now that the real atoms exist.

`Text` is notable because the schema-driven renderer uses it as the leaf content node (a `PageSpec` may set `Text`'s `value` prop to inject a string into a slot); `Button` is the reference implementation of the per-component folder pattern that every future component follows.

## Files

Six component folders, each with the same seven files, plus the shared `registry.ts` update:

- `packages/ui-core/src/atoms/Button/index.ts` — barrel: re-exports `Button`, `ButtonProps`, `ButtonVariant`, `ButtonSize`, `buttonSpec`. Pure re-export; no logic.
- `packages/ui-core/src/atoms/Button/Button.tsx` — the React component. Imports `ButtonProps` from `./types`, imports `./button.css`, renders a `<button>` with variant/size/loading/disabled applied via class names (`btn btn--<variant> btn--<size>`). When `loading` is true, render a spinner element and set `disabled` to true (so clicks cannot fire — `loading` implies disabled). Spread through legitimate native button attributes (`onClick`, `type`, `aria-*`). JSDoc on the component and props.
- `packages/ui-core/src/atoms/Button/button.css` — styles consuming tokens via `var(--token)` (e.g. `var(--color-primary)`, `var(--color-bg)`, `var(--radius-button)`, `var(--space-2)`, `var(--font-size-md)`). Variant + size + loading classes. No hard-coded values.
- `packages/ui-core/src/atoms/Button/types.ts` — `ButtonProps` (extends `React.ButtonHTMLAttributes<HTMLButtonElement>`), `ButtonVariant` (`'primary' | 'secondary' | 'ghost'`), `ButtonSize` (`'sm' | 'md' | 'lg'`), and the Zod `buttonPropsSchema` (`z.object({ variant: z.enum(['primary','secondary','ghost']).optional(), size: z.enum(['sm','md','lg']).optional(), loading: z.boolean().optional(), disabled: z.boolean().optional(), type: z.enum(['button','submit','reset']).optional(), children: z.any().optional(), onClick: z.any().optional(), onFocus: z.any().optional() })`). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Button/Button.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders with default props; applies variant/size classes; `loading` shows a spinner and `disabled`/`loading` prevent `onClick`; `disabled` sets the `disabled` attribute and `aria-disabled`; keyboard: a focused, enabled Button fires `onClick` on Enter/Space; a11y invariants; spec valid (`componentSpecSchema.parse(buttonSpec)` does not throw); after `registerAll()`, `lookup('Button')` resolves (use `clearRegistry()` in `beforeEach`).
- `packages/ui-core/src/atoms/Button/Button.stories.tsx` — CSF 3 stories: Default, Primary, Secondary, Ghost, Small, Medium, Large, Loading, Disabled, DarkTheme.
- `packages/ui-core/src/atoms/Button/Button.spec.ts` — `buttonSpec = defineComponentSpec({ name: 'Button', level: 'atom', package: '@starter/ui-core', category: 'actions', summary: 'Triggers an action.', component: Button, props: buttonPropsSchema, slots: ['children'], events: ['onClick', 'onFocus'], defaults: { variant: 'primary', size: 'md', loading: false, disabled: false }, themeKeys: ['color.primary', 'color.bg', 'radius.button', 'space.2', 'font.size.md'], version: 1 })`. JSDoc on the spec export.

- `packages/ui-core/src/atoms/Icon/index.ts` — barrel: re-exports `Icon`, `IconProps`, `IconName`, `IconSize`, `iconSpec`.
- `packages/ui-core/src/atoms/Icon/Icon.tsx` — renders an inline `<svg>` for the requested `name`; sets `aria-hidden` when decorative, or `aria-label`/`role="img"` when a `title` is provided; sets `focusable="false"` for decorative icons; size via class names (`icon--sm`/`icon--md`/`icon--lg`); uses `currentColor`. Ship a small starter set of 4–6 inline SVG icons (e.g. check, close, chevron-down, search, plus, info) keyed by `IconName`; unknown `name` renders nothing (or a fallback) without throwing. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Icon/icon.css` — size classes using `var(--token)` (e.g. `var(--icon-size-sm|md|lg)` or `var(--space-*)`); `color: currentColor`. No hard-coded values.
- `packages/ui-core/src/atoms/Icon/types.ts` — `IconName` union of the starter icons; `IconSize = 'sm' | 'md' | 'lg'`; `IconProps = { name: IconName; size?: IconSize; title?: string; className?: string }`; `iconPropsSchema = z.object({ name: z.string().min(1), size: z.enum(['sm','md','lg']).optional(), title: z.string().optional(), className: z.string().optional() })` (use `z.string()` for `name` if the exact union is too narrow for the registry — document the choice). JSDoc on every exported type and the schema.
- `packages/ui-core/src/atoms/Icon/Icon.test.tsx` — renders a known icon's `<svg>`; unknown name does not throw; size class applied; `title` sets `role="img"` + `aria-label`; absence sets `aria-hidden="true"` + `focusable="false"`; a11y invariants; `iconSpec` parses; after `registerAll()`, `lookup('Icon')` resolves.
- `packages/ui-core/src/atoms/Icon/Icon.stories.tsx` — CSF 3 stories: Default (grid of the starter names), Small, Medium, Large, WithTitle, DarkTheme.
- `packages/ui-core/src/atoms/Icon/Icon.spec.ts` — `iconSpec = defineComponentSpec({ name: 'Icon', level: 'atom', package: '@starter/ui-core', category: 'media', summary: 'Renders an SVG icon by name.', component: Icon, props: iconPropsSchema, slots: [], events: [], defaults: { size: 'md' }, themeKeys: ['icon.size.sm', 'icon.size.md', 'icon.size.lg', 'color.fg'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/atoms/Input/index.ts` — barrel: re-exports `Input`, `InputProps`, `inputSpec`.
- `packages/ui-core/src/atoms/Input/Input.tsx` — renders an `<input>` (type defaults to `'text'`); controlled: forwards `value` and `onChange` (and other native attributes via spread); when `invalid` is true, sets `aria-invalid="true"` and adds the `input--invalid` class; applies `input--disabled`/`input--readonly` classes alongside the native `disabled`/`readOnly` attributes. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Input/input.css` — states using only `var(--token)` (e.g. `var(--color-bg)`, `var(--color-fg)`, `var(--color-border)`, `var(--radius-input)`, `var(--space-2)`, `var(--color-focus-ring)` for the focus ring): default, focus, disabled, invalid. No hard-coded values.
- `packages/ui-core/src/atoms/Input/types.ts` — `InputProps` (extends `React.InputHTMLAttributes<HTMLInputElement>` with `invalid?: boolean`); `inputPropsSchema = z.object({ value: z.string().optional(), defaultValue: z.string().optional(), onChange: z.any().optional(), onFocus: z.any().optional(), onBlur: z.any().optional(), type: z.enum(['text','email','password','search','url','tel','number']).optional(), placeholder: z.string().optional(), disabled: z.boolean().optional(), readOnly: z.boolean().optional(), invalid: z.boolean().optional(), name: z.string().optional(), id: z.string().optional(), 'aria-label': z.string().optional(), 'aria-labelledby': z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/atoms/Input/Input.test.tsx` — renders an `<input>`; `user.type` fires `onChange` with the typed characters; `disabled` blocks typing and sets the attribute; `readOnly` blocks typing (`value` shown); `invalid` sets `aria-invalid="true"` + the `input--invalid` class; focus applies the focus-ring class; a11y invariants (labelled via `aria-label`); `inputSpec` parses; after `registerAll()`, `lookup('Input')` resolves.
- `packages/ui-core/src/atoms/Input/Input.stories.tsx` — CSF 3 stories: Default, WithPlaceholder, Disabled, ReadOnly, Invalid, DarkTheme.
- `packages/ui-core/src/atoms/Input/Input.spec.ts` — `inputSpec = defineComponentSpec({ name: 'Input', level: 'atom', package: '@starter/ui-core', category: 'forms', summary: 'Text input field.', component: Input, props: inputPropsSchema, slots: [], events: ['onChange', 'onFocus', 'onBlur'], defaults: { type: 'text', invalid: false, disabled: false }, themeKeys: ['color.bg', 'color.fg', 'color.border', 'radius.input', 'space.2', 'color.focus.ring'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/atoms/Label/index.ts` — barrel: re-exports `Label`, `LabelProps`, `labelSpec`.
- `packages/ui-core/src/atoms/Label/Label.tsx` — renders a `<label>` with `htmlFor`; when `required` is true, render a `<span class="label__required" aria-hidden="true">*</span>` after the text and set `aria-required="true"` (document the chosen approach in JSDoc — signalling requiredness for the associated control). JSDoc on the component and props.
- `packages/ui-core/src/atoms/Label/label.css` — typography via `var(--token)` (e.g. `var(--color-fg)`, `var(--font-size-sm)`, `var(--font-weight-medium)`, `var(--color-required)` for the `*`). No hard-coded values.
- `packages/ui-core/src/atoms/Label/types.ts` — `LabelProps` (extends `React.LabelHTMLAttributes<HTMLLabelElement>` with `required?: boolean`); `labelPropsSchema = z.object({ htmlFor: z.string().optional(), required: z.boolean().optional(), children: z.any().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/atoms/Label/Label.test.tsx` — renders the label text; `htmlFor` set on the element; `required` renders the `*` indicator and sets `aria-required="true"`; association: render a `<Label htmlFor="x">` plus an `<input id="x">`, clicking the label focuses the input (`document.activeElement === input`); a11y invariants; `labelSpec` parses; after `registerAll()`, `lookup('Label')` resolves.
- `packages/ui-core/src/atoms/Label/Label.stories.tsx` — CSF 3 stories: Default, Required, WithHint, DarkTheme.
- `packages/ui-core/src/atoms/Label/Label.spec.ts` — `labelSpec = defineComponentSpec({ name: 'Label', level: 'atom', package: '@starter/ui-core', category: 'forms', summary: 'A label associated to a form control.', component: Label, props: labelPropsSchema, slots: ['children'], events: [], defaults: { required: false }, themeKeys: ['color.fg', 'font.size.sm', 'font.weight.medium', 'color.required'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/atoms/Badge/index.ts` — barrel: re-exports `Badge`, `BadgeProps`, `BadgeTone`, `badgeSpec`.
- `packages/ui-core/src/atoms/Badge/Badge.tsx` — renders a `<span class="badge badge--<tone>">`. When `count` is provided: render the count, capped at `max` (render `{max}+` when `count > max`); set `role="status"` and an `aria-label` describing the count (e.g. "3 unread"). When only `children` is provided, render the children (status pill) without `role="status"`. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Badge/badge.css` — tone classes using only `var(--token)` (e.g. `--color-badge-neutral-bg`, `--color-badge-info-fg`, `--radius-badge`, `--font-size-xs`, `--space-1`): background/foreground per tone, radius, font-size, padding. No hard-coded values.
- `packages/ui-core/src/atoms/Badge/types.ts` — `BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'`; `BadgeProps = { tone?: BadgeTone; count?: number; max?: number; children?: React.ReactNode; className?: string }`; `badgePropsSchema = z.object({ tone: z.enum(['neutral','info','success','warning','danger']).optional(), count: z.number().int().nonnegative().optional(), max: z.number().int().nonnegative().optional(), children: z.any().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/atoms/Badge/Badge.test.tsx` — renders children (status pill); renders a `count`; when `count > max`, shows `{max}+` (e.g. count 120, max 99 → "99+"); tone class applied; `count` sets `role="status"` and an `aria-label`; a11y invariants; `badgeSpec` parses; after `registerAll()`, `lookup('Badge')` resolves.
- `packages/ui-core/src/atoms/Badge/Badge.stories.tsx` — CSF 3 stories: Default (one per tone), Count, Overflow, DarkTheme.
- `packages/ui-core/src/atoms/Badge/Badge.spec.ts` — `badgeSpec = defineComponentSpec({ name: 'Badge', level: 'atom', package: '@starter/ui-core', category: 'feedback', summary: 'A count or status pill.', component: Badge, props: badgePropsSchema, slots: ['children'], events: [], defaults: { tone: 'neutral', max: 99 }, themeKeys: ['color.badge.neutral.bg', 'color.badge.info.fg', 'color.badge.success.fg', 'color.badge.warning.fg', 'color.badge.danger.fg', 'radius.badge', 'font.size.xs', 'space.1'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/atoms/Text/index.ts` — barrel: re-exports `Text`, `TextProps`, `TextVariant`, `TextElement`, `TextAlign`, `textSpec`.
- `packages/ui-core/src/atoms/Text/Text.tsx` — renders the `as` element (default `'p'`) with content from `value` (preferred) or `children`, and a class `text text--<variant> text--<align>`. If both `value` and `children` are provided, prefer `value` (document in JSDoc). JSDoc on the component and props.
- `packages/ui-core/src/atoms/Text/text.css` — variant classes mapping to font-size/weight via `var(--token)` (e.g. `--font-size-sm|md|lg|xl|2xl`, `--font-weight-regular|medium|bold`, `--color-fg`, `--color-fg-muted`); align classes; muted color for the `caption` variant via `var(--color-fg-muted)`. No hard-coded values.
- `packages/ui-core/src/atoms/Text/types.ts` — `TextVariant = 'caption' | 'body' | 'subtitle' | 'title' | 'heading' | 'display'`; `TextElement = 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'`; `TextAlign = 'left' | 'center' | 'right'`; `TextProps = { variant?: TextVariant; as?: TextElement; align?: TextAlign; value?: React.ReactNode; children?: React.ReactNode; className?: string }`; `textPropsSchema = z.object({ variant: z.enum(['caption','body','subtitle','title','heading','display']).optional(), as: z.enum(['p','span','div','h1','h2','h3','h4','h5','h6']).optional(), align: z.enum(['left','center','right']).optional(), value: z.any().optional(), children: z.any().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/atoms/Text/Text.test.tsx` — renders `value`; renders `children` when `value` absent; prefers `value` when both set; variant class applied (`text--body` etc.); `as` renders the right element tag (e.g. `as="h2"` → `<h2>`); align class applied; a11y: when `as` is `h1`–`h6`, the element has the matching heading role (implicit); `textSpec` parses; after `registerAll()`, `lookup('Text')` resolves.
- `packages/ui-core/src/atoms/Text/Text.stories.tsx` — CSF 3 stories: Caption, Body, Subtitle, Title, Heading, Display, AsHeading (each `as`), Align, DarkTheme.
- `packages/ui-core/src/atoms/Text/Text.spec.ts` — `textSpec = defineComponentSpec({ name: 'Text', level: 'atom', package: '@starter/ui-core', category: 'typography', summary: 'A typographic primitive.', component: Text, props: textPropsSchema, slots: ['children'], events: [], defaults: { variant: 'body', as: 'p', align: 'left' }, themeKeys: ['font.size.caption', 'font.size.body', 'font.size.subtitle', 'font.size.title', 'font.size.heading', 'font.size.display', 'font.weight.regular', 'font.weight.medium', 'font.weight.bold', 'color.fg', 'color.fg.muted'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/registry.ts` — updated (started in 04.1) to import all six atom folders and call `register(<spec>, <Component>)` for each inside `registerAll()`:
  - `{ buttonSpec, Button }` from `'./atoms/Button'`
  - `{ iconSpec, Icon }` from `'./atoms/Icon'`
  - `{ inputSpec, Input }` from `'./atoms/Input'`
  - `{ labelSpec, Label }` from `'./atoms/Label'`
  - `{ badgeSpec, Badge }` from `'./atoms/Badge'`
  - `{ textSpec, Text }` from `'./atoms/Text'`
    Remove the 04.1 placeholder/sample atom: delete `src/atoms/sample/` if present and drop its import/register call.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: ALL SIX atoms in @starter/ui-core
(Button, Icon, Input, Label, Badge, Text), in one dispatch.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern: index.ts, <Name>.tsx, <name>.css, types.ts,
  <Name>.test.tsx, <Name>.stories.tsx, <Name>.spec.ts; the ComponentSpec contract; naming conventions;
  self-registration; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (ComponentSpec shape; registry.register(spec, component); the worked example
  uses Text as a leaf node with a `value` prop; importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; never hard-coded; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ folder layout)
- docs/implementation-plan/phase-04-ui-core/02-atoms.md  (this substep)

Scope (do ONLY this — implement the six atom folders below + wire them all into registerAll):
1. Create the seven files under each of packages/ui-core/src/atoms/{Button,Icon,Input,Label,Badge,Text}/
   exactly as listed in this substep's Files section, following the per-component folder pattern from
   docs/ui-library.md.

2. Button.tsx: `export function Button(props: ButtonProps): JSX.Element` rendering a <button> with class
   names derived from variant/size/loading/disabled (e.g. `btn btn--primary btn--md`). When `loading` is
   true, render a spinner element and set `disabled` to true (so clicks cannot fire — loading implies
   disabled). Spread through legitimate native button attributes (onClick, type, aria-*). JSDoc on the
   component and on every prop in ButtonProps.

3. Icon.tsx: `export function Icon(props: IconProps): JSX.Element` rendering an inline <svg> for the
   requested `name`. Ship a small starter set of 4–6 inline SVG icons (e.g. check, close, chevron-down,
   search, plus, info) keyed by `IconName`; unknown `name` renders nothing (or a fallback) without throwing.
   When `title` is provided, set `role="img"` and `aria-label={title}`; otherwise `aria-hidden="true"`
   (decorative) and `focusable="false"`. Apply size via class names; use `currentColor`. JSDoc on the
   component and on every prop in IconProps.

4. Input.tsx: `export function Input(props: InputProps): JSX.Element` rendering an <input> (type defaults
   to 'text'). Controlled: forward `value` and `onChange` (and other native attributes via spread). When
   `invalid` is true, set `aria-invalid="true"` and add the `input--invalid` class. Apply
   `input--disabled`/`input--readonly` classes alongside the native `disabled`/`readOnly` attributes.
   JSDoc on the component and on every prop in InputProps.

5. Label.tsx: `export function Label(props: LabelProps): JSX.Element` rendering a <label> with `htmlFor`.
   When `required` is true, render a `<span class="label__required" aria-hidden="true">*</span>` after the
   text and set `aria-required="true"` (signal requiredness for the associated control; document the
   approach in JSDoc). JSDoc on the component and on every prop in LabelProps.

6. Badge.tsx: `export function Badge(props: BadgeProps): JSX.Element` rendering a <span> with class
   `badge badge--<tone>`. When `count` is provided: render the count, capped at `max` (render `{max}+`
   when `count > max`); set `role="status"` and an `aria-label` describing the count. When only `children`
   is provided, render the children (status pill) without `role="status"`. JSDoc on the component and on
   every prop in BadgeProps.

7. Text.tsx: `export function Text(props: TextProps): JSX.Element` rendering the `as` element (default 'p')
   with content from `value` (preferred) or `children`, and a class `text text--<variant> text--<align>`.
   If both `value` and `children` are provided, prefer `value` (document in JSDoc). JSDoc on the component
   and on every prop in TextProps.

8. For each atom, write <name>.css with the documented token-only rules (variants, sizes, states). No
   hard-coded colors/radii/font-sizes/spacing — only `var(--token)`.

9. For each atom, write types.ts with the exact TS types and Zod schemas listed in this substep's Files
   section. JSDoc on every exported type and schema. The justified `z.any().optional()` exceptions for
   children/onClick/onFocus/onBlur/value are documented (React nodes/handlers are not Zod-serialisable).

10. For each atom, write <Name>.test.tsx (Vitest + Testing Library + @testing-library/user-event) covering
    the cases listed in the Files section for that atom: rendering, variant/size/state classes, interactions,
    a11y invariants (assert the documented invariants directly via Testing Library if axe is not importable
    in this phase), spec validity (`componentSpecSchema.parse(<spec>)` does not throw; spec has the right
    name/level/package), and registration (`lookup('<Name>')` resolves after `registerAll()`, using
    `clearRegistry()` in `beforeEach` and calling `registerAll()` inside each registration test).

11. For each atom, write <Name>.stories.tsx (CSF 3) with the stories listed in the Files section. Keep
    stories presentational. Do NOT add Storybook config to this package (the catalog runs in Phase 06).

12. For each atom, write <Name>.spec.ts exporting the `defineComponentSpec({ ... })` exactly as specified
    in the Files section (level 'atom', the category, props schema, slots, events, defaults, themeKeys,
    version 1). Re-export the spec from the atom's index.ts.

13. For each atom, write index.ts (barrel): `export { <Name> } from './<Name>'; export type { ... } from
    './types'; export { <name>Spec } from './<Name>.spec';`.

14. Update packages/ui-core/src/registry.ts: import all six atom folders' spec + component and call
    `register(<spec>, <Component>)` for each inside `registerAll()`. Remove the placeholder/sample atom from
    04.1: delete src/atoms/sample/ and drop its import/register call.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md — exactly the seven files per atom, no more, no less.
- CSS consumes `var(--token)` only; each spec's themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (children/onClick/onFocus/onBlur/value as `z.any().optional()`
  is the justified exception — React nodes/handlers are not Zod-serialisable; document it in a JSDoc note).
- The story files are authored now but the Storybook catalog runs in Phase 06 — do NOT add Storybook config
  to this package.
- Atoms depend on NO other ui-core component.

When done, run and report results for:
- pnpm --filter @starter/ui-core build
- pnpm -r typecheck
- pnpm --filter @starter/ui-core test  (scoped — root pnpm vitest run has a pre-existing Vitest-4 setupFiles
  bug, PV-010; scoped verification is the Phase 01-04 convention)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from
the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a
PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-core build` succeeds and each atom's `.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (all six atom folders + `registry.ts` typecheck).
- `pnpm --filter @starter/ui-core test` passes:
  - Each atom's `*.test.tsx`: rendering; variant/size/state classes; interactions; a11y invariants; `<name>Spec` parses (`componentSpecSchema.parse` does not throw); after `registerAll()`, `lookup('<Name>')` resolves.
  - `registry.test.ts` (from 04.1) still passes after the sample atom is replaced by the six real atoms.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- All six atom folders exist with the seven files + JSDoc on each component, props, variants/enums, schemas, and specs.
- Each `<name>.css` uses only `var(--token)`; each `<name>Spec.themeKeys` lists every token consumed.
- Each `<name>Spec` is a valid `ComponentSpec` with `level: 'atom'`, `name: '<Name>'`, `package: '@starter/ui-core'`, and the documented slots/events/defaults.
- `registerAll()` registers all six atoms; `lookup('Button'|'Icon'|'Input'|'Label'|'Badge'|'Text')` all resolve after `registerAll()`.
- Each `*.stories.tsx` exists with CSF 3 stories.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `ComponentSpec` `component` field handling may have deviated in Phase 02/03 (e.g. the registry takes `register(spec)` and reads `spec.component`) — adapt `registerAll()` to the actual `register` signature and log.
- axe may not be importable from the test setup in this phase (the `@storybook/addon-a11y` runs in Phase 06) — assert the documented a11y invariants (role, disabled state, aria attributes, keyboard activation) directly via Testing Library and log the substitution.
- tsup's per-component CSS bundling may require a different loader/plugin than the one configured in 04.1 — adapt and log; the contract is that each `<name>.css` reaches consumers when they import `@starter/ui-core`.
- Extending `React.*HTMLAttributes` plus a Zod schema with overlapping native keys may type-clash in strict mode — widen native keys with `z.any().optional()` and log.
- The theme may not define explicit `--icon-size-*` tokens — fall back to `--space-*` tokens (e.g. `var(--space-3)`) for Icon sizes and update `themeKeys`; log.
- `IconName` as a string union may be too narrow for the registry's generic `props` validation — widen the schema to `z.string()` and log the trade-off (the TS union stays for editor autocomplete; the schema is permissive).
- The theme may not define `--color-focus-ring` — use the closest focus/border token (e.g. `var(--color-primary)`) and update `themeKeys`; log.
- jsdom does not fully resolve `:focus-visible` or computed outline styles — assert the focus-ring class is applied rather than the computed style and log.
- The theme may not define `--color-required` — use `var(--color-danger)`/`var(--color-error)` and update `themeKeys`; log. `aria-required` on a `<label>` is technically valid but more commonly set on the control — if the react-library ESLint preset flags it, document the choice, log. jsdom's focus behaviour for `htmlFor` association may require `userEvent.click(label)` rather than `fireEvent.click` — adapt and log.
- The theme may not define per-tone `--color-badge-*` tokens — map tones to the closest semantic tokens (e.g. `--color-success`, `--color-danger`, `--color-warning`, `--color-info`, `--color-neutral`) and update `themeKeys`; log. `role="status"` on a count badge may be too noisy for live-region semantics — if flagged, use `role="img"` with `aria-label` or omit the role and rely on `aria-label`; document and log. Overflow formatting (`{max}+`) for `count === max` (equal, not greater) — decide whether to show `max` or `max+` at equality and assert it in the test; log.
- The theme may not define all six `--font-size-*` tokens — map the Text variant set to whatever sizes exist (collapse variants if needed) and update `themeKeys`; log. The `as` polymorphic element with a Zod `z.enum` may constrain the registry more than the TS union — if a consumer needs a tag outside the enum, widen the schema to `z.string()` and log. `value` vs `children` precedence may confuse the schema-driven renderer (it sets props, not children, by default) — document that the renderer populates `value` and `children` is a slot fallback; log.
