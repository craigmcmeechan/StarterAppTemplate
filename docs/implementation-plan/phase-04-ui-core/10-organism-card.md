# Phase 04 — ui-core · Substep 04.10 — Organism: `Card`

**Status:** not started
**Depends on:** 04.7
**Scope package:** `@starter/ui-core`

## Goal

Create the `Card` organism — a surface with three named slots (`header`, `body`, `footer`) that composes lower-level components (it uses `Text` for its header/title and is the container into which molecules/atoms are placed). It honours the lower-only dependency rule (organism depends on atoms/molecules). It consumes `@starter/theme` tokens via `var(--token)` (surface, border, shadow, radius, padding), ships a Zod-validated `ComponentSpec` (level `organism`) with **named slots** `['header', 'body', 'footer']` (the schema-driven renderer fills these), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders slots, optional slots, `maxWidth` token, a11y landmark/section) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/organisms/Card/index.ts` — barrel: re-exports `Card`, `CardProps`, `cardSpec`.
- `packages/ui-core/src/organisms/Card/Card.tsx` — the React component. Renders a `<section class="card">` with optional `<header>`, a `<div class="card__body">`, and an optional `<footer>`. When `title` is provided, renders a `<Text as="h2" variant="title">` in the header. JSDoc on the component and props.
- `packages/ui-core/src/organisms/Card/card.css` — surface tokens via `var(--token)` (e.g. `--color-surface`, `--color-border`, `--color-shadow`, `--radius-card`, `--space-4`, `--maxwidth-card-sm|md|lg`). `maxWidth` size classes. No hard-coded values.
- `packages/ui-core/src/organisms/Card/types.ts` — `CardProps` interface (`title?: React.ReactNode`, `header?: React.ReactNode`, `body?: React.ReactNode`, `children?: React.ReactNode`, `footer?: React.ReactNode`, `maxWidth?: CardWidth`, `className?: string`), `CardWidth` (`'sm' | 'md' | 'lg' | 'full'`), `cardPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/organisms/Card/Card.test.tsx` — Vitest + Testing Library cases: renders `title` as a heading; `header`/`body`/`footer` slots render their content; `children` renders into the body when `body` is absent; `maxWidth` class applied; omitted slots render nothing (no empty regions); a11y: the card is a `<section>` with an accessible name when `title` is set (`aria-labelledby` or implicit heading); spec valid; registration resolves `Card` after `registerAll()`.
- `packages/ui-core/src/organisms/Card/Card.stories.tsx` — CSF 3 stories: Default, WithTitle, WithHeader, WithFooter, Small/Medium/Large/Full, DarkTheme.
- `packages/ui-core/src/organisms/Card/Card.spec.ts` — `cardSpec = defineComponentSpec({ name: 'Card', level: 'organism', package: '@starter/ui-core', category: 'containers', summary: 'A surface with header/body/footer slots.', component: Card, props: cardPropsSchema, slots: ['header', 'body', 'footer'], events: [], defaults: { maxWidth: 'md' }, themeKeys: ['color.surface', 'color.border', 'color.shadow', 'radius.card', 'space.4', 'maxwidth.card.sm', 'maxwidth.card.md', 'maxwidth.card.lg'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./organisms/Card` and call `register(cardSpec, Card)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Card organism in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; lower-only rule — organisms depend on atoms/molecules; named slots)
- docs/schema-driven-ui.md  (registry.register; the worked example uses Card with a `body` slot)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/organisms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/10-organism-card.md  (this substep)
- packages/ui-core/src/atoms/Text/  (the atom this organism composes for its title)

Scope (do ONLY this — implement only the Card organism folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/organisms/Card/ exactly as listed in this substep's
   Files section, following the per-component folder pattern from docs/ui-library.md.
2. Card.tsx:
   - `export function Card(props: CardProps): JSX.Element` rendering a <section class="card card--<maxWidth>">.
   - Render `<header class="card__header">` only when `header` or `title` is provided. When `title` is set,
     render `<Text as="h2" variant="title">{title}</Text>` inside the header (import Text from
     '../../atoms/Text'). When `header` is set, render it (in addition to or instead of the title —
     document precedence in JSDoc; prefer rendering title first, then header content).
   - Render `<div class="card__body">{body ?? children}</div>` (body takes precedence over children;
     document this).
   - Render `<footer class="card__footer">` only when `footer` is provided.
   - JSDoc on the component and on every prop in CardProps.
3. card.css: surface background via `var(--color-surface)`, border via `var(--color-border)`, shadow via
   `var(--color-shadow)`, radius via `var(--radius-card)`, padding via `var(--space-4)`, max-width via the
   `--maxwidth-card-*` tokens (sm/md/lg; `full` = 100%). No hard-coded values.
4. types.ts:
   - `CardWidth = 'sm' | 'md' | 'lg' | 'full'`.
   - `CardProps = { title?: React.ReactNode; header?: React.ReactNode; body?: React.ReactNode;
     children?: React.ReactNode; footer?: React.ReactNode; maxWidth?: CardWidth; className?: string }`.
   - `cardPropsSchema = z.object({ title: z.any().optional(), header: z.any().optional(),
     body: z.any().optional(), children: z.any().optional(), footer: z.any().optional(),
     maxWidth: z.enum(['sm','md','lg','full']).optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Card.test.tsx (Vitest + Testing Library):
   - Renders `title` as an <h2> (via Text).
   - `header` content renders in the header region; `body` renders in the body region; `footer` renders in
     the footer region.
   - `children` renders into the body when `body` is absent; `body` takes precedence when both are set.
   - `maxWidth` class applied (`card--sm|md|lg|full`).
   - Omitted slots: no header region when neither `title` nor `header`; no footer region when `footer`
     absent.
   - a11y: the <section> has an accessible name when `title` is set (assert the heading is present and
     associated); no axe violations.
   - Spec validity: `cardSpec` has `name === 'Card'`, `level === 'organism'`, `slots` includes 'header',
     'body', 'footer'; `componentSpecSchema.parse(cardSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Card')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Card.stories.tsx (CSF 3): Default, WithTitle, WithHeader, WithFooter, Small, Medium, Large, Full, DarkTheme.
7. Card.spec.ts: `export const cardSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above (level 'organism', category 'containers', slots ['header','body','footer']). Re-export
   from index.ts.
8. index.ts (barrel): `export { Card } from './Card'; export type { CardProps, CardWidth } from './types';
   export { cardSpec } from './Card.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ cardSpec }` and `{ Card }` from './organisms/Card'
   and call `register(cardSpec, Card)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Card, CardProps, CardWidth, cardPropsSchema, cardSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (ReactNode slots as `z.any().optional()` is the justified exception — React nodes are not Zod-serialisable; document it).
- Import the Text atom via the internal relative path; do NOT re-export it from this barrel.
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

- `pnpm --filter @starter/ui-core build` succeeds and `card.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core` (Card composes Text; types align).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Card.test.tsx`: `title` renders as `<h2>`; `header`/`body`/`footer` render their content; `children` falls back to body when `body` absent (and `body` wins when both set); `maxWidth` class applied; omitted slots render no region; a11y: accessible name when `title` set; `cardSpec` parses with slots `['header','body','footer']`; after `registerAll()`, `lookup('Card')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Card folder files exist with JSDoc on `Card`, `CardProps`, `CardWidth`, `cardPropsSchema`, and `cardSpec`.
- `Card` composes `Text` for its title (imports the atom).
- `card.css` uses only `var(--token)`; `cardSpec.themeKeys` lists every token consumed.
- `cardSpec` is a valid `ComponentSpec` with `level: 'organism'`, `name: 'Card'`, `slots: ['header','body','footer']`.
- `registerAll()` registers `Card`; `lookup('Card')` resolves after `registerAll()`.
- `Card.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define `--color-surface`/`--color-shadow`/`--maxwidth-card-*` tokens — map to the closest available tokens (e.g. `--color-bg`, `--shadow-sm`, `--max-width-sm`) and update `themeKeys`; log.
- The Text atom API from 04.7 may have deviated (e.g. `variant` set differs) — use the actual `Text` variants and log.
- Slot precedence (`body` vs `children`) may need to be reversed for the schema-driven renderer (the renderer populates slots, not `children`) — if the renderer passes `body` via slots and `children` is unused, document that `children` is a TSX convenience alias and log.
