# Phase 04 — ui-core · Substep 04.12 — Template: `PageLayout`

**Status:** not started
**Depends on:** 04.10
**Scope package:** `@starter/ui-core`

## Goal

Create the `PageLayout` template — a layout primitive that places its named slots (`header`, `main`, `aside`, `footer`) into page structure without concrete content. It is a template (the highest atomic level) and depends only on lower-level components (it may render a `Card` or purely structural markup; the contract is the named-slot layout). It consumes `@starter/theme` tokens via `var(--token)` (spacing, max-width, surface), ships a Zod-validated `ComponentSpec` (level `template`) with named slots `['header', 'main', 'aside', 'footer']`, self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders slots, `aside` optional, layout regions present, a11y landmarks) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/templates/PageLayout/index.ts` — barrel: re-exports `PageLayout`, `PageLayoutProps`, `pageLayoutSpec`.
- `packages/ui-core/src/templates/PageLayout/PageLayout.tsx` — the React component. Renders a `<div class="page-layout">` with `<header>`, `<main>`, `<aside>` (optional), and `<footer>` regions, each filled from its slot prop. JSDoc on the component and props.
- `packages/ui-core/src/templates/PageLayout/page-layout.css` — layout tokens via `var(--token)` (e.g. `--space-4`, `--maxwidth-page`, `--color-surface`, `--color-border`). CSS grid or flexbox layout; responsive collapse on narrow viewports (aside drops below main). No hard-coded values.
- `packages/ui-core/src/templates/PageLayout/types.ts` — `PageLayoutProps` interface (`header?: React.ReactNode`, `main?: React.ReactNode`, `aside?: React.ReactNode`, `footer?: React.ReactNode`, `children?: React.ReactNode`, `maxWidth?: 'sm' | 'md' | 'lg' | 'full'`, `className?: string`), `pageLayoutPropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/templates/PageLayout/PageLayout.test.tsx` — Vitest + Testing Library cases: renders `header`/`main`/`footer` in their regions; `aside` renders when provided and is absent when not; `children` falls back to `main` when `main` is absent; `maxWidth` class applied; a11y landmarks (`header`/`main`/`footer` roles implicit; `aside` is `complementary`); spec valid; registration resolves `PageLayout` after `registerAll()`.
- `packages/ui-core/src/templates/PageLayout/PageLayout.stories.tsx` — CSF 3 stories: Default (all slots), WithoutAside, WithoutFooter, NarrowContent (maxWidth sm), DarkTheme.
- `packages/ui-core/src/templates/PageLayout/PageLayout.spec.ts` — `pageLayoutSpec = defineComponentSpec({ name: 'PageLayout', level: 'template', package: '@starter/ui-core', category: 'layout', summary: 'Page shell with header/main/aside/footer slots.', component: PageLayout, props: pageLayoutPropsSchema, slots: ['header', 'main', 'aside', 'footer'], events: [], defaults: { maxWidth: 'lg' }, themeKeys: ['space.4', 'maxwidth.page', 'color.surface', 'color.border'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./templates/PageLayout` and call `register(pageLayoutSpec, PageLayout)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the PageLayout template in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; templates place lower-level components into structure; named slots)
- docs/schema-driven-ui.md  (registry.register; the worked example uses PageLayout as the root node)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/templates/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/12-template-page-layout.md  (this substep)
- packages/ui-core/src/organisms/Card/  (a lower-level component this template may use for content framing, optional)

Scope (do ONLY this — implement only the PageLayout template folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/templates/PageLayout/ exactly as listed in this
   substep's Files section, following the per-component folder pattern from docs/ui-library.md.
2. PageLayout.tsx:
   - `export function PageLayout(props: PageLayoutProps): JSX.Element` rendering
     `<div class="page-layout page-layout--<maxWidth>">` with:
     - `<header class="page-layout__header">{header}</header>` (render only if `header` provided)
     - `<main class="page-layout__main">{main ?? children}</main>` (main takes precedence over children)
     - `<aside class="page-layout__aside">{aside}</aside>` (render only if `aside` provided)
     - `<footer class="page-layout__footer">{footer}</footer>` (render only if `footer` provided)
   - JSDoc on the component and on every prop in PageLayoutProps.
3. page-layout.css: CSS grid/flex layout via `var(--token)` — gap via `var(--space-4)`, max-width via
   `var(--maxwidth-page)` (and the maxWidth size classes), surface via `var(--color-surface)`, border via
   `var(--color-border)`. Responsive: on narrow viewports the aside collapses below main. No hard-coded values.
4. types.ts:
   - `PageLayoutProps = { header?: React.ReactNode; main?: React.ReactNode; aside?: React.ReactNode;
     footer?: React.ReactNode; children?: React.ReactNode; maxWidth?: 'sm'|'md'|'lg'|'full'; className?: string }`.
   - `pageLayoutPropsSchema = z.object({ header: z.any().optional(), main: z.any().optional(),
     aside: z.any().optional(), footer: z.any().optional(), children: z.any().optional(),
     maxWidth: z.enum(['sm','md','lg','full']).optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. PageLayout.test.tsx (Vitest + Testing Library):
   - `header`/`main`/`footer` content renders in their respective regions.
   - `aside` renders when provided; absent when not (no `complementary` region).
   - `children` falls back to `main` when `main` is absent; `main` wins when both set.
   - `maxWidth` class applied.
   - a11y: `<header>`, `<main>`, `<footer>` have implicit landmark roles; `<aside>` has `complementary`;
     no axe violations.
   - Spec validity: `pageLayoutSpec` has `name === 'PageLayout'`, `level === 'template'`, `slots` includes
     'header','main','aside','footer'; `componentSpecSchema.parse(pageLayoutSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('PageLayout')` resolves. Use `clearRegistry()` in `beforeEach`.
6. PageLayout.stories.tsx (CSF 3): Default (all slots filled with placeholder content), WithoutAside,
   WithoutFooter, NarrowContent (maxWidth sm), DarkTheme.
7. PageLayout.spec.ts: `export const pageLayoutSpec = defineComponentSpec({ ... })` exactly as specified in
   the Files section above (level 'template', category 'layout', slots ['header','main','aside','footer']).
   Re-export from index.ts.
8. index.ts (barrel): `export { PageLayout } from './PageLayout'; export type { PageLayoutProps } from
   './types'; export { pageLayoutSpec } from './PageLayout.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ pageLayoutSpec }` and `{ PageLayout }` from
   './templates/PageLayout' and call `register(pageLayoutSpec, PageLayout)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (PageLayout, PageLayoutProps, pageLayoutPropsSchema, pageLayoutSpec).
- Per-component folder pattern from docs/ui-library.md — exactly the seven files.
- CSS consumes `var(--token)` only; themeKeys lists every token consumed.
- TypeScript strict; no `any` without justification (ReactNode slots as `z.any().optional()` is the justified exception).
- A template must not depend on a higher-level component; it may use lower-level components (atoms/molecules/organisms) but PageLayout is primarily structural — do NOT import PageLayout into itself.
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

- `pnpm --filter @starter/ui-core build` succeeds and `page-layout.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `PageLayout.test.tsx`: slots render in their regions; `aside` optional; `children` falls back to `main`; `maxWidth` class applied; landmark roles present (`header`/`main`/`footer`/`complementary`); `pageLayoutSpec` parses with slots `['header','main','aside','footer']`; after `registerAll()`, `lookup('PageLayout')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven PageLayout folder files exist with JSDoc on `PageLayout`, `PageLayoutProps`, `pageLayoutPropsSchema`, and `pageLayoutSpec`.
- `page-layout.css` uses only `var(--token)`; `pageLayoutSpec.themeKeys` lists every token consumed.
- `pageLayoutSpec` is a valid `ComponentSpec` with `level: 'template'`, `name: 'PageLayout'`, `slots: ['header','main','aside','footer']`.
- `registerAll()` registers `PageLayout`; `lookup('PageLayout')` resolves after `registerAll()`.
- `PageLayout.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define `--maxwidth-page` — use `--max-width-*` tokens or inline `max-width: 100%` with size classes mapped to existing tokens and update `themeKeys`; log.
- Responsive collapse of `aside` below `main` may require a media query that jsdom does not evaluate — assert the DOM structure (the `<aside>` element exists) rather than the computed layout and log.
- The `<aside>` implicit `complementary` role may be flagged by axe when it has no accessible name — provide an `aria-label` (e.g. "Sidebar") when `aside` is set, or accept the axe warning as a story-level concern and log.
- A template using `<main>` plus a `<header>` may collide with the app's own landmark elements — document that PageLayout renders its own landmarks and apps should not nest another `<main>` inside; log.
