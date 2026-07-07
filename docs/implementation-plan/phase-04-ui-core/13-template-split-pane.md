# Phase 04 — ui-core · Substep 04.13 — Template: `SplitPane`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `SplitPane` template — a resizable two-pane layout with `start` and `end` named slots separated by a draggable splitter. It is a layout primitive (template level) with no strict component dependency (it does not need to compose an organism; it depends only on the package scaffold from 04.1). It supports `orientation` (`'horizontal' | 'vertical'`), an initial `split` ratio/size, a `min`/`max` size for the start pane, and persists nothing by default (controlled or uncontrolled size). It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `template`) with named slots `['start', 'end']`, self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders both panes, splitter drag changes sizes, keyboard resize via arrow keys, min/max enforced, a11y: splitter is a focusable `separator` with `aria-valuenow/min/max`) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/templates/SplitPane/index.ts` — barrel: re-exports `SplitPane`, `SplitPaneProps`, `splitPaneSpec`.
- `packages/ui-core/src/templates/SplitPane/SplitPane.tsx` — the React component. Renders a container with two pane regions (`start`/`end`) and a focusable splitter element (`role="separator"`) that supports pointer drag + keyboard arrow resize. JSDoc on the component and props.
- `packages/ui-core/src/templates/SplitPane/split-pane.css` — layout tokens via `var(--token)` (e.g. `--space-1` for splitter thickness, `--color-splitter`, `--color-splitter-hover`, `--color-border`). Orientation classes. No hard-coded values.
- `packages/ui-core/src/templates/SplitPane/types.ts` — `SplitPaneProps` interface (`start?: React.ReactNode`, `end?: React.ReactNode`, `children?` not used, `orientation?: 'horizontal' | 'vertical'`, `initialSplit?: number` (0–100, the start pane's %), `split?: number` (controlled), `onSplitChange?: (split: number) => void`, `min?: number`, `max?: number`, `className?: string`), `splitPanePropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/templates/SplitPane/SplitPane.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders `start` + `end` content; splitter has `role="separator"`, `aria-orientation`, `aria-valuemin/max/now`; keyboard ArrowLeft/Right (horizontal) or ArrowUp/Down (vertical) changes the split; `min`/`max` clamp the value; pointer drag changes the split (simulate via a pointer-event helper or a unit test on the resize handler); controlled `split` + `onSplitChange` fires; a11y invariants; spec valid; registration resolves `SplitPane` after `registerAll()`.
- `packages/ui-core/src/templates/SplitPane/SplitPane.stories.tsx` — CSF 3 stories: Horizontal, Vertical, Controlled, WithMin, WithMax, DarkTheme.
- `packages/ui-core/src/templates/SplitPane/SplitPane.spec.ts` — `splitPaneSpec = defineComponentSpec({ name: 'SplitPane', level: 'template', package: '@starter/ui-core', category: 'layout', summary: 'A resizable two-pane layout.', component: SplitPane, props: splitPanePropsSchema, slots: ['start', 'end'], events: ['onSplitChange'], defaults: { orientation: 'horizontal', initialSplit: 50, min: 0, max: 100 }, themeKeys: ['space.1', 'color.splitter', 'color.splitter.hover', 'color.border'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./templates/SplitPane` and call `register(splitPaneSpec, SplitPane)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the SplitPane template in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; templates place lower-level components into structure; named slots)
- docs/schema-driven-ui.md  (registry.register)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/templates/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/13-template-split-pane.md  (this substep)

Scope (do ONLY this — implement only the SplitPane template folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/templates/SplitPane/ exactly as listed in this
   substep's Files section, following the per-component folder pattern from docs/ui-library.md.
2. SplitPane.tsx:
   - `export function SplitPane(props: SplitPaneProps): JSX.Element` rendering a
     `<div class="split-pane split-pane--<orientation>">` containing:
     - `<div class="split-pane__start">{start}</div>`
     - `<div role="separator" aria-orientation={orientation} tabindex={0}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={currentSplit}
        class="split-pane__splitter" />`
     - `<div class="split-pane__end">{end}</div>`
   - State: uncontrolled `currentSplit` via `useState(initialSplit)`; controlled via `split`/`onSplitChange`
     (mirror the controlled/uncontrolled pattern; document in JSDoc).
   - Pointer drag on the splitter: pointerdown -> track pointermove -> compute new split from the pointer
     position relative to the container -> clamp to [min, max] -> set state / call onSplitChange.
   - Keyboard: ArrowLeft/Up decreases the split by a step (e.g. 2%); ArrowRight/Down increases it; clamp to
     [min, max]. Home/End set min/max (optional — document if you implement).
   - JSDoc on the component and on every prop in SplitPaneProps.
3. split-pane.css: container layout via flexbox/grid; splitter thickness via `var(--space-1)`; splitter
   color via `var(--color-splitter)`, hover via `var(--color-splitter-hover)`; border via `var(--color-border)`.
   Orientation classes drive flex-direction. No hard-coded values.
4. types.ts:
   - `SplitPaneOrientation = 'horizontal' | 'vertical'`.
   - `SplitPaneProps = { start?: React.ReactNode; end?: React.ReactNode; orientation?: SplitPaneOrientation;
     initialSplit?: number; split?: number; onSplitChange?: (split: number) => void; min?: number; max?: number;
     className?: string }`.
   - `splitPanePropsSchema = z.object({ start: z.any().optional(), end: z.any().optional(),
     orientation: z.enum(['horizontal','vertical']).optional(), initialSplit: z.number().min(0).max(100).optional(),
     split: z.number().min(0).max(100).optional(), onSplitChange: z.any().optional(),
     min: z.number().min(0).max(100).optional(), max: z.number().min(0).max(100).optional(),
     className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. SplitPane.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - Renders `start` and `end` content in their pane regions.
   - Splitter has `role="separator"`, `aria-orientation` matching `orientation`, `aria-valuemin`/`aria-valuemax`/`aria-valuenow`.
   - Keyboard: focus the splitter, press ArrowRight (horizontal) -> `aria-valuenow` increases by the step;
     ArrowLeft -> decreases; value clamps at `min`/`max`.
   - Controlled: `split={30}` + `onSplitChange` -> keyboard/drag calls `onSplitChange` with the new value;
     the rendered `aria-valuenow` reflects `split`.
   - Pointer drag: simulate pointerdown/pointermove on the splitter (or unit-test the resize handler) and
     assert the split changes (jsdom does not lay out real pixels — compute the new split from a mocked
     bounding rect or test the handler with a synthetic position; document the approach).
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `splitPaneSpec` has `name === 'SplitPane'`, `level === 'template'`, `slots` ['start','end'],
     `events` ['onSplitChange']; `componentSpecSchema.parse(splitPaneSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('SplitPane')` resolves. Use `clearRegistry()` in `beforeEach`.
6. SplitPane.stories.tsx (CSF 3): Horizontal, Vertical, Controlled, WithMin, WithMax, DarkTheme.
7. SplitPane.spec.ts: `export const splitPaneSpec = defineComponentSpec({ ... })` exactly as specified in the
   Files section above (level 'template', category 'layout', slots ['start','end'], events ['onSplitChange']).
   Re-export from index.ts.
8. index.ts (barrel): `export { SplitPane } from './SplitPane'; export type { SplitPaneProps,
   SplitPaneOrientation } from './types'; export { splitPaneSpec } from './SplitPane.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ splitPaneSpec }` and `{ SplitPane }` from
   './templates/SplitPane' and call `register(splitPaneSpec, SplitPane)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (SplitPane, SplitPaneProps, SplitPaneOrientation, splitPanePropsSchema, splitPaneSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (start/end/onSplitChange as `z.any().optional()` is the justified exception).
- A template must not depend on a higher-level component; SplitPane is a layout primitive and depends on no other ui-core component.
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

- `pnpm --filter @starter/ui-core build` succeeds and `split-pane.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `SplitPane.test.tsx`: renders `start` + `end`; splitter has `role="separator"` + `aria-orientation` + `aria-valuemin/max/now`; keyboard arrows change the split and clamp at `min`/`max`; controlled `split`/`onSplitChange` fires; pointer drag (or handler unit test) changes the split; a11y invariants hold; `splitPaneSpec` parses with slots `['start','end']` and events `['onSplitChange']`; after `registerAll()`, `lookup('SplitPane')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven SplitPane folder files exist with JSDoc on `SplitPane`, `SplitPaneProps`, `SplitPaneOrientation`, `splitPanePropsSchema`, and `splitPaneSpec`.
- `split-pane.css` uses only `var(--token)`; `splitPaneSpec.themeKeys` lists every token consumed.
- `splitPaneSpec` is a valid `ComponentSpec` with `level: 'template'`, `name: 'SplitPane'`, `slots: ['start','end']`, `events: ['onSplitChange']`.
- The splitter is keyboard-operable and exposes `role="separator"` + `aria-valuemin/max/now`.
- `registerAll()` registers `SplitPane`; `lookup('SplitPane')` resolves after `registerAll()`.
- `SplitPane.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- jsdom does not lay out real pixels, so pointer-drag testing requires a synthetic/mocked bounding rect — implement the drag handler as a pure function of (containerRect, pointerPos, orientation) and unit-test it, plus a DOM test that calls the handler; log the approach.
- The theme may not define `--color-splitter`/`--color-splitter-hover` — use `--color-border`/`--color-primary` (hover) and update `themeKeys`; log.
- `role="separator"` with `aria-valuenow` is correct for resizable separators; if the react-library ESLint preset or axe expects `aria-valuetext`, add it (e.g. `${Math.round(split)}%`) and log.
- Pointer Events API (`onPointerDown` etc.) may not be fully simulated by `user-event` — use `fireEvent.pointerDown/Move/Up` for the drag and log.
- Controlled/uncontrolled mirroring can be fiddly — if the controlled path is hard to wire in the test, assert the uncontrolled path + that `onSplitChange` fires with the right value, and log.
