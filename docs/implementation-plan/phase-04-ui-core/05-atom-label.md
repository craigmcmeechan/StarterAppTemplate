# Phase 04 — ui-core · Substep 04.5 — Atom: `Label`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Label` atom — a presentational `<label>` associated to a form control via `htmlFor`, with `required` indicator support (renders a `*` and sets `aria-required`) and token-driven typography. It depends on no other `ui-core` component. It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `atom`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders text, `htmlFor` association, `required` indicator, a11y) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/atoms/Label/index.ts` — barrel: re-exports `Label`, `LabelProps`, `labelSpec`.
- `packages/ui-core/src/atoms/Label/Label.tsx` — the React component. Renders a `<label>` with `htmlFor`, optional `required` indicator, and token-driven font. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Label/label.css` — styles consuming tokens via `var(--token)` (e.g. `var(--color-fg)`, `var(--font-size-sm)`, `var(--font-weight-medium)`, `var(--color-required)` for the `*`). No hard-coded values.
- `packages/ui-core/src/atoms/Label/types.ts` — `LabelProps` interface (extends `React.LabelHTMLAttributes<HTMLLabelElement>` with `required?: boolean`), `labelPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Label/Label.test.tsx` — Vitest + Testing Library cases: renders the label text; `htmlFor` is set on the element; `required` renders the `*` indicator and sets `aria-required`; clicking the label focuses the associated control (via `htmlFor` + a paired input in the test); a11y invariants; spec valid; registration resolves `Label` after `registerAll()`.
- `packages/ui-core/src/atoms/Label/Label.stories.tsx` — CSF 3 stories: Default, Required, WithHint, DarkTheme.
- `packages/ui-core/src/atoms/Label/Label.spec.ts` — `labelSpec = defineComponentSpec({ name: 'Label', level: 'atom', package: '@starter/ui-core', category: 'forms', summary: 'A label associated to a form control.', component: Label, props: labelPropsSchema, slots: ['children'], events: [], defaults: { required: false }, themeKeys: ['color.fg', 'font.size.sm', 'font.weight.medium', 'color.required'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./atoms/Label` and call `register(labelSpec, Label)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Label atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (registry.register; importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/05-atom-label.md  (this substep)

Scope (do ONLY this — implement only the Label atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Label/ exactly as listed in this substep's
   Files section, following the per-component folder pattern from docs/ui-library.md.
2. Label.tsx:
   - `export function Label(props: LabelProps): JSX.Element` rendering a <label> with `htmlFor`.
   - When `required` is true, render a `<span class="label__required" aria-hidden="true">*</span>` after the
     text and set `aria-required="true"` on the label (or, more correctly, signal requiredness for the
     associated control — document the chosen approach in JSDoc).
   - JSDoc on the component and on every prop in LabelProps.
3. label.css: typography via `var(--token)` — font size, weight, color; the required `*` uses
   `var(--color-required)` (or the closest theme token). No hard-coded values.
4. types.ts:
   - `LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement>` with `required?: boolean` added.
   - `labelPropsSchema = z.object({ htmlFor: z.string().optional(), required: z.boolean().optional(),
     children: z.any().optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Label.test.tsx (Vitest + Testing Library):
   - Renders the label text content.
   - `htmlFor` is set on the <label> element.
   - `required` renders the `*` indicator and sets `aria-required="true"`.
   - Association: render a <Label htmlFor="x"> plus an <input id="x">; clicking the label focuses the input
     (assert document.activeElement === input after click).
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `labelSpec` has `name === 'Label'`, `level === 'atom'`; `componentSpecSchema.parse(labelSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Label')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Label.stories.tsx (CSF 3): Default, Required, WithHint, DarkTheme.
7. Label.spec.ts: `export const labelSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above. Re-export from index.ts.
8. index.ts (barrel): `export { Label } from './Label'; export type { LabelProps } from './types';
   export { labelSpec } from './Label.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ labelSpec }` and `{ Label }` from './atoms/Label' and
   call `register(labelSpec, Label)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Label, LabelProps, labelPropsSchema, labelSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (children as `z.any().optional()` is the justified exception).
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

- `pnpm --filter @starter/ui-core build` succeeds and `label.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Label.test.tsx`: renders text; `htmlFor` set; `required` renders `*` + `aria-required="true"`; clicking the label focuses the associated input; a11y invariants hold; `labelSpec` parses; after `registerAll()`, `lookup('Label')` resolves.
  - All prior component tests (Button, Icon, Input) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Label folder files exist with JSDoc on `Label`, `LabelProps`, `labelPropsSchema`, and `labelSpec`.
- `label.css` uses only `var(--token)`; `labelSpec.themeKeys` lists every token consumed.
- `labelSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Label'`, `slots: ['children']`.
- `registerAll()` registers `Label`; `lookup('Label')` resolves after `registerAll()`.
- `Label.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define `--color-required` — use `var(--color-danger)` or `var(--color-error)` (the closest semantic token) and update `themeKeys`; log.
- `aria-required` on a `<label>` is technically valid but `aria-required` is more commonly set on the control — if the react-library ESLint preset flags it, set it on the label only and document the choice, or omit it and rely on the `*` indicator; log.
- jsdom's focus behaviour for `htmlFor` association may require `userEvent.click(label)` rather than `fireEvent.click` — adapt and log.
