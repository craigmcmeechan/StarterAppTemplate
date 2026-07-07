# Phase 04 — ui-core · Substep 04.4 — Atom: `Input`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Input` atom — a presentational text input (`<input type="text">` by default) with controlled `value`/`onChange`, an accessible `label` via `aria-label`/`aria-labelledby` (the visible label is the `Label` atom's job, composed by `FormField`), a focus ring driven by a theme token, and `disabled`/`readOnly`/`invalid` (error) states. It depends on no other `ui-core` component. It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `atom`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (typing fires `onChange`, disabled blocks input, invalid sets `aria-invalid`, focus-ring class applied, a11y) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/atoms/Input/index.ts` — barrel: re-exports `Input`, `InputProps`, `inputSpec`.
- `packages/ui-core/src/atoms/Input/Input.tsx` — the React component. Renders an `<input>` with `value`/`onChange`/`aria-*`/`disabled`/`readOnly`/`aria-invalid`. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Input/input.css` — styles consuming tokens via `var(--token)` (e.g. `var(--color-bg)`, `var(--color-fg)`, `var(--color-border)`, `var(--radius-input)`, `var(--space-2)`, `var(--color-focus-ring)` for the focus ring). States: default, focus, disabled, invalid. No hard-coded values.
- `packages/ui-core/src/atoms/Input/types.ts` — `InputProps` interface (extends `React.InputHTMLAttributes<HTMLInputElement>` with `invalid?: boolean`), and `inputPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Input/Input.test.tsx` — Vitest + Testing Library + `@testing-library/user-event` cases: renders; typing fires `onChange` with the new value; `disabled` blocks input and sets the attribute; `readOnly` blocks input; `invalid` sets `aria-invalid="true"` and the invalid class; focus applies the focus-ring class; a11y invariants; spec valid; registration resolves `Input` after `registerAll()`.
- `packages/ui-core/src/atoms/Input/Input.stories.tsx` — CSF 3 stories: Default, WithPlaceholder, Disabled, ReadOnly, Invalid, DarkTheme.
- `packages/ui-core/src/atoms/Input/Input.spec.ts` — `inputSpec = defineComponentSpec({ name: 'Input', level: 'atom', package: '@starter/ui-core', category: 'forms', summary: 'Text input field.', component: Input, props: inputPropsSchema, slots: [], events: ['onChange', 'onFocus', 'onBlur'], defaults: { type: 'text', invalid: false, disabled: false }, themeKeys: ['color.bg', 'color.fg', 'color.border', 'radius.input', 'space.2', 'color.focus.ring'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./atoms/Input` and call `register(inputSpec, Input)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Input atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (registry.register; importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/04-atom-input.md  (this substep)

Scope (do ONLY this — implement only the Input atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Input/ exactly as listed in this substep's
   Files section, following the per-component folder pattern from docs/ui-library.md.
2. Input.tsx:
   - `export function Input(props: InputProps): JSX.Element` rendering an <input> (type defaults to 'text').
   - Controlled: forward `value` and `onChange` (and other native attributes via spread). When `invalid` is
     true, set `aria-invalid="true"` and add the `input--invalid` class.
   - Apply `input--disabled`/`input--readonly` classes alongside the native `disabled`/`readOnly` attributes.
   - JSDoc on the component and on every prop in InputProps.
3. input.css: states using only `var(--token)` — default, focus (focus-ring via `var(--color-focus-ring)` or
   equivalent token), disabled, invalid. No hard-coded values.
4. types.ts:
   - `InputProps extends React.InputHTMLAttributes<HTMLInputElement>` with `invalid?: boolean` added.
   - `inputPropsSchema = z.object({ value: z.string().optional(), defaultValue: z.string().optional(),
     onChange: z.any().optional(), onFocus: z.any().optional(), onBlur: z.any().optional(),
     type: z.enum(['text','email','password','search','url','tel','number']).optional(),
     placeholder: z.string().optional(), disabled: z.boolean().optional(), readOnly: z.boolean().optional(),
     invalid: z.boolean().optional(), name: z.string().optional(), id: z.string().optional(),
     'aria-label': z.string().optional(), 'aria-labelledby': z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Input.test.tsx (Vitest + Testing Library + @testing-library/user-event):
   - Renders an <input>; user.type fires onChange with the typed characters.
   - `disabled` blocks typing and sets the `disabled` attribute.
   - `readOnly` blocks typing; `value` is shown.
   - `invalid` sets `aria-invalid="true"` and the `input--invalid` class.
   - Focus applies the focus-ring class (assert the class or the computed outline via jsdom where possible).
   - a11y: labelled (via `aria-label`) — assert `aria-label` is set; no axe violations (or assert documented
     invariants directly if axe is not importable).
   - Spec validity: `inputSpec` has `name === 'Input'`, `level === 'atom'`; `componentSpecSchema.parse(inputSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Input')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Input.stories.tsx (CSF 3): Default, WithPlaceholder, Disabled, ReadOnly, Invalid, DarkTheme.
7. Input.spec.ts: `export const inputSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above. Re-export from index.ts.
8. index.ts (barrel): `export { Input } from './Input'; export type { InputProps } from './types';
   export { inputSpec } from './Input.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ inputSpec }` and `{ Input }` from './atoms/Input' and
   call `register(inputSpec, Input)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Input, InputProps, inputPropsSchema, inputSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (onChange/onFocus/onBlur as `z.any().optional()` is the
  justified exception — handlers are not Zod-serialisable; document it).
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

- `pnpm --filter @starter/ui-core build` succeeds and `input.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Input.test.tsx`: renders; `user.type` fires `onChange` with the new value; `disabled` blocks input and sets the attribute; `readOnly` blocks input; `invalid` sets `aria-invalid="true"` + class; focus applies the focus-ring class; a11y invariants hold; `inputSpec` parses; after `registerAll()`, `lookup('Input')` resolves.
  - All prior component tests (Button, Icon) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Input folder files exist with JSDoc on `Input`, `InputProps`, `inputPropsSchema`, and `inputSpec`.
- `input.css` uses only `var(--token)`; `inputSpec.themeKeys` lists every token consumed.
- `inputSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Input'`, `events: ['onChange','onFocus','onBlur']`, `slots: []`.
- `registerAll()` registers `Input`; `lookup('Input')` resolves after `registerAll()`.
- `Input.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define an explicit `--color-focus-ring` token — use the closest focus/border token (e.g. `var(--color-primary)`) and update `themeKeys`; log.
- jsdom does not fully resolve `:focus-visible` or computed outline styles — assert the focus-ring class is applied rather than the computed style and log.
- Extending `React.InputHTMLAttributes` plus a Zod schema with overlapping native keys may type-clash in strict mode — widen native keys with `z.any().optional()` and log.
