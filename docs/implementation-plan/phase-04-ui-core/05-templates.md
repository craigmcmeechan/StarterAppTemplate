# Phase 04 — ui-core · Substep 04.5 — Templates: `PageLayout`, `SplitPane`

**Status:** not started
**Depends on:** 04.4
**Scope package:** `@starter/ui-core`

## Goal

Implement **both `@starter/ui-core` templates** in one substep, each in its own per-component folder under `src/templates/<Name>/` following the seven-file pattern (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`) from `docs/ui-library.md`. The two templates are `PageLayout` and `SplitPane`. Templates place lower-level components into structure (the highest atomic level) and must not depend on a higher-level component. `PageLayout` places its named slots (`header`, `main`, `aside`, `footer`) into page structure (it may render the `Card` organism from 04.4 for content framing, optional); `SplitPane` is a resizable two-pane layout with `start`/`end` named slots separated by a draggable, keyboard-operable splitter (it depends on no other `ui-core` component). Each consumes `@starter/theme` tokens via `var(--token)` only, ships a Zod-validated `ComponentSpec` (level `template`) with named slots (the schema-driven renderer fills these), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests plus a Storybook CSF 3 story set (authored now; catalog runs in Phase 06). This substep also wires both templates into `registerAll()` so importing `@starter/ui-core` registers them (in addition to the atoms from 04.2, molecules from 04.3, and organisms from 04.4). **The `SplitPane` splitter must be keyboard-operable** (`role="separator"` + `aria-valuenow/min/max`).

## Files

Two component folders, each with the same seven files, plus the shared `registry.ts` update:

- `packages/ui-core/src/templates/PageLayout/index.ts` — barrel: re-exports `PageLayout`, `PageLayoutProps`, `pageLayoutSpec`.
- `packages/ui-core/src/templates/PageLayout/PageLayout.tsx` — the React component. Renders a `<div class="page-layout page-layout--<maxWidth>">` with `<header class="page-layout__header">{header}</header>` (render only if `header` provided), `<main class="page-layout__main">{main ?? children}</main>` (`main` takes precedence over `children`), `<aside class="page-layout__aside">{aside}</aside>` (render only if `aside` provided), and `<footer class="page-layout__footer">{footer}</footer>` (render only if `footer` provided). May use `Card` (from `../../organisms/Card`) for content framing (optional — document if so). JSDoc on the component and props.
- `packages/ui-core/src/templates/PageLayout/page-layout.css` — layout tokens via `var(--token)` (e.g. `--space-4`, `--maxwidth-page`, `--color-surface`, `--color-border`). CSS grid or flexbox layout; responsive collapse on narrow viewports (aside drops below main). No hard-coded values.
- `packages/ui-core/src/templates/PageLayout/types.ts` — `PageLayoutProps = { header?: React.ReactNode; main?: React.ReactNode; aside?: React.ReactNode; footer?: React.ReactNode; children?: React.ReactNode; maxWidth?: 'sm' | 'md' | 'lg' | 'full'; className?: string }`; `pageLayoutPropsSchema = z.object({ header: z.any().optional(), main: z.any().optional(), aside: z.any().optional(), footer: z.any().optional(), children: z.any().optional(), maxWidth: z.enum(['sm','md','lg','full']).optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/templates/PageLayout/PageLayout.test.tsx` — Vitest + Testing Library cases: `header`/`main`/`footer` content renders in their respective regions; `aside` renders when provided and is absent when not (no `complementary` region); `children` falls back to `main` when `main` is absent (`main` wins when both set); `maxWidth` class applied; a11y landmarks (`<header>`, `<main>`, `<footer>` have implicit landmark roles; `<aside>` is `complementary`); `pageLayoutSpec` parses with `slots: ['header','main','aside','footer']`; after `registerAll()`, `lookup('PageLayout')` resolves (use `clearRegistry()` in `beforeEach`).
- `packages/ui-core/src/templates/PageLayout/PageLayout.stories.tsx` — CSF 3 stories: Default (all slots filled with placeholder content), WithoutAside, WithoutFooter, NarrowContent (maxWidth sm), DarkTheme.
- `packages/ui-core/src/templates/PageLayout/PageLayout.spec.ts` — `pageLayoutSpec = defineComponentSpec({ name: 'PageLayout', level: 'template', package: '@starter/ui-core', category: 'layout', summary: 'Page shell with header/main/aside/footer slots.', component: PageLayout, props: pageLayoutPropsSchema, slots: ['header', 'main', 'aside', 'footer'], events: [], defaults: { maxWidth: 'lg' }, themeKeys: ['space.4', 'maxwidth.page', 'color.surface', 'color.border'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/templates/SplitPane/index.ts` — barrel: re-exports `SplitPane`, `SplitPaneProps`, `SplitPaneOrientation`, `splitPaneSpec`.
- `packages/ui-core/src/templates/SplitPane/SplitPane.tsx` — the React component. Renders a `<div class="split-pane split-pane--<orientation>">` containing `<div class="split-pane__start">{start}</div>`, a focusable `<div role="separator" aria-orientation={orientation} tabindex={0} aria-valuemin={min} aria-valuemax={max} aria-valuenow={currentSplit} class="split-pane__splitter" />`, and `<div class="split-pane__end">{end}</div>`. State: uncontrolled `currentSplit` via `useState(initialSplit)`; controlled via `split`/`onSplitChange` (mirror the controlled/uncontrolled pattern; document in JSDoc). Pointer drag on the splitter: pointerdown → track pointermove → compute new split from the pointer position relative to the container → clamp to `[min, max]` → set state / call `onSplitChange`. Keyboard: ArrowLeft/Up decreases the split by a step (e.g. 2%); ArrowRight/Down increases it; clamp to `[min, max]`. Home/End set min/max (optional — document if implemented). Depends on no other `ui-core` component. JSDoc on the component and props.
- `packages/ui-core/src/templates/SplitPane/split-pane.css` — layout tokens via `var(--token)` (e.g. `--space-1` for splitter thickness, `--color-splitter`, `--color-splitter-hover`, `--color-border`). Container layout via flexbox/grid; orientation classes drive flex-direction. No hard-coded values.
- `packages/ui-core/src/templates/SplitPane/types.ts` — `SplitPaneOrientation = 'horizontal' | 'vertical'`; `SplitPaneProps = { start?: React.ReactNode; end?: React.ReactNode; orientation?: SplitPaneOrientation; initialSplit?: number; split?: number; onSplitChange?: (split: number) => void; min?: number; max?: number; className?: string }`; `splitPanePropsSchema = z.object({ start: z.any().optional(), end: z.any().optional(), orientation: z.enum(['horizontal','vertical']).optional(), initialSplit: z.number().min(0).max(100).optional(), split: z.number().min(0).max(100).optional(), onSplitChange: z.any().optional(), min: z.number().min(0).max(100).optional(), max: z.number().min(0).max(100).optional(), className: z.string().optional() })`. JSDoc on every exported type and the schema.
- `packages/ui-core/src/templates/SplitPane/SplitPane.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders `start` + `end` content in their pane regions; splitter has `role="separator"`, `aria-orientation` matching `orientation`, `aria-valuemin`/`aria-valuemax`/`aria-valuenow`; keyboard: focus the splitter, press ArrowRight (horizontal) → `aria-valuenow` increases by the step; ArrowLeft → decreases; value clamps at `min`/`max`; controlled `split={30}` + `onSplitChange` → keyboard/drag calls `onSplitChange` with the new value and the rendered `aria-valuenow` reflects `split`; pointer drag: simulate pointerdown/pointermove on the splitter (or unit-test the resize handler) and assert the split changes (jsdom does not lay out real pixels — compute the new split from a mocked bounding rect or test the handler with a synthetic position; document the approach); a11y invariants; `splitPaneSpec` parses with `slots: ['start','end']`, `events: ['onSplitChange']`; after `registerAll()`, `lookup('SplitPane')` resolves.
- `packages/ui-core/src/templates/SplitPane/SplitPane.stories.tsx` — CSF 3 stories: Horizontal, Vertical, Controlled, WithMin, WithMax, DarkTheme.
- `packages/ui-core/src/templates/SplitPane/SplitPane.spec.ts` — `splitPaneSpec = defineComponentSpec({ name: 'SplitPane', level: 'template', package: '@starter/ui-core', category: 'layout', summary: 'A resizable two-pane layout.', component: SplitPane, props: splitPanePropsSchema, slots: ['start', 'end'], events: ['onSplitChange'], defaults: { orientation: 'horizontal', initialSplit: 50, min: 0, max: 100 }, themeKeys: ['space.1', 'color.splitter', 'color.splitter.hover', 'color.border'], version: 1 })`. JSDoc on the export.

- `packages/ui-core/src/registry.ts` — updated (after 04.4) to import both template folders and call `register(<spec>, <Component>)` for each inside `registerAll()` (after the organism registrations):
  - `{ pageLayoutSpec, PageLayout }` from `'./templates/PageLayout'`
  - `{ splitPaneSpec, SplitPane }` from `'./templates/SplitPane'`

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: BOTH templates in @starter/ui-core
(PageLayout, SplitPane), in one dispatch.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; templates place lower-level
  components into structure; named slots; a template must not depend on a higher-level component;
  self-registration)
- docs/schema-driven-ui.md  (registry.register; the worked example uses PageLayout as the root node;
  importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/templates/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/05-templates.md  (this substep)
- packages/ui-core/src/organisms/Card/  (a lower-level component PageLayout may use for content framing,
  optional — import via '../../organisms/Card' if used; do NOT re-export it)

Scope (do ONLY this — implement the two template folders + wire them into registerAll):
1. Create the seven files under each of packages/ui-core/src/templates/{PageLayout,SplitPane}/ exactly as
   listed in this substep's Files section, following the per-component folder pattern from
   docs/ui-library.md.

2. PageLayout.tsx: `export function PageLayout(props: PageLayoutProps): JSX.Element` rendering
   <div class="page-layout page-layout--<maxWidth>"> with:
   - <header class="page-layout__header">{header}</header> (render only if `header` provided)
   - <main class="page-layout__main">{main ?? children}</main> (main takes precedence over children)
   - <aside class="page-layout__aside">{aside}</aside> (render only if `aside` provided)
   - <footer class="page-layout__footer">{footer}</footer> (render only if `footer` provided)
   May use Card (from '../../organisms/Card') for content framing (optional — document if so). JSDoc on the
   component and on every prop in PageLayoutProps.

3. SplitPane.tsx: `export function SplitPane(props: SplitPaneProps): JSX.Element` rendering
   <div class="split-pane split-pane--<orientation>"> containing <div class="split-pane__start">{start}</div>,
   a focusable <div role="separator" aria-orientation={orientation} tabindex={0} aria-valuemin={min}
   aria-valuemax={max} aria-valuenow={currentSplit} class="split-pane__splitter" />, and
   <div class="split-pane__end">{end}</div>. State: uncontrolled currentSplit via useState(initialSplit);
   controlled via split/onSplitChange (mirror the pattern; document in JSDoc). Pointer drag on the
   splitter: pointerdown -> track pointermove -> compute new split from pointer position relative to the
   container -> clamp to [min, max] -> set state / call onSplitChange. Keyboard: ArrowLeft/Up decreases the
   split by a step (e.g. 2%); ArrowRight/Down increases it; clamp to [min, max]. Home/End set min/max
   (optional — document if implemented). THE SPLITTER MUST BE KEYBOARD-OPERABLE (role="separator" +
   aria-valuemin/max/now). SplitPane depends on NO other ui-core component. JSDoc on the component and on
   every prop in SplitPaneProps.

4. Write each template's <name>.css with the documented token-only rules (grid/flex layout, gap, max-width,
   surface/border for PageLayout; splitter thickness/color/hover, orientation flex-direction for SplitPane;
   responsive aside-collapse media query for PageLayout). No hard-coded values.

5. Write each template's types.ts with the exact TS types and Zod schemas listed in this substep's Files
   section. JSDoc on every exported type and schema. The justified z.any().optional() exceptions for
   ReactNode slots/onSplitChange are documented (React nodes/handlers are not Zod-serialisable).

6. Write each template's <Name>.test.tsx (Vitest + Testing Library + @testing-library/user-event) covering
   the cases listed in the Files section: PageLayout slots render in regions, aside optional, children->main
   fallback, maxWidth class, landmark roles; SplitPane renders both panes, splitter role/aria, keyboard
   arrows change split + clamp at min/max, controlled split/onSplitChange fires, pointer-drag (or handler
   unit test with mocked rect) changes split; a11y invariants (assert documented invariants directly via
   Testing Library if axe is not importable in this phase); spec validity (componentSpecSchema.parse does
   not throw; spec has the right name/level/slots/events); and registration (lookup('<Name>') resolves
   after registerAll(), using clearRegistry() in beforeEach and calling registerAll() inside each
   registration test).

7. Write each template's <Name>.stories.tsx (CSF 3) with the stories listed in the Files section. Keep
   stories presentational. Do NOT add Storybook config to this package (the catalog runs in Phase 06).

8. Write each template's <Name>.spec.ts exporting the defineComponentSpec({ ... }) exactly as specified in
   the Files section (level 'template', the category, props schema, slots, events, defaults, themeKeys,
   version 1). Re-export the spec from the template's index.ts.

9. Write each template's index.ts (barrel): `export { <Name> } from './<Name>'; export type { <Name>Props
   [, <Enum>] } from './types'; export { <name>Spec } from './<Name>.spec';`.

10. Update packages/ui-core/src/registry.ts: import both template folders' spec + component and call
    `register(<spec>, <Component>)` for each inside `registerAll()` (after the organism registrations from
    04.4).

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md — exactly the seven files per template, no more, no less.
- CSS consumes `var(--token)` only; each spec's themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (ReactNode slots/onSplitChange as z.any().optional() is
  the justified exception — React nodes/handlers are not Zod-serialisable; document it).
- A template must not depend on a higher-level component; PageLayout may use lower-level components
  (atoms/molecules/organisms) but is primarily structural — do NOT import PageLayout into itself. SplitPane
  is a layout primitive and depends on no other ui-core component.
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

- `pnpm --filter @starter/ui-core build` succeeds and each template's `.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm --filter @starter/ui-core test` passes:
  - `PageLayout.test.tsx`: slots render in their regions; `aside` optional; `children` falls back to `main`; `maxWidth` class applied; landmark roles present (`header`/`main`/`footer`/`complementary`); `pageLayoutSpec` parses with `slots: ['header','main','aside','footer']`; after `registerAll()`, `lookup('PageLayout')` resolves.
  - `SplitPane.test.tsx`: renders `start` + `end`; splitter has `role="separator"` + `aria-orientation` + `aria-valuemin/max/now`; keyboard arrows change the split and clamp at `min`/`max`; controlled `split`/`onSplitChange` fires; pointer drag (or handler unit test) changes the split; a11y invariants hold; `splitPaneSpec` parses with `slots: ['start','end']` and `events: ['onSplitChange']`; after `registerAll()`, `lookup('SplitPane')` resolves.
  - All prior component tests (six atoms + two molecules + two organisms) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- Both template folders exist with the seven files + JSDoc on each component, props, schemas, and specs.
- Each `<name>.css` uses only `var(--token)`; each `<name>Spec.themeKeys` lists every token consumed.
- Each `<name>Spec` is a valid `ComponentSpec` with `level: 'template'`, `name: '<Name>'`, `package: '@starter/ui-core'`, and the documented slots/events/defaults.
- The `SplitPane` splitter is keyboard-operable and exposes `role="separator"` + `aria-valuemin/max/now`.
- `registerAll()` registers both templates; `lookup('PageLayout'|'SplitPane')` resolve after `registerAll()`.
- Each `*.stories.tsx` exists with CSF 3 stories.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define `--maxwidth-page` — use `--max-width-*` tokens or inline `max-width: 100%` with size classes mapped to existing tokens and update `themeKeys`; log.
- Responsive collapse of `aside` below `main` may require a media query that jsdom does not evaluate — assert the DOM structure (the `<aside>` element exists) rather than the computed layout and log.
- The `<aside>` implicit `complementary` role may be flagged by axe when it has no accessible name — provide an `aria-label` (e.g. "Sidebar") when `aside` is set, or accept the axe warning as a story-level concern and log.
- A template using `<main>` plus a `<header>` may collide with the app's own landmark elements — document that PageLayout renders its own landmarks and apps should not nest another `<main>` inside; log.
- jsdom does not lay out real pixels, so pointer-drag testing requires a synthetic/mocked bounding rect — implement the drag handler as a pure function of `(containerRect, pointerPos, orientation)` and unit-test it, plus a DOM test that calls the handler; log the approach.
- The theme may not define `--color-splitter`/`--color-splitter-hover` — use `--color-border`/`--color-primary` (hover) and update `themeKeys`; log.
- `role="separator"` with `aria-valuenow` is correct for resizable separators; if the react-library ESLint preset or axe expects `aria-valuetext`, add it (e.g. `${Math.round(split)}%`) and log.
- Pointer Events API (`onPointerDown` etc.) may not be fully simulated by `user-event` — use `fireEvent.pointerDown/Move/Up` for the drag and log.
- Controlled/uncontrolled mirroring can be fiddly — if the controlled path is hard to wire in the test, assert the uncontrolled path + that `onSplitChange` fires with the right value, and log.
