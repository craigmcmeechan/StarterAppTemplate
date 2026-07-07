# Phase 02 — ui-spec · Substep 02.3 — `PageSpec` recursive Zod schema

**Status:** not started
**Depends on:** 02.2
**Scope package:** `@starter/ui-spec`

## Goal

Implement the `PageSpec` recursive Zod schema and inferred types in `packages/ui-spec/src/page-spec.ts`. Per [docs/schema-driven-ui.md](../../schema-driven-ui.md), a `PageSpec` is a tree of `PageNode`s: each node has a `component` (registry id string), optional `props` (a `Record<string, unknown>` validated against that component's `ComponentSpec.props` schema by the renderer, not by `PageSpec` itself), optional `slots` (a record mapping slot names to a `PageNode` or `PageNode[]`), optional `on` (event handler map), and optional `bind` (data-binding refs). The recursion must use `z.lazy` to keep TypeScript and Zod happy with the self-referential type. Tests assert: a valid nested tree parses (single-node slots and slot arrays); circular-safety via `z.lazy` does not blow the stack on deep nesting; invalid `component` (non-string) is rejected; malformed `slots` is rejected.

## Files

- `packages/ui-spec/src/page-spec.ts` — `pageNodeSchema` (recursive, `z.lazy`), `pageSpecSchema` (alias of `pageNodeSchema`), `type PageNode`, `type PageSpec`, `type EventHandler`, `type Binding`, and exported helper schemas (`eventHandlerSchema`, `bindingSchema`, `slotsSchema`).
- `packages/ui-spec/src/__tests__/page-spec.test.ts` — Vitest cases: valid nested tree parses (the worked-example login screen from docs/schema-driven-ui.md); slot-as-array and slot-as-single-node both parse; a deeply nested tree (e.g. 100 levels) parses without stack overflow; non-string `component` rejected; non-record `slots` rejected; `on` with non-object handler rejected.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/schema-driven-ui.md  (the "PageSpec (per-screen)" section, the Data binding & events section,
  and the Worked example login screen)
- docs/repository-structure.md  (packages/ui-spec src/ layout: page-spec.ts)
- docs/implementation-plan/phase-02-ui-spec/03-page-spec.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-spec/src/page-spec.ts:
   - Define `eventHandlerSchema = z.object({ type: z.string(), ...rest: z.record(z.string(), z.unknown()) })`
     (v1 minimal handlers are declarative objects with a `type` and arbitrary extra fields — see
     docs/schema-driven-ui.md "Data binding & events"). JSDoc the v1 set (navigate/emit) as examples.
   - Define `bindingSchema = z.object({ prop: z.string(), source: z.string(), ...rest: z.record(z.string(), z.unknown()) })`
     (roadmap; documented, not enforced beyond shape).
   - Define the recursive node schema using `z.lazy`:
       const pageNodeSchema: z.ZodType<PageNode> = z.lazy(() =>
         z.object({
           component: z.string().min(1),
           props: z.record(z.string(), z.unknown()).optional(),
           slots: z.record(z.string(), z.union([pageNodeSchema, z.array(pageNodeSchema)])).optional(),
           on: z.record(z.string(), eventHandlerSchema).optional(),
           bind: z.array(bindingSchema).optional(),
         })
       );
     Note: because `z.lazy` needs the `PageNode` type for its annotation, declare the `PageNode` type
     explicitly first (interface), then build the schema.
   - Export `type PageNode`, `type PageSpec = PageNode`, `type EventHandler`, `type Binding`,
     `pageNodeSchema`, `pageSpecSchema` (= pageNodeSchema), `slotsSchema`, `eventHandlerSchema`,
     `bindingSchema`.
2. Create packages/ui-spec/src/__tests__/page-spec.test.ts with Vitest cases:
   - The worked-example login screen from docs/schema-driven-ui.md parses via pageSpecSchema.parse
     (PageLayout > Card > Form > FormField[] + Button > Text).
   - A slot value that is a single PageNode parses.
   - A slot value that is an array of PageNodes parses.
   - A deeply nested tree (100 levels of a single-slot chain) parses without throwing a stack overflow
     (proves z.lazy recursion is circular-safe).
   - Non-string `component` (e.g. number 42) is rejected.
   - `slots` that is an array (instead of a record) is rejected.
   - `on` whose handler value is not an object (e.g. a string) is rejected.

Conventions:
- JSDoc on all public types, schemas, and exported symbols.
- Use `z.lazy` for the recursion. Declare the `PageNode` interface before the schema so `z.lazy` can be
  annotated with `z.ZodType<PageNode>`.
- TypeScript strict; no `any` without justification. `props` is `Record<string, unknown>` here —
  the renderer validates it against the component's props schema at render time, NOT PageSpec.
- Use `z.record(z.string(), z.unknown())` for `props` and `z.record(z.string(), eventHandlerSchema)`
  for `on`.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-spec)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-spec` (no circular-type errors thanks to `z.lazy` + interface declaration).
- `pnpm vitest run` for `@starter/ui-spec`:
  - The worked-example login `PageSpec` parses.
  - Single-node and array slot values both parse.
  - A 100-level deep nested tree parses without a stack overflow (circular-safe via `z.lazy`).
  - Non-string `component` is rejected.
  - `slots` as an array (not a record) is rejected.
  - `on` handler that is not an object is rejected.
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Done criteria

- `page-spec.ts` exports `pageNodeSchema`, `pageSpecSchema`, `slotsSchema`, `eventHandlerSchema`, `bindingSchema`, and the `PageNode`, `PageSpec`, `EventHandler`, `Binding` types.
- The recursion uses `z.lazy` and the `PageNode` interface is declared before the schema.
- All listed test cases pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- `z.lazy` typing under the locked Zod version may need a slightly different annotation (e.g. `z.ZodLazy<...>` or a recursive type alias) — adapt and log.
- The deep-nesting (100-level) test may hit a default Zod depth limit — if so, document the limit and lower the depth to a safe value, then log.
- `z.union([pageNodeSchema, z.array(pageNodeSchema)])` inside `z.record` may need `z.union([...]).nullable()` or a `.catch` depending on Zod version — adapt and log.
