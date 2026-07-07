# Phase 04 — ui-core · Substep 04.7 — Atom: `Text`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Text` atom — a typographic primitive that renders a string (or node) with a `variant` size/weight mapping to theme tokens, supporting `as` (the underlying element, e.g. `p`/`span`/`h1`/`h2`) and `align`. It depends on no other `ui-core` component. It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `atom`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders the value, variant class applied, `as` renders the right element, align class, a11y) and a Storybook CSF 3 story set. `Text` is notable because the schema-driven renderer uses it as the leaf content node (a `PageSpec` may set `Text`'s `value` prop to inject a string into a slot).

## Files

- `packages/ui-core/src/atoms/Text/index.ts` — barrel: re-exports `Text`, `TextProps`, `textSpec`.
- `packages/ui-core/src/atoms/Text/Text.tsx` — the React component. Renders the `as` element with the `value` (or `children`) content and a variant class. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Text/text.css` — styles consuming tokens via `var(--token)` (e.g. `--font-size-sm|md|lg|xl|2xl`, `--font-weight-regular|medium|bold`, `--color-fg`, `--color-fg-muted`). Variant + align classes. No hard-coded values.
- `packages/ui-core/src/atoms/Text/types.ts` — `TextProps` interface (`variant?: TextVariant`, `as?: TextElement`, `align?: TextAlign`, `value?: React.ReactNode`, `children?: React.ReactNode`, `className?: string`), `TextVariant` (`'caption' | 'body' | 'subtitle' | 'title' | 'heading' | 'display'`), `TextElement` (`'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'`), `TextAlign` (`'left' | 'center' | 'right'`), `textPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Text/Text.test.tsx` — Vitest + Testing Library cases: renders `value`; renders `children` when `value` is absent; variant class applied; `as` renders the right element tag; align class applied; a11y (semantic heading levels when `as` is `h1`–`h6`); spec valid; registration resolves `Text` after `registerAll()`.
- `packages/ui-core/src/atoms/Text/Text.stories.tsx` — CSF 3 stories: Caption, Body, Subtitle, Title, Heading, Display, each `as` variant, Align, DarkTheme.
- `packages/ui-core/src/atoms/Text/Text.spec.ts` — `textSpec = defineComponentSpec({ name: 'Text', level: 'atom', package: '@starter/ui-core', category: 'typography', summary: 'A typographic primitive.', component: Text, props: textPropsSchema, slots: ['children'], events: [], defaults: { variant: 'body', as: 'p', align: 'left' }, themeKeys: ['font.size.caption', 'font.size.body', 'font.size.subtitle', 'font.size.title', 'font.size.heading', 'font.size.display', 'font.weight.regular', 'font.weight.medium', 'font.weight.bold', 'color.fg', 'color.fg.muted'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./atoms/Text` and call `register(textSpec, Text)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Text atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (registry.register; the worked example uses Text as a leaf node with a `value` prop)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/07-atom-text.md  (this substep)

Scope (do ONLY this — implement only the Text atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Text/ exactly as listed in this substep's Files
   section, following the per-component folder pattern from docs/ui-library.md.
2. Text.tsx:
   - `export function Text(props: TextProps): JSX.Element` rendering the `as` element (default 'p') with
     content from `value` (preferred) or `children`, and a class `text text--<variant> text--<align>`.
   - If both `value` and `children` are provided, prefer `value` (document in JSDoc).
   - JSDoc on the component and on every prop in TextProps.
3. text.css: variant classes mapping to font-size/weight via `var(--token)`; align classes; muted color for
   the `caption` variant via `var(--color-fg-muted)`. No hard-coded values.
4. types.ts:
   - `TextVariant = 'caption' | 'body' | 'subtitle' | 'title' | 'heading' | 'display'`.
   - `TextElement = 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'`.
   - `TextAlign = 'left' | 'center' | 'right'`.
   - `TextProps = { variant?: TextVariant; as?: TextElement; align?: TextAlign; value?: React.ReactNode;
     children?: React.ReactNode; className?: string }`.
   - `textPropsSchema = z.object({ variant: z.enum(['caption','body','subtitle','title','heading','display']).optional(),
     as: z.enum(['p','span','div','h1','h2','h3','h4','h5','h6']).optional(),
     align: z.enum(['left','center','right']).optional(),
     value: z.any().optional(), children: z.any().optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Text.test.tsx (Vitest + Testing Library):
   - Renders `value` content.
   - Renders `children` when `value` is absent; prefers `value` when both are set.
   - Variant class applied (`text--body` etc.).
   - `as` renders the right element tag (e.g. `as="h2"` -> <h2>).
   - Align class applied.
   - a11y: when `as` is `h1`–`h6`, the element has the matching heading role (implicit); no axe violations.
   - Spec validity: `textSpec` has `name === 'Text'`, `level === 'atom'`; `componentSpecSchema.parse(textSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Text')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Text.stories.tsx (CSF 3): Caption, Body, Subtitle, Title, Heading, Display, AsHeading (each `as`), Align, DarkTheme.
7. Text.spec.ts: `export const textSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above. Re-export from index.ts.
8. index.ts (barrel): `export { Text } from './Text'; export type { TextProps, TextVariant, TextElement,
   TextAlign } from './types'; export { textSpec } from './Text.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ textSpec }` and `{ Text }` from './atoms/Text' and
   call `register(textSpec, Text)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Text, TextProps, TextVariant, TextElement, TextAlign, textPropsSchema, textSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (value/children as `z.any().optional()` is the justified exception).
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

- `pnpm --filter @starter/ui-core build` succeeds and `text.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Text.test.tsx`: renders `value`; renders `children` when `value` absent; prefers `value`; variant class applied; `as` renders the right tag; align class applied; heading role implicit for `h1`–`h6`; a11y invariants hold; `textSpec` parses; after `registerAll()`, `lookup('Text')` resolves.
  - All prior component tests (Button, Icon, Input, Label, Badge) and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Text folder files exist with JSDoc on `Text`, `TextProps`, `TextVariant`, `TextElement`, `TextAlign`, `textPropsSchema`, and `textSpec`.
- `text.css` uses only `var(--token)`; `textSpec.themeKeys` lists every token consumed.
- `textSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Text'`, `slots: ['children']`, `events: []`.
- `registerAll()` registers `Text`; `lookup('Text')` resolves after `registerAll()`.
- `Text.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define all six `--font-size-*` tokens — map the variant set to whatever sizes exist (collapse variants if needed) and update `themeKeys`; log.
- The `as` polymorphic element with a Zod `z.enum` may constrain the registry more than the TS union — if a consumer needs a tag outside the enum, widen the schema to `z.string()` and log the trade-off.
- `value` vs `children` precedence may confuse the schema-driven renderer (it sets props, not children, by default) — if so, document that the renderer populates `value` and `children` is a slot fallback; log.
