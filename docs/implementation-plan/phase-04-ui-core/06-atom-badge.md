# Phase 04 — ui-core · Substep 04.6 — Atom: `Badge`

**Status:** not started
**Depends on:** 04.1
**Scope package:** `@starter/ui-core`

## Goal

Create the `Badge` atom — a small count/status pill (`<span>` with role `status` when it conveys a count/status) supporting tones (`neutral` / `info` / `success` / `warning` / `danger`) driven by theme tokens, with optional numeric overflow (e.g. `99+`). It depends on no other `ui-core` component. It consumes `@starter/theme` tokens via `var(--token)`, ships a Zod-validated `ComponentSpec` (level `atom`), self-registers with `@starter/ui-renderer`, and is covered by Vitest + Testing Library tests (renders, tone classes, overflow formatting, a11y role) and a Storybook CSF 3 story set.

## Files

- `packages/ui-core/src/atoms/Badge/index.ts` — barrel: re-exports `Badge`, `BadgeProps`, `badgeSpec`.
- `packages/ui-core/src/atoms/Badge/Badge.tsx` — the React component. Renders a `<span>` with a tone class; when `count` is provided and exceeds `max`, renders `{max}+`. JSDoc on the component and props.
- `packages/ui-core/src/atoms/Badge/badge.css` — styles consuming tokens via `var(--token)` (e.g. `--color-badge-neutral-bg`, `--color-badge-info-fg`, `--radius-badge`, `--font-size-xs`, `--space-1`). Tone classes. No hard-coded values.
- `packages/ui-core/src/atoms/Badge/types.ts` — `BadgeProps` interface (`tone?: BadgeTone`, `count?: number`, `max?: number`, `children?: React.ReactNode`, `className?: string`), `BadgeTone` (`'neutral' | 'info' | 'success' | 'warning' | 'danger'`), `badgePropsSchema` (Zod). JSDoc on every exported type.
- `packages/ui-core/src/atoms/Badge/Badge.test.tsx` — Vitest + Testing Library cases: renders children; renders a `count`; when `count > max`, shows `{max}+`; tone class applied; `role="status"` set when `count` is provided; a11y invariants; spec valid; registration resolves `Badge` after `registerAll()`.
- `packages/ui-core/src/atoms/Badge/Badge.stories.tsx` — CSF 3 stories: Default (each tone), Count, Overflow (count > max), DarkTheme.
- `packages/ui-core/src/atoms/Badge/Badge.spec.ts` — `badgeSpec = defineComponentSpec({ name: 'Badge', level: 'atom', package: '@starter/ui-core', category: 'feedback', summary: 'A count or status pill.', component: Badge, props: badgePropsSchema, slots: ['children'], events: [], defaults: { tone: 'neutral', max: 99 }, themeKeys: ['color.badge.neutral.bg', 'color.badge.info.fg', 'color.badge.success.fg', 'color.badge.warning.fg', 'color.badge.danger.fg', 'radius.badge', 'font.size.xs', 'space.1'], version: 1 })`. JSDoc on the export.
- `packages/ui-core/src/registry.ts` — updated to import `./atoms/Badge` and call `register(badgeSpec, Badge)` inside `registerAll()`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the Badge atom in @starter/ui-core.

Read first (source of truth):
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; atoms depend on no other ui-core components)
- docs/schema-driven-ui.md  (registry.register; importing the package populates the registry)
- docs/theming.md  (consume `var(--token)`; themeKeys lists tokens consumed)
- docs/repository-structure.md  (packages/ui-core/src/atoms/<Name>/ layout)
- docs/implementation-plan/phase-04-ui-core/06-atom-badge.md  (this substep)

Scope (do ONLY this — implement only the Badge atom folder and wire it into registerAll):
1. Create the seven files under packages/ui-core/src/atoms/Badge/ exactly as listed in this substep's
   Files section, following the per-component folder pattern from docs/ui-library.md.
