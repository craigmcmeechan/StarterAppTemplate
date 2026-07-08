# Phase 04 — ui-core · Substep 04.4 — Organisms: `Card`, `Dialog`

**Status:** not started
**Depends on:** 04.2
**Scope package:** `@starter/ui-core`

## Goal

Implement **both `@starter/ui-core` organisms** in one substep, each in its own per-component folder under `src/organisms/<Name>/` following the seven-file pattern (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`) from `docs/ui-library.md`. The two organisms are `Card` and `Dialog`. Each honours the lower-only dependency rule (an organism depends on atoms/molecules only): `Card` is a surface with three named slots (`header`, `body`, `footer`) that uses the `Text` atom for its title; `Dialog` is an accessible modal dialog with `open`/`onClose` control, a focus trap, `role="dialog"` + `aria-modal="true"`, an optional `title` (rendered via `Text`), a content slot, and a close affordance (the `Button` atom). Each consumes `@starter/theme` tokens via `var(--token)` only, ships a Zod-validated `ComponentSpec` (level `organism`) with named slots (the schema-driven renderer fills these), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests plus a Storybook CSF 3 story set (authored now; catalog runs in Phase 06). This substep also wires both organisms into `registerAll()` so importing `@starter/ui-core` registers them (in addition to the atoms from 04.2 and the molecules from 04.3). **The `Dialog` focus trap + focus restore are load-bearing a11y features — implement them, do not skip them.**

## Files

Two component folders, each with the same seven files, plus the shared `registry.ts` update:

- `packages/ui-core/src/organisms/Card/index.ts` — barrel: re-exports `Card`, `CardProps`, `CardWidth`, `cardSpec`.
- `packages/ui-core/src/organisms/Card/Card.tsx` — the React component. Renders a `<section class="card card--<maxWidth>">` with an optional `<header class="card__header">` (render only when `header` or `title` is provided; when `title` is set, render `<Text as="h2" variant="title">{title}</Text>` inside the header — import `Text` from `../../atoms/Text`; render `title` first, then `header` content), a `<div class="card__body">{body ?? children}</div>` (`body` takes precedence over `children` — document this), and an optional `<footer class="card__footer">` (render only when `footer` is provided). JSDoc on the component and props.
- `packages/ui-core/src/organisms/Card/card.css` — surface tokens via `var(--token)` (e.g. `--color-surface`, `--color-border`, `--color-shadow`, `--radius-card`, `--space-4`, `--maxwidth-card-sm|md|lg`; `full` = 100%). `maxWidth` size classes. No hard-coded values.
- `packages/ui-core/src/organisms/Card/types.ts` — `CardWidth = 'sm' | 'md' | 'lg' | 'full'`; `CardProps = { title?: React.ReactNode; header?: React.ReactNode; body?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; maxWidth?: CardWidth; className?: string }`; `cardPropsSchema = z.object({ title: z.any().optional(), header: z.any().optional(), body: z.any().optional(), children: z.any().optional(), footer: z.any().optional(), maxWidth: z.enum(['sm','md','lg','full']).optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/organisms/Card/Card.test.tsx` — Vitest + Testing Library cases: renders `title` as an `<h2>` (via Text); `header`/`body`/`footer` content renders in their regions; `children` renders into the body when `body` is absent (and `body` wins when both are set); `maxWidth` class applied (`card--sm|md|lg|full`); omitted slots render no region (no header region when neither `title` nor `header`; no footer region when `footer` absent); a11y: the `<section>` has an accessible name when `title` is set (assert the heading is present and associated); `cardSpec` parses with `slots: ['header','body','footer']`; after `registerAll()`, `lookup('Card')` resolves (use `clearRegistry()` in `beforeEach`).
- `packages/ui-core/src/organisms/Card/Card.stories.tsx` — CSF 3 stories: Default, WithTitle, WithHeader, WithFooter, Small, Medium, Large, Full, DarkTheme.
- `packages/ui-core/src/organisms/Card/Card.spec.ts` — `cardSpec = defineComponentSpec({ name: 'Card', level: 'organism', package: '@starter/ui-core', category: 'containers', summary: 'A surface with header/body/footer slots.', component: Card, props: cardPropsSchema, slots: ['header', 'body', 'footer'], events: [], defaults: { maxWidth: 'md' }, themeKeys: ['color.surface', 'color.border', 'color.shadow', 'radius.card', 'space.4', 'maxwidth.card.sm', 'maxwidth.card.md', 'maxwidth.card.lg'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/organisms/Dialog/index.ts` — barrel: re-exports `Dialog`, `DialogProps`, `dialogSpec`.
- `packages/ui-core/src/organisms/Dialog/Dialog.tsx` — `export function Dialog(props: DialogProps): JSX.Element | null` returning `null` when `!open`. When open: render a fixed-position overlay (`<div class="dialog__overlay">`) and a panel (`<div role="dialog" aria-modal="true" aria-labelledby={titleId} class="dialog">`). When `title` is set, render `<Text as="h2" variant="title" id={titleId}>{title}</Text>` in the header (import `Text` from `../../atoms/Text`); `aria-labelledby={titleId}` on the panel. Render `content ?? children` in the body region. Render a close `<Button variant="ghost" onClick={onClose} aria-label={closeLabel ?? 'Close'}>` (import `Button` from `../../atoms/Button`); `closeLabel` defaults to `'Close'`. **Focus trap:** on open, focus the panel (or the close button); on Tab, keep focus within the dialog (query focusable elements, wrap around). **Restore focus:** record `document.activeElement` before opening; on close, restore focus to it. On Escape, call `onClose`. JSDoc on the component and props.
- `packages/ui-core/src/organisms/Dialog/dialog.css` — overlay + surface tokens via `var(--token)` (e.g. `--color-overlay`, `--color-surface`, `--color-shadow`, `--radius-dialog`, `--space-4`, `--z-dialog`). Fixed positioning centered. No hard-coded values.
- `packages/ui-core/src/organisms/Dialog/types.ts` — `DialogProps = { open: boolean; onClose: () => void; title?: React.ReactNode; content?: React.ReactNode; children?: React.ReactNode; closeLabel?: string; className?: string }`; `dialogPropsSchema = z.object({ open: z.boolean(), onClose: z.any(), title: z.any().optional(), content: z.any().optional(), children: z.any().optional(), closeLabel: z.string().optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/organisms/Dialog/Dialog.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: `open === false` → dialog content not in the document; `open === true` → panel in the document with `role="dialog"` and `aria-modal="true"`; Escape calls `onClose`; overlay click (on the overlay, not the panel) calls `onClose` (clicking inside the panel does NOT); close `Button` calls `onClose`; focus trap: Tab cycles within the dialog (last focusable wraps to first; Shift+Tab wraps the other way); focus restore: focus a trigger button, open the dialog, close it → focus returns to the trigger; a11y invariants; `dialogSpec` parses with `events: ['onClose']`; after `registerAll()`, `lookup('Dialog')` resolves.
- `packages/ui-core/src/organisms/Dialog/Dialog.stories.tsx` — CSF 3 stories: Closed, Open, WithTitle, WithCloseButton, DarkTheme (use a small wrapper component in the story to toggle `open` so the story is interactive).
- `packages/ui-core/src/organisms/Dialog/Dialog.spec.ts` — `dialogSpec = defineComponentSpec({ name: 'Dialog', level: 'organism', package: '@starter/ui-core', category: 'overlays', summary: 'An accessible modal dialog.', component: Dialog, props: dialogPropsSchema, slots: ['content'], events: ['onClose'], defaults: { open: false }, themeKeys: ['color.overlay', 'color.surface', 'color.shadow', 'radius.dialog', 'space.4', 'z.dialog'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/registry.ts` — updated (after 04.3) to import both organism folders and call `register(<spec>, <Component>)` for each inside `registerAll()` (after the molecule registrations):
  - `{ cardSpec, Card }` from `'./organisms/Card'`
  - `{ dialogSpec, Dialog }` from `'./organisms/Dialog'`

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: BOTH organisms in @starter/ui-core
(Card, Dialog), in one dispatch.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — organisms
  depend on atoms/molecules; named slots; self-registration)
- docs/schema-driven-ui.md  (registry.register; the worked example uses Card with a `body` slot; importing
  the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/organisms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/04-organisms.md  (this substep)
- packages/ui-core/src/atoms/Text/, packages/ui-core/src/atoms/Button/  (atoms these organisms compose —
  import via internal relative paths e.g. '../../atoms/Text'; do NOT re-export them from the organism
  barrels)

Scope (do ONLY this — implement the two organism folders + wire them into registerAll):
1. Create the seven files under each of packages/ui-core/src/organisms/{Card,Dialog}/ exactly as listed in
   this substep's Files section, following the per-component folder pattern from docs/ui-library.md.

2. Card.tsx: `export function Card(props: CardProps): JSX.Element` rendering a
   <section class="card card--<maxWidth>">. Render <header class="card__header"> only when `header` or
   `title` is provided. When `title` is set, render <Text as="h2" variant="title">{title}</Text> inside the
   header (import Text from '../../atoms/Text'); render title first, then header content (document
   precedence in JSDoc). Render <div class="card__body">{body ?? children}</div> (body takes precedence over
   children — document this). Render <footer class="card__footer"> only when `footer` is provided. JSDoc on
   the component and on every prop in CardProps.

3. Dialog.tsx: `export function Dialog(props: DialogProps): JSX.Element | null` returning null when `!open`.
   When open: render a fixed overlay (<div class="dialog__overlay">) and a panel
   (<div role="dialog" aria-modal="true" aria-labelledby={titleId} class="dialog">). When `title` is set,
   render <Text as="h2" variant="title" id={titleId}>{title}</Text> in the header (import Text from
   '../../atoms/Text'); aria-labelledby={titleId} on the panel. Render `content ?? children` in the body
   region. Render a close <Button variant="ghost" onClick={onClose} aria-label={closeLabel ?? 'Close'}>
   (import Button from '../../atoms/Button'); closeLabel defaults to 'Close'. Focus trap: on open, focus
   the panel (or the close button); on Tab, keep focus within the dialog (query focusable elements, wrap
   around). Restore focus: record document.activeElement before opening; on close, restore focus to it. On
   Escape, call onClose. JSDoc on the component and on every prop in DialogProps. THE FOCUS TRAP + FOCUS
   RESTORE ARE LOAD-BEARING A11Y — IMPLEMENT THEM, DO NOT SKIP THEM.

4. Write each organism's <name>.css with the documented token-only rules (surface/overlay/shadow/radius/
   spacing/z-index; maxWidth size classes for Card; orientation/centered overlay for Dialog). No hard-coded
   values.

5. Write each organism's types.ts with the exact TS types and Zod schemas listed in this substep's Files
   section. JSDoc on every exported type and schema. The justified z.any().optional() exceptions for
   onClose/content/children/title/header/body/footer (React nodes/handlers are not Zod-serialisable) are
   documented.

6. Write each organism's <Name>.test.tsx (Vitest + Testing Library + @testing-library/user-event) covering
   the cases listed in the Files section: Card title-><h2>, slots render, body/children precedence, maxWidth
   class, omitted slots render nothing, accessible name when title set; Dialog not-in-document when
   open===false, roles when open, Escape/overlay-click/close-Button->onClose (panel click does not), Tab
   cycles both directions, focus restore; a11y invariants (assert documented invariants directly via
   Testing Library if axe is not importable in this phase); spec validity (componentSpecSchema.parse does
   not throw; spec has the right name/level/slots/events); and registration (lookup('<Name>') resolves
   after registerAll(), using clearRegistry() in beforeEach and calling registerAll() inside each
   registration test).

7. Write each organism's <Name>.stories.tsx (CSF 3) with the stories listed in the Files section. Keep
   stories presentational. Do NOT add Storybook config to this package (the catalog runs in Phase 06).

8. Write each organism's <Name>.spec.ts exporting the defineComponentSpec({ ... }) exactly as specified in
   the Files section (level 'organism', the category, props schema, slots, events, defaults, themeKeys,
   version 1). Re-export the spec from the organism's index.ts.

9. Write each organism's index.ts (barrel): `export { <Name> } from './<Name>'; export type { <Name>Props
   [, <Enum>] } from './types'; export { <name>Spec } from './<Name>.spec';`.

10. Update packages/ui-core/src/registry.ts: import both organism folders' spec + component and call
    `register(<spec>, <Component>)` for each inside `registerAll()` (after the molecule registrations from
    04.3).

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md — exactly the seven files per organism, no more, no less.
- CSS consumes `var(--token)` only; each spec's themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (ReactNode slots/handlers as z.any().optional() is the
  justified exception — React nodes are not Zod-serialisable; document it).
- Import the Text/Button atoms via internal relative paths; do NOT re-export them from the organism barrels.
- The Dialog focus trap + focus restore are the load-bearing a11y feature of this substep — implement them.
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

- `pnpm --filter @starter/ui-core build` succeeds and each organism's `.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (`Card` composes `Text`; `Dialog` composes `Text` + `Button`; types align).
- `pnpm --filter @starter/ui-core test` passes:
  - `Card.test.tsx`: `title` renders as `<h2>`; `header`/`body`/`footer` render their content; `children` falls back to body when `body` absent (and `body` wins when both set); `maxWidth` class applied; omitted slots render no region; a11y: accessible name when `title` set; `cardSpec` parses with `slots: ['header','body','footer']`; after `registerAll()`, `lookup('Card')` resolves.
  - `Dialog.test.tsx`: not in document when `open === false`; `role="dialog"` + `aria-modal="true"` when open; Escape calls `onClose`; overlay click calls `onClose` (panel click does not); close `Button` calls `onClose`; Tab cycles within the dialog (wrap both directions); focus restores to the trigger on close; a11y invariants hold; `dialogSpec` parses with `events: ['onClose']`; after `registerAll()`, `lookup('Dialog')` resolves.
  - All prior component tests (the six atoms + two molecules) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- Both organism folders exist with the seven files + JSDoc on each component, props, schemas, and specs.
- `Card` composes `Text` for its title (imports the atom); `Dialog` composes `Text` (title) and `Button` (close), and implements a working focus trap + focus restore.
- Each `<name>.css` uses only `var(--token)`; each `<name>Spec.themeKeys` lists every token consumed.
- Each `<name>Spec` is a valid `ComponentSpec` with `level: 'organism'`, `name: '<Name>'`, `package: '@starter/ui-core'`, and the documented slots/events/defaults.
- `registerAll()` registers both organisms; `lookup('Card'|'Dialog')` resolve after `registerAll()`.
- Each `*.stories.tsx` exists with CSF 3 stories.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define `--color-surface`/`--color-shadow`/`--maxwidth-card-*` tokens — map to the closest available tokens (e.g. `--color-bg`, `--shadow-sm`, `--max-width-sm`) and update `themeKeys`; log.
- The `Text` atom API from 04.2 may have deviated (e.g. `variant` set differs) — use the actual `Text` variants and log.
- Slot precedence (`body` vs `children`) may need to be reversed for the schema-driven renderer (the renderer populates slots, not `children`) — if the renderer passes `body` via slots and `children` is unused, document that `children` is a TSX convenience alias and log.
- The theme may not define `--color-overlay`/`--z-dialog` — use the closest tokens (e.g. `--color-bg-muted` with opacity, `--z-modal`) and update `themeKeys`; log.
- The `Text`/`Button` atom APIs from 04.2 may have deviated — adapt the composition to the actual atom APIs and log.
- jsdom's focus + Tab simulation may not fully exercise a focus trap (jsdom has limited tabstop resolution) — assert the trap logic via unit tests on the handler plus a best-effort DOM test, and log the jsdom limitation.
- `aria-modal` support in jsdom/axe may warn — keep it (it is correct in real browsers) and log any false-positive axe rule.
- A full focus-trap implementation may warrant a small utility (e.g. `useFocusTrap` hook) — if you extract one, keep it inside the Dialog folder (no cross-component util in this substep) and log.
