# Phase 04 — ui-core · Substep 04.9 — Molecule: `MenuItem`

**Status:** not started
**Depends on:** 04.3, 04.7
**Scope package:** `@starter/ui-core`

## Goal

Create the `MenuItem` molecule — a composition of the `Icon` and `Text` atoms (from 04.3 and 04.7) forming a single menu entry: an icon on the leading edge, a text label, and an optional trailing shortcut/hint. It honours the lower-only dependency rule (molecule depends on atoms). It is keyboard-operable (`role="menuitem"`, focusable, `Enter`/`Space` activates, `disabled` removes it from the tab order and sets `aria-disabled`). It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `molecule`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders icon + label + shortcut, role, keyboard activation, disabled, a11y) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/molecules/MenuItem/index.ts` — barrel: re-exports `MenuItem`, `MenuItemProps`, `menuItemSpec`.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.tsx` — the React component. Renders a `<div role="menuitem" tabindex={...}>` (or a `<button role="menuitem">`) composing `Icon` + `Text` + an optional shortcut `<Text>`. JSDoc on the component and props.
- `packages/ui-core/src/molecules/MenuItem/menu-item.css` — layout tokens via `var(--token)` (e.g. `--space-2`/`--space-3`, `--color-bg-hover`, `--color-fg`, `--color-fg-muted`, `--radius-menu-item`). States: default, hover, focus, disabled, active. No hard-coded values.
- `packages/ui-core/src/molecules/MenuItem/types.ts` — `MenuItemProps` interface (`icon?: IconName`, `label: string`, `shortcut?: string`, `disabled?: boolean`, `active?: boolean`, `onClick?`, `onFocus?`, `onBlur?`), `menuItemPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders icon + label + shortcut; `role="menuitem"` set; `tabindex` is 0 when enabled, -1 when disabled; keyboard `Enter`/`Space` fires `onClick`; `disabled` sets `aria-disabled="true"` and prevents activation; `active` applies the active class; a11y invariants; spec valid; registration resolves `MenuItem` after `registerAll()`.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.stories.tsx` — CSF 3 stories: Default, WithIcon, WithShortcut, Active, Disabled, DarkTheme.
- `packages/ui-core/src/molecules/MenuItem/MenuItem.spec.ts` — `menuItemSpec = defineComponentSpec({ name: 'MenuItem', level: 'molecule', package: '@starter/ui-core', category: 'navigation', summary: 'A single menu entry with icon, label, and optional shortcut.', component: MenuItem, props: menuItemPropsSchema, slots: [], events: ['onClick', 'onFocus', 'onBlur'], defaults: { disabled: false, active: false }, themeKeys: ['space.2', 'space.3', 'color.bg.hover', 'color.fg', 'color.fg.muted', 'radius.menu.item'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./molecules/MenuItem` and call `register(menuItemSpec, MenuItem)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the MenuItem molecule in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — molecules depend on atoms)
- docs/schema-driven-ui.md  (registry.register)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/molecules/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/09-molecule-menu-item.md  (this substep)
- packages/ui-core/src/atoms/Icon/ and packages/ui-core/src/atoms/Text/  (the atoms this molecule composes)

Scope (do ONLY this — implement only the MenuItem molecule folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/molecules/MenuItem/ exactly as listed in this
   substep's Files section, following the per-component folder pattern from docs/ui-library.md.
2. MenuItem.tsx:
   - `export function MenuItem(props: MenuItemProps): JSX.Element` rendering a focusable element with
     `role="menuitem"`. Use a <div role="menuitem" tabIndex={disabled ? -1 : 0}> OR a <button
     role="menuitem"> — document the choice in JSDoc (button is preferred for native activation; div is
     acceptable if you handle keyboard manually). Apply `menu-item menu-item--<state>` classes.
   - Compose: a leading <Icon name={icon} /> (when `icon` is set), a <Text variant="body">{label}</Text>,
     and a trailing <Text variant="caption" className="menu-item__shortcut">{shortcut}</Text> (when
     `shortcut` is set).
   - Keyboard: `Enter` and `Space` fire `onClick` (if using a div); for a button this is native.
   - `disabled` sets `aria-disabled="true"`, `tabIndex={-1}`, and prevents `onClick`.
   - `active` applies the `menu-item--active` class (visual indicator, not aria-current by default —
     document if you add `aria-current`).
   - JSDoc on the component and on every prop in MenuItemProps.
3. menu-item.css: layout via `var(--space-2|3)`; hover/focus background via `var(--color-bg-hover)`;
   foreground via `var(--color-fg)`; muted shortcut via `var(--color-fg-muted)`. States: default, hover,
   focus, disabled, active. No hard-coded values.
4. types.ts:
   - `MenuItemProps = { icon?: IconName; label: string; shortcut?: string; disabled?: boolean;
     active?: boolean; onClick?: (e: React.MouseEvent|KeyboardEvent) => void; onFocus?: ...; onBlur?: ...;
     className?: string }` (import `IconName` from '../../atoms/Icon').
   - `menuItemPropsSchema = z.object({ icon: z.string().optional(), label: z.string(), shortcut: z.string().optional(),
     disabled: z.boolean().optional(), active: z.boolean().optional(), onClick: z.any().optional(),
     onFocus: z.any().optional(), onBlur: z.any().optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. MenuItem.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - Renders icon + label + shortcut text.
   - `role="menuitem"` is set.
   - `tabindex`: 0 when enabled, -1 when disabled.
   - Keyboard: focus the item, press Enter and Space -> onClick fires (when enabled).
   - `disabled` sets `aria-disabled="true"` and prevents onClick (Enter/Space/click).
   - `active` applies the `menu-item--active` class.
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `menuItemSpec` has `name === 'MenuItem'`, `level === 'molecule'`; `componentSpecSchema.parse(menuItemSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('MenuItem')` resolves. Use `clearRegistry()` in `beforeEach`.
6. MenuItem.stories.tsx (CSF 3): Default, WithIcon, WithShortcut, Active, Disabled, DarkTheme.
7. MenuItem.spec.ts: `export const menuItemSpec = defineComponentSpec({ ... })` exactly as specified in the
   Files section above (level 'molecule', category 'navigation'). Re-export from index.ts.
8. index.ts (barrel): `export { MenuItem } from './MenuItem'; export type { MenuItemProps } from
   './types'; export { menuItemSpec } from './MenuItem.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ menuItemSpec }` and `{ MenuItem }` from
   './molecules/MenuItem' and call `register(menuItemSpec, MenuItem)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (MenuItem, MenuItemProps, menuItemPropsSchema, menuItemSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (onClick/onFocus/onBlur as `z.any().optional()` is the justified exception).
- Import the Icon and Text atoms via the internal relative path (e.g. `import { Icon } from '../../atoms/Icon'`); do NOT re-export them from this barrel.
- The story file is authored now but the Storybook catalog runs in Phase 06.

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

- `pnpm --filter @starter/ui-core build` succeeds and `menu-item.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (MenuItem composes Icon + Text; `IconName` import resolves).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `MenuItem.test.tsx`: renders icon + label + shortcut; `role="menuitem"`; `tabindex` 0 enabled / -1 disabled; Enter + Space fire `onClick`; `disabled` sets `aria-disabled="true"` and blocks activation; `active` class applied; a11y invariants hold; `menuItemSpec` parses; after `registerAll()`, `lookup('MenuItem')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven MenuItem folder files exist with JSDoc on `MenuItem`, `MenuItemProps`, `menuItemPropsSchema`, and `menuItemSpec`.
- `MenuItem` composes `Icon` + `Text` (imports the atoms, does not re-implement them).
- `menu-item.css` uses only `var(--token)`; `menuItemSpec.themeKeys` lists every token consumed.
- `menuItemSpec` is a valid `ComponentSpec` with `level: 'molecule'`, `name: 'MenuItem'`.
- `registerAll()` registers `MenuItem`; `lookup('MenuItem')` resolves after `registerAll()`.
- `MenuItem.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `IconName` union from 04.3 may not include the icon(s) you want for stories/tests — use a name that exists in the starter set and log if you extended the set.
- The react-library ESLint preset may flag `role="menuitem"` on a `<div>` without a parent `role="menu"` — keep the standalone item accessible (it is acceptable in isolation) and log if the preset needs a contextual override.
- The theme may not define `--color-bg-hover` or `--radius-menu-item` — use the closest tokens and update `themeKeys`; log.
- `<button role="menuitem">` may not accept `tabIndex={-1}` cleanly (buttons are natively focusable) — if you choose button, handle disabled via the native `disabled` attribute and log the choice.