2. Badge.tsx:
   - `export function Badge(props: BadgeProps): JSX.Element` rendering a <span> with class `badge badge--<tone>`.
   - When `count` is provided: render the count, capped at `max` (render `{max}+` when `count > max`); set
     `role="status"` and `aria-label` describing the count (e.g. "3 unread"). When only `children` is
     provided, render the children (status pill) without `role="status"`.
   - JSDoc on the component and on every prop in BadgeProps.
3. badge.css: tone classes using only `var(--token)` — background/foreground per tone, radius, font-size,
   padding via `var(--space-1)`. No hard-coded values.
4. types.ts:
   - `BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'`.
   - `BadgeProps = { tone?: BadgeTone; count?: number; max?: number; children?: React.ReactNode;
     className?: string }`.
   - `badgePropsSchema = z.object({ tone: z.enum(['neutral','info','success','warning','danger']).optional(),
     count: z.number().int().nonnegative().optional(), max: z.number().int().nonnegative().optional(),
     children: z.any().optional(), className: z.string().optional() })`.
   - JSDoc on every exported type and the schema.
5. Badge.test.tsx (Vitest + Testing Library):
   - Renders children (status pill).
   - Renders a `count` value.
   - When `count > max`, shows `{max}+` (e.g. count 120, max 99 -> "99+").
   - Tone class applied (`badge--info` etc.).
   - `count` sets `role="status"` and an `aria-label`.
   - a11y invariants (or no axe violations if importable).
   - Spec validity: `badgeSpec` has `name === 'Badge'`, `level === 'atom'`; `componentSpecSchema.parse(badgeSpec)` does not throw.
   - Registration: after `registerAll()`, `lookup('Badge')` resolves. Use `clearRegistry()` in `beforeEach`.
6. Badge.stories.tsx (CSF 3): Default (one per tone), Count, Overflow, DarkTheme.
7. Badge.spec.ts: `export const badgeSpec = defineComponentSpec({ ... })` exactly as specified in the Files
   section above. Re-export from index.ts.
8. index.ts (barrel): `export { Badge } from './Badge'; export type { BadgeProps, BadgeTone } from
   './types'; export { badgeSpec } from './Badge.spec';`.
9. Update packages/ui-core/src/registry.ts: import `{ badgeSpec }` and `{ Badge }` from './atoms/Badge' and
   call `register(badgeSpec, Badge)` inside `registerAll()`.

Conventions:
- JSDoc on all public functions, types, and React component props (Badge, BadgeProps, BadgeTone, badgePropsSchema, badgeSpec).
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

- `pnpm --filter @starter/ui-core build` succeeds and `badge.css` ships to `dist/`.
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `Badge.test.tsx`: renders children; renders `count`; `count > max` shows `{max}+`; tone class applied; `count` sets `role="status"` + `aria-label`; a11y invariants hold; `badgeSpec` parses; after `registerAll()`, `lookup('Badge')` resolves.
  - All prior component tests and `registry.test.ts` still pass.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- The seven Badge folder files exist with JSDoc on `Badge`, `BadgeProps`, `BadgeTone`, `badgePropsSchema`, and `badgeSpec`.
- `badge.css` uses only `var(--token)`; `badgeSpec.themeKeys` lists every token consumed.
- `badgeSpec` is a valid `ComponentSpec` with `level: 'atom'`, `name: 'Badge'`, `slots: ['children']`.
- `registerAll()` registers `Badge`; `lookup('Badge')` resolves after `registerAll()`.
- `Badge.stories.tsx` exists with CSF 3 stories.
- Quality gates green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The theme may not define per-tone `--color-badge-*` tokens — map tones to the closest semantic tokens (e.g. `--color-success`, `--color-danger`, `--color-warning`, `--color-info`, `--color-neutral`) and update `themeKeys`; log.
- `role="status"` on a count badge may be too noisy for live-region semantics — if the react-library ESLint preset or a11y guidance flags it, use `role="img"` with `aria-label` or omit the role and rely on `aria-label`; document and log.
- Overflow formatting (`{max}+`) for `count === max` (equal, not greater) — decide whether to show `max` or `max+` at equality and assert it in the test; log if it deviates from "only greater shows +".
