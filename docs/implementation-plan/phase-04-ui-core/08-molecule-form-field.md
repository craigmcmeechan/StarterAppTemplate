# Phase 04 — ui-core · Substep 04.8 — Molecule: `FormField`

**Status:** not started
**Depends on:** 04.4, 04.5
**Scope package:** `@starter/ui-core`

## Goal

Create the `FormField` molecule — a composition of the `Label` and `Input` atoms (from 04.5 and 04.4) plus an optional error message, forming a single labelled field unit. It honours the lower-only dependency rule (a molecule depends on atoms). It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `molecule`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (label association via `htmlFor`/`id`, error text renders and sets `aria-describedby` + `aria-invalid` on the input, disabled propagation, a11y) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/molecules/FormField/index.ts` — barrel: re-exports `FormField`, `FormFieldProps`, `formFieldSpec`.
- `packages/ui-core/src/molecules/FormField/FormField.tsx` — the React component. Composes `Label` + `Input` + an error `<Text>`/`<span>`; generates (or accepts) an `id` to wire `Label.htmlFor` ↔ `Input.id` and `aria-describedby` ↔ the error element's `id`. JSDoc on the component and props.
- `packages/ui-core/src/molecules/FormField/form-field.css` — layout tokens via `var(--token)` (e.g. `--space-1`/`--space-2` for stack spacing, `--color-danger` for the error text). No hard-coded values.
- `packages/ui-core/src/molecules/FormField/types.ts` — `FormFieldProps` interface (`label: string`, `name?: string`, `id?: string`, `value?: string`, `onChange?`, `type?`, `placeholder?`, `disabled?: boolean`, `required?: boolean`, `error?: string`, `hint?: string`), `formFieldPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/molecules/FormField/FormField.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders label + input; `htmlFor` ↔ `id` association; clicking the label focuses the input; `error` renders the message, sets `aria-describedby` on the input pointing at the error id, and sets `aria-invalid="true"`; `required` propagates to the label indicator and the input; `disabled` disables the input; a11y invariants; spec valid; registration resolves `FormField` after `registerAll()`.
- `packages/ui-core/src/molecules/FormField/FormField.stories.tsx` — CSF 3 stories: Default, WithPlaceholder, Required, WithError, WithHint, Disabled, DarkTheme.
- `packages/ui-core/src/molecules/FormField/FormField.spec.ts` — `formFieldSpec = defineComponentSpec({ name: 'FormField', level: 'molecule', package: '@starter/ui-core', category: 'forms', summary: 'A labelled input with optional error.', component: FormField, props: formFieldPropsSchema, slots: [], events: ['onChange', 'onFocus', 'onBlur'], defaults: { type: 'text', required: false, disabled: false }, themeKeys: ['space.1', 'space.2', 'color.danger', 'color.fg.muted'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./molecules/FormField` and call `register(formFieldSpec, FormField)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the FormField molecule in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — molecules depend on atoms)
- docs/schema-driven-ui.md  (registry.register; the worked example uses FormField as a field node)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/molecules/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/08-molecule-form-field.md  (this substep)
- packages/ui-core/src/atoms/Input/ and packages/ui-core/src/atoms/Label/  (the atoms this molecule composes — import via @starter/ui-core's internal relative path, e.g. '../../atoms/Input')

Scope (do ONLY this — implement only the FormField molecule folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/molecules/FormField/ exactly as listed in this
   substep's Files section, following the per-component folder pattern from docs/ui-library.md.
2. FormField.tsx:
   - `export function FormField(props: FormFieldProps): JSX.Element` composing:
     - a <Label htmlFor={fieldId} required={required}>{label}</Label>
     - an <Input id={fieldId} aria-describedby={error ? errorId : undefined} aria-invalid={!!error}
       invalid={!!error} disabled={disabled} required={required} ... />
     - when `error` is set, a <span id={errorId} class="form-field__error" role="alert">{error}</span>
     - when `hint` is set and `error` is not, a <span id={hintId} class="form-field__hint">{hint}</span>
       (and wire `aria-describedby` to the hint id).
   - `fieldId`: use the provided `id` prop, else derive a stable id from `name` (or a generated one via
     React's `useId`). `errorId`/`hintId` derive from `fieldId`.
   - Forward `onChange`/`onFocus`/`onBlur` to the Input.
   - JSDoc on the component and on every prop in FormFieldProps.
3. form-field.css: stack layout via `var(--space-1|2)`; error color via `var(--color-danger)`; hint color
   via `var(--color-fg-muted)`. No hard-coded values.
4. types.ts:
   - `FormFieldProps = { label: string; name?: string; id?: string; value?: string; defaultValue?: string;
     onChange?: ...; onFocus?: ...; onBlur?: ...; type?: 'text'|'email'|'password'|'search'|'url'|'tel'|'number';
     placeholder?: string; disabled?: boolean; required?: boolean; error?: string; hint?: string; className?: string }`.
   - `formFieldPropsSchema = z.object({ label: z.string(), name: z.string().optional(), id: z.string().optional(),
     value: z.string().optional(), defaultValue: z.string().optional(), onChange: z.any().optional(),
     onFocus: z.any().optional(), onBlur: z.any().optional(),
     type: z.enum(['text','email','password','search','url','tel','number']).optional(),
     placeholder: z.string().optional(), disabled: z.boolean().optional(), required: z.boolean().optional(),
     error: z.string().optional(), hint: z.string().optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. FormField.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - Renders the label text and an <input>.
   - `htmlFor` on the label matches `id` on the input; clicking the label focuses the input.
   - `error` renders the message, the input has `aria-invalid="true"` and `aria-describedby` pointing at the
     error element's id; the error element has `role="alert"`.
   - `required` propagates: the label shows the `*` indicator and the input has `aria-required`/`required`.
   - `disabled` disables the input.
   - `hint` (no error) wires `aria-describedby` to the hint element.
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `formFieldSpec` has `name === 'FormField'`, `level === 'molecule'`; `componentSpecSchema.parse(formFieldSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('FormField')` resolves. Use `clearRegistry()` in `beforeEach`.
6. FormField.stories.tsx (CSF 3): Default, WithPlaceholder, Required, WithError, WithHint, Disabled, DarkTheme.
7. FormField.spec.ts: `export const formFieldSpec = defineComponentSpec({ ... })` exactly as specified in the
   Files section above (level 'molecule', category 'forms'). Re-export from index.ts.
8. index.ts (barrel): `export { FormField } from './FormField'; export type { FormFieldProps } from
   './types'; export { formFieldSpec } from './FormField.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ formFieldSpec }` and `{ FormField }` from
   './molecules/FormField' and call `register(formFieldSpec, FormField)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (FormField, FormFieldProps, formFieldPropsSchema, formFieldSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (onChange/onFocus/onBlur as `z.any().optional()` is the justified exception).
- Import the Input and Label atoms via the internal relative path (e.g. `import { Input } from '../../atoms/Input'`); do NOT re-export them from this barrel.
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

- `pnpm --filter @starter/ui-core build` succeeds and `form-field.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (FormField composes Input + Label; types align).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `FormField.test.tsx`: label association (`htmlFor`↔`id`, click focuses input); `error` renders message + `aria-invalid="true"` + `aria-describedby` + `role="alert"`; `required` propagates to label + input; `disabled` disables the input; `hint` wires `aria-describedby`; a11y invariants hold; `formFieldSpec` parses; after `registerAll()`, `lookup('FormField')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven FormField folder files exist with JSDoc on `FormField`, `FormFieldProps`, `formFieldPropsSchema`, and `formFieldSpec`.
- `FormField` composes `Label` + `Input` (imports the atoms, does not re-implement them).
- `form-field.css` uses only `var(--token)`; `formFieldSpec.themeKeys` lists every token consumed.
- `formFieldSpec` is a valid `ComponentSpec` with `level: 'molecule'`, `name: 'FormField'`.
- `registerAll()` registers `FormField`; `lookup('FormField')` resolves after `registerAll()`.
- `FormField.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The Input/Label atom APIs may have deviated from 04.4/04.5 (e.g. `invalid` renamed, or `Label`'s `required` indicator shape differs) — adapt the composition to the actual atom APIs and log.
- `React.useId` may not be available if the React version is pinned below 18 — use a counter-based or `name`-derived id fallback and log.
- `role="alert"` on the error may announce too aggressively on render — if the a11y review prefers `role="status"` or no role with `aria-live="polite"`, switch and log; the contract is that the error text is announced when it appears.
- The theme may not define `--color-danger` — use the closest error token and update `themeKeys`; log.
