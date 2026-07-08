# Phase 04 — ui-core · Substep 04.3 — Molecules: `FormField`, `MenuItem`

**Status:** not started
**Depends on:** 04.2
**Scope package:** `@starter/ui-core`

## Goal

Implement **both `@starter/ui-core` molecules** in one substep, each in its own per-component folder under `src/molecules/<Name>/` following the seven-file pattern (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`) from `docs/ui-library.md`. The two molecules are `FormField` and `MenuItem`. Each honours the lower-only dependency rule (a molecule depends on atoms only): `FormField` composes the `Label` + `Input` atoms (from 04.2) plus an optional error/hint message, forming a single labelled field unit; `MenuItem` composes the `Icon` + `Text` atoms (from 04.2) into a single menu entry with an optional trailing shortcut. Each consumes `@starter/theme` tokens via `var(--token)` only, ships a Zod-validated `ComponentSpec` (level `molecule`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests plus a Storybook CSF 3 story set (authored now; catalog runs in Phase 06). This substep also wires both molecules into `registerAll()` so importing `@starter/ui-core` registers them (in addition to the atoms from 04.2).

## Files

Two component folders, each with the same seven files, plus the shared `registry.ts` update:

- `packages/ui-core/src/molecules/FormField/index.ts` — barrel: re-exports `FormField`, `FormFieldProps`, `formFieldSpec`.
- `packages/ui-core/src/molecules/FormField/FormField.tsx` — the React component. Composes `<Label htmlFor={fieldId} required={required}>{label}</Label>` + an `<Input id={fieldId} aria-describedby={error ? errorId : undefined} aria-invalid={!!error} invalid={!!error} disabled={disabled} required={required} ... />` +, when `error` is set, an error `<span id={errorId} class="form-field__error" role="alert">{error}</span>` +, when `hint` is set and `error` is not, a hint `<span id={hintId} class="form-field__hint">{hint}</span>` (wire `aria-describedby` to the hint id). `fieldId`: use the provided `id` prop, else derive a stable id from `name` (or via React's `useId`). `errorId`/`hintId` derive from `fieldId`. Forward `onChange`/`onFocus`/`onBlur` to the Input. Imports the atoms via `../../atoms/Input` and `../../atoms/Label`; does NOT re-export them. JSDoc on the component and props.
- `packages/ui-core/src/molecules/FormField/form-field.css` — layout tokens via `var(--token)` (e.g. `--space-1`/`--space-2` for stack spacing, `--color-danger` for the error text, `--color-fg-muted` for the hint). No hard-coded values.
- `packages/ui-core/src/molecules/FormField/types.ts` — `FormFieldProps = { label: string; name?: string; id?: string; value?: string; defaultValue?: string; onChange?: ...; onFocus?: ...; onBlur?: ...; type?: 'text'|'email'|'password'|'search'|'url'|'tel'|'number'; placeholder?: string; disabled?: boolean; required?: boolean; error?: string; hint?: string; className?: string }`; `formFieldPropsSchema = z.object({ label: z.string(), name: z.string().optional(), id: z.string().optional(), value: z.string().optional(), defaultValue: z.string().optional(), onChange: z.any().optional(), onFocus: z.any().optional(), onBlur: z.any().optional(), type: z.enum(['text','email','password','search','url','tel','number']).optional(), placeholder: z.string().optional(), disabled: z.boolean().optional(), required: z.boolean().optional(), error: z.string().optional(), hint: z.string().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/molecules/FormField/FormField.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders label + input; `htmlFor` on the label matches `id` on the input; clicking the label focuses the input; `error` renders the message, the input has `aria-invalid="true"` and `aria-describedby` pointing at the error element's id, and the error element has `role="alert"`; `required` propagates (label shows the `*` indicator, input has `aria-required`/`required`); `disabled` disables the input; `hint` (no error) wires `aria-describedby` to the hint element; a11y invariants; `formFieldSpec` parses; after `registerAll()`, `lookup('FormField')` resolves (use `clearRegistry()` in `beforeEach`).
- `packages/ui-core/src/molecules/FormField/FormField.stories.tsx` — CSF 3 stories: Default, WithPlaceholder, Required, WithError, WithHint, Disabled, DarkTheme.
- `packages/ui-core/src/molecules/FormField/FormField.spec.ts` — `formFieldSpec = defineComponentSpec({ name: 'FormField', level: 'molecule', package: '@starter/ui-core', category: 'forms', summary: 'A labelled input with optional error.', component: FormField, props: formFieldPropsSchema, slots: [], events: ['onChange', 'onFocus', 'onBlur'], defaults: { type: 'text', required: false, disabled: false }, themeKeys: ['space.1', 'space.2', 'color.danger', 'color.fg.muted'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/molecules/MenuItem/index.ts` — barrel: re-exports `MenuItem`, `MenuItemProps`, `menuItemSpec`.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.tsx` — renders a focusable element with `role="menuitem"`: a `<div role="menuitem" tabIndex={disabled ? -1 : 0}>` OR a `<button role="menuitem">` (button preferred for native activation; div acceptable if you handle keyboard manually — document the choice). Apply `menu-item menu-item--<state>` classes. Compose: a leading `<Icon name={icon} />` (when `icon` is set), a `<Text variant="body">{label}</Text>`, and a trailing `<Text variant="caption" className="menu-item__shortcut">{shortcut}</Text>` (when `shortcut` is set). Keyboard: `Enter` and `Space` fire `onClick` (if using a div; native for a button). `disabled` sets `aria-disabled="true"`, `tabIndex={-1}`, and prevents `onClick`. `active` applies the `menu-item--active` class (document if you add `aria-current`). Imports `IconName` from `../../atoms/Icon` and `Icon`/`Text` via `../../atoms/`; does NOT re-export them. JSDoc on the component and props.
- `packages/ui-core/src/molecules/MenuItem/menu-item.css` — layout tokens via `var(--token)` (e.g. `--space-2`/`--space-3`, `--color-bg-hover`, `--color-fg`, `--color-fg-muted`, `--radius-menu-item`). States: default, hover, focus, disabled, active. No hard-coded values.
- `packages/ui-core/src/molecules/MenuItem/types.ts` — `MenuItemProps = { icon?: IconName; label: string; shortcut?: string; disabled?: boolean; active?: boolean; onClick?: (e: React.MouseEvent|KeyboardEvent) => void; onFocus?: ...; onBlur?: ...; className?: string }` (import `IconName` from `../../atoms/Icon`); `menuItemPropsSchema = z.object({ icon: z.string().optional(), label: z.string(), shortcut: z.string().optional(), disabled: z.boolean().optional(), active: z.boolean().optional(), onClick: z.any().optional(), onFocus: z.any().optional(), onBlur: z.any().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders icon + label + shortcut text; `role="menuitem"` set; `tabindex` 0 when enabled, -1 when disabled; keyboard: focus the item, press Enter and Space → `onClick` fires (when enabled); `disabled` sets `aria-disabled="true"` and prevents onClick (Enter/Space/click); `active` applies the `menu-item--active` class; a11y invariants; `menuItemSpec` parses; after `registerAll()`, `lookup('MenuItem')` resolves.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.stories.tsx` — CSF 3 stories: Default, WithIcon, WithShortcut, Active, Disabled, DarkTheme.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.spec.ts` — `menuItemSpec = defineComponentSpec({ name: 'MenuItem', level: 'molecule', package: '@starter/ui-core', category: 'navigation', summary: 'A single menu entry with icon, label, and optional shortcut.', component: MenuItem, props: menuItemPropsSchema, slots: [], events: ['onClick', 'onFocus', 'onBlur'], defaults: { disabled: false, active: false }, themeKeys: ['space.2', 'space.3', 'color.bg.hover', 'color.fg', 'color.fg.muted', 'radius.menu.item'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/registry.ts` — updated (after 04.2) to import both molecule folders and call `register(<spec>, <Component>)` for each inside `registerAll()` (after the atom registrations):
  - `{ formFieldSpec, FormField }` from `'./molecules/FormField'`
  - `{ menuItemSpec, MenuItem }` from `'./molecules/MenuItem'`

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: BOTH molecules in @starter/ui-core
(FormField, MenuItem), in one dispatch.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — molecules
  depend on atoms; self-registration)
- docs/schema-driven-ui.md  (registry.register; the worked example uses FormField as a field node;
  importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/molecules/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/03-molecules.md  (this substep)
- packages/ui-core/src/atoms/Input/, packages/ui-core/src/atoms/Label/, packages/ui-core/src/atoms/Icon/,
  packages/ui-core/src/atoms/Text/  (the atoms these molecules compose — import via internal relative
  paths e.g. '../../atoms/Input'; do NOT re-export them from the molecule barrels)

Scope (do ONLY this — implement the two molecule folders + wire them into registerAll):
1. Create the seven files under each of packages/ui-core/src/molecules/{FormField,MenuItem}/ exactly as
   listed in this substep's Files section, following the per-component folder pattern from
   docs/ui-library.md.

2. FormField.tsx: `export function FormField(props: FormFieldProps): JSX.Element` composing:
   - a <Label htmlFor={fieldId} required={required}>{label}</Label>
   - an <Input id={fieldId} aria-describedby={error ? errorId : undefined} aria-invalid={!!error}
     invalid={!!error} disabled={disabled} required={required} ... />
   - when `error` is set, a <span id={errorId} class="form-field__error" role="alert">{error}</span>
   - when `hint` is set and `error` is not, a <span id={hintId} class="form-field__hint">{hint}</span>
     (and wire aria-describedby to the hint id)
   `fieldId`: use the provided `id` prop, else derive a stable id from `name` (or via React's useId).
   `errorId`/`hintId` derive from `fieldId`. Forward onChange/onFocus/onBlur to the Input. JSDoc on the
   component and on every prop in FormFieldProps.

3. MenuItem.tsx: `export function MenuItem(props: MenuItemProps): JSX.Element` rendering a focusable
   element with `role="menuitem"`. Use a <div role="menuitem" tabIndex={disabled ? -1 : 0}> OR a
   <button role="menuitem"> (document the choice; button preferred for native activation). Apply
   `menu-item menu-item--<state>` classes. Compose a leading <Icon name={icon} /> (when `icon` is set),
   a <Text variant="body">{label}</Text>, and a trailing <Text variant="caption" className="menu-item__shortcut">{shortcut}</Text>
   (when `shortcut` is set). Keyboard: Enter and Space fire onClick (if using a div). `disabled` sets
   aria-disabled="true", tabIndex={-1}, and prevents onClick. `active` applies the menu-item--active class.
   JSDoc on the component and on every prop in MenuItemProps.

4. Write each molecule's <name>.css with the documented token-only rules (stack/hover/focus/disabled/active
   states). No hard-coded values.

5. Write each molecule's types.ts with the exact TS types and Zod schemas listed in this substep's Files
   section. JSDoc on every exported type and schema. The justified z.any().optional() exceptions for
   onChange/onFocus/onBlur are documented (handlers are not Zod-serialisable).

6. Write each molecule's <Name>.test.tsx (Vitest + Testing Library + @testing-library/user-event) covering
   the cases listed in the Files section: FormField label association (htmlFor↔id, click focuses input),
   error (aria-invalid + aria-describedby + role="alert"), required/disabled propagation, hint wiring;
   MenuItem role/tabindex/keyboard/disabled/active; a11y invariants (assert documented invariants directly
   via Testing Library if axe is not importable in this phase); spec validity (componentSpecSchema.parse
   does not throw; spec has the right name/level/package); and registration (lookup('<Name>') resolves
   after registerAll(), using clearRegistry() in beforeEach and calling registerAll() inside each
   registration test).

7. Write each molecule's <Name>.stories.tsx (CSF 3) with the stories listed in the Files section. Keep
   stories presentational. Do NOT add Storybook config to this package (the catalog runs in Phase 06).

8. Write each molecule's <Name>.spec.ts exporting the defineComponentSpec({ ... }) exactly as specified
   in the Files section (level 'molecule', the category, props schema, slots, events, defaults, themeKeys,
   version 1). Re-export the spec from the molecule's index.ts.

9. Write each molecule's index.ts (barrel): `export { <Name> } from './<Name>'; export type { <Name>Props }
   from './types'; export { <name>Spec } from './<Name>.spec';`.

10. Update packages/ui-core/src/registry.ts: import both molecule folders' spec + component and call
    `register(<spec>, <Component>)` for each inside `registerAll()` (after the atom registrations from 04.2).

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md — exactly the seven files per molecule, no more, no less.
- CSS consumes `var(--token)` only; each spec's themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (onChange/onFocus/onBlur as z.any().optional() is the
  justified exception — handlers are not Zod-serialisable; document it).
- Import the composed atoms via the internal relative path (e.g. `import { Input } from '../../atoms/Input'`);
  do NOT re-export them from the molecule barrels.
- The story files are authored now but the Storybook catalog runs in Phase 06.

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

- `pnpm --filter @starter/ui-core build` succeeds and each molecule's `.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (`FormField` composes `Input` + `Label`; `MenuItem` composes `Icon` + `Text`; `IconName` import resolves; types align).
- `pnpm --filter @starter/ui-core test` passes:
  - `FormField.test.tsx`: label association (`htmlFor`↔`id`, click focuses input); `error` renders message + `aria-invalid="true"` + `aria-describedby` + `role="alert"`; `required` propagates to label + input; `disabled` disables the input; `hint` wires `aria-describedby`; a11y invariants hold; `formFieldSpec` parses; after `registerAll()`, `lookup('FormField')` resolves.
  - `MenuItem.test.tsx`: renders icon + label + shortcut; `role="menuitem"`; `tabindex` 0 enabled / -1 disabled; Enter + Space fire `onClick`; `disabled` sets `aria-disabled="true"` and blocks activation; `active` class applied; a11y invariants hold; `menuItemSpec` parses; after `registerAll()`, `lookup('MenuItem')` resolves.
  - All prior component tests (the six atoms) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- Both molecule folders exist with the seven files + JSDoc on each component, props, schemas, and specs.
- `FormField` composes `Label` + `Input` (imports the atoms, does not re-implement them); `MenuItem` composes `Icon` + `Text` (imports the atoms, does not re-implement them).
- Each `<name>.css` uses only `var(--token)`; each `<name>Spec.themeKeys` lists every token consumed.
- Each `<name>Spec` is a valid `ComponentSpec` with `level: 'molecule'`, `name: '<Name>'`, `package: '@starter/ui-core'`, and the documented slots/events/defaults.
- `registerAll()` registers both molecules; `lookup('FormField'|'MenuItem')` resolve after `registerAll()`.
- Each `*.stories.tsx` exists with CSF 3 stories.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The Input/Label/Icon/Text atom APIs may have deviated from 04.2 (e.g. `invalid` renamed, or `Label`'s `required` indicator shape differs, or `Text`'s `variant` set differs) — adapt the composition to the actual atom APIs and log.
- `React.useId` may not be available if the React version is pinned below 18 — use a counter-based or `name`-derived id fallback and log.
- `role="alert"` on the error may announce too aggressively on render — if the a11y review prefers `role="status"` or no role with `aria-live="polite"`, switch and log; the contract is that the error text is announced when it appears.
- The theme may not define `--color-danger` — use the closest error token and update `themeKeys`; log.
- The `IconName` union from 04.2 may not include the icon(s) you want for stories/tests — use a name that exists in the starter set and log if you extended the set.
- The react-library ESLint preset may flag `role="menuitem"` on a `<div>` without a parent `role="menu"` — keep the standalone item accessible (acceptable in isolation) and log if the preset needs a contextual override.
- The theme may not define `--color-bg-hover` or `--radius-menu-item` — use the closest tokens and update `themeKeys`; log.
- `<button role="menuitem">` may not accept `tabIndex={-1}` cleanly (buttons are natively focusable) — if you choose button, handle disabled via the native `disabled` attribute and log the choice.
