# Phase 04 — ui-core · Substep 04.11 — Organism: `Dialog`

**Status:** not started
**Depends on:** 04.7, 04.2
**Scope package:** `@starter/ui-core`

## Goal

Create the `Dialog` organism — an accessible modal dialog with `open`/`onClose` control, a focus trap (focus stays within the dialog while open, restores to the previously-focused element on close), `role="dialog"` + `aria-modal="true"`, an optional `title` (rendered via `Text`), a content slot, and an optional close affordance (a `Button` atom). It honours the lower-only dependency rule (organism depends on atoms). It consumes `@starter/theme` tokens via `var(--token)` (overlay, surface, shadow, radius, spacing), ships a Zod-validated `ComponentSpec` (level `organism`) with named slots `['content']` (and `['header']`/`['footer']` if you expose them), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (opens on `open`, `onClose` fires on overlay click + Escape + close button, focus trap, restore focus, a11y roles) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/organisms/Dialog/index.ts` — barrel: re-exports `Dialog`, `DialogProps`, `dialogSpec`.
- `packages/ui-core/src/organisms/Dialog/Dialog.tsx` — the React component. Renders nothing when `!open`; when open, renders a fixed overlay + a `role="dialog"` `aria-modal="true"` panel with an optional `title` (`Text as="h2"`) and a `content` slot; implements a focus trap (keydown Tab cycling within the panel) and Escape to call `onClose`; restores focus on unmount/close. JSDoc on the component and props.
- `packages/ui-core/src/organisms/Dialog/dialog.css` — overlay + surface tokens via `var(--token)` (e.g. `--color-overlay`, `--color-surface`, `--color-shadow`, `--radius-dialog`, `--space-4`, `--z-dialog`). No hard-coded values.
- `packages/ui-core/src/organisms/Dialog/types.ts` — `DialogProps` interface (`open: boolean`, `onClose: () => void`, `title?: React.ReactNode`, `content?: React.ReactNode`, `children?: React.ReactNode`, `closeLabel?: string`, `className?: string`), `dialogPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/organisms/Dialog/Dialog.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders nothing when `open === false`; renders the dialog when `open === true`; `role="dialog"` + `aria-modal="true"` set; Escape calls `onClose`; overlay click calls `onClose`; close `Button` calls `onClose`; focus trap: Tab cycles within the dialog; focus restores to the trigger on close; a11y invariants; spec valid; registration resolves `Dialog` after `registerAll()`.
- `packages/ui-core/src/organisms/Dialog/Dialog.stories.tsx` — CSF 3 stories: Closed (open=false), Open, WithTitle, WithCloseButton, DarkTheme (use a story-level wrapper to show `open`).
- `packages/ui-core/src/organisms/Dialog/Dialog.spec.ts` — `dialogSpec = defineComponentSpec({ name: 'Dialog', level: 'organism', package: '@starter/ui-core', category: 'overlays', summary: 'An accessible modal dialog.', component: Dialog, props: dialogPropsSchema, slots: ['content'], events: ['onClose'], defaults: { open: false }, themeKeys: ['color.overlay', 'color.surface', 'color.shadow', 'radius.dialog', 'space.4', 'z.dialog'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./organisms/Dialog` and call `register(dialogSpec, Dialog)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Dialog organism in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — organisms depend on atoms/molecules)
- docs/schema-driven-ui.md  (registry.register)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/organisms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/11-organism-dialog.md  (this substep)
- packages/ui-core/src/atoms/Text/ and packages/ui-core/src/atoms/Button/  (atoms this organism composes)

Scope (do ONLY this — implement only the Dialog organism folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/organisms/Dialog/ exactly as listed in this
   substep's Files section, following the per-component folder pattern from docs/ui-library.md.
2. Dialog.tsx:
   - `export function Dialog(props: DialogProps): JSX.Element | null` returning null when `!open`.
   - When open: render a fixed-position overlay (`<div class="dialog__overlay">`) and a panel
     (`<div role="dialog" aria-modal="true" aria-labelledby={titleId} class="dialog">`).
   - When `title` is set, render `<Text as="h2" variant="title" id={titleId}>{title}</Text>` in the header
     (import Text from '../../atoms/Text'); `aria-labelledby={titleId}` on the panel.
   - Render `content ?? children` in the body region.
   - Render a close <Button variant="ghost" onClick={onClose} aria-label={closeLabel ?? 'Close'}> (import
     Button from '../../atoms/Button'); closeLabel defaults to 'Close'.
   - Focus trap: on open, focus the panel (or the close button); on Tab, keep focus within the dialog
     (query focusable elements, wrap around). On Escape, call onClose.
   - Restore focus: record document.activeElement before opening; onClose, restore focus to it.
   - JSDoc on the component and on every prop in DialogProps.
3. dialog.css: overlay via `var(--color-overlay)`; surface via `var(--color-surface)`; shadow via
   `var(--color-shadow)`; radius via `var(--radius-dialog)`; padding via `var(--space-4)`; z-index via
   `var(--z-dialog)`. Fixed positioning centered. No hard-coded values.
4. types.ts:
   - `DialogProps = { open: boolean; onClose: () => void; title?: React.ReactNode; content?: React.ReactNode;
     children?: React.ReactNode; closeLabel?: string; className?: string }`.
   - `dialogPropsSchema = z.object({ open: z.boolean(), onClose: z.any(), title: z.any().optional(),
     content: z.any().optional(), children: z.any().optional(), closeLabel: z.string().optional(),
     className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Dialog.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - `open === false`: the dialog content is not in the document.
   - `open === true`: the panel is in the document with `role="dialog"` and `aria-modal="true"`.
   - Escape calls `onClose`.
   - Overlay click (click on the overlay, not the panel) calls `onClose`; clicking inside the panel does NOT.
   - Close Button calls `onClose`.
   - Focus trap: Tab cycles within the dialog (the last focusable wraps to the first); Shift+Tab wraps the other way.
   - Focus restore: focus a trigger button, open the dialog, close it -> focus returns to the trigger.
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `dialogSpec` has `name === 'Dialog'`, `level === 'organism'`, `events` includes 'onClose';
     `componentSpecSchema.parse(dialogSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Dialog')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Dialog.stories.tsx (CSF 3): Closed, Open, WithTitle, WithCloseButton, DarkTheme (use a small wrapper
   component in the story to toggle `open` so the story is interactive).
7. Dialog.spec.ts: `export const dialogSpec = defineComponentSpec({ ... })` exactly as specified in the
   Files section above (level 'organism', category 'overlays', slots ['content'], events ['onClose']).
   Re-export from index.ts.
8. index.ts (barrel): `export { Dialog } from './Dialog'; export type { DialogProps } from './types';
   export { dialogSpec } from './Dialog.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ dialogSpec }` and `{ Dialog }` from './organisms/Dialog'
   and call `register(dialogSpec, Dialog)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Dialog, DialogProps, dialogPropsSchema, dialogSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (onClose/content/children/title as `z.any()` is the justified exception).
- Import the Text and Button atoms via internal relative paths; do NOT re-export them from this barrel.
- The focus trap is the load-bearing a11y feature of this substep — implement it, do not skip it.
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

- `pnpm --filter @starter/ui-core build` succeeds and `dialog.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (Dialog composes Text + Button; types align).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Dialog.test.tsx`: not in document when `open === false`; `role="dialog"` + `aria-modal="true"` when open; Escape calls `onClose`; overlay click calls `onClose` (panel click does not); close Button calls `onClose`; Tab cycles within the dialog (wrap both directions); focus restores to the trigger on close; a11y invariants hold; `dialogSpec` parses with `events: ['onClose']`; after `registerAll()`, `lookup('Dialog')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Dialog folder files exist with JSDoc on `Dialog`, `DialogProps`, `dialogPropsSchema`, and `dialogSpec`.
- `Dialog` composes `Text` (title) and `Button` (close); implements a working focus trap + focus restore.
- `dialog.css` uses only `var(--token)`; `dialogSpec.themeKeys` lists every token consumed.
- `dialogSpec` is a valid `ComponentSpec` with `level: 'organism'`, `name: 'Dialog'`, `slots: ['content']`, `events: ['onClose']`.
- `registerAll()` registers `Dialog`; `lookup('Dialog')` resolves after `registerAll()`.
- `Dialog.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- jsdom's focus + Tab simulation may not fully exercise a focus trap (jsdom has limited tabstop resolution) — assert the trap logic via unit tests on the handler plus a best-effort DOM test, and log the jsdom limitation.
- The Text/Button atom APIs from 04.7/04.2 may have deviated — adapt the composition to the actual atom APIs and log.
- The theme may not define `--color-overlay`/`--z-dialog` — use the closest tokens (e.g. `--color-bg-muted` with opacity, `--z-modal`) and update `themeKeys`; log.
- A full focus-trap implementation may warrant a small utility (e.g. `useFocusTrap` hook) — if you extract one, keep it inside the Dialog folder (no cross-component util in this substep) and log.
- `aria-modal` support in jsdom/axe may warn — keep it (it is correct in real browsers) and log any false-positive axe rule.
