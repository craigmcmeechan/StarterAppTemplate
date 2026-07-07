# Phase 02 — ui-spec · Substep 02.2 — `ComponentSpec` Zod schema + `defineComponentSpec()`

**Status:** not started
**Depends on:** 02.1
**Scope package:** `@starter/ui-spec`

## Goal

Implement the `ComponentSpec` Zod schema and its inferred TypeScript types in `packages/ui-spec/src/component-spec.ts`, and the `defineComponentSpec()` helper in `packages/ui-spec/src/define-spec.ts`. The schema encodes the per-component contract from [docs/schema-driven-ui.md](../../schema-driven-ui.md): `name`, `level` (atom/molecule/organism/template), `package`, `category`, `summary`, `component`, `props` (a Zod schema), `slots`, `events`, `defaults`, `themeKeys`, `version`. `defineComponentSpec()` validates an input against `ComponentSpec` at call time and returns a typed, `Object.freeze`-d spec. Tests assert: a valid spec parses; an invalid spec (bad `level`, missing `name`, `props` not a Zod schema) throws; `level` is constrained to the four atomic levels.

## Files

- `packages/ui-spec/src/component-spec.ts` — `ComponentSpecSchema` (Zod), `ComponentSpec` inferred type (`z.infer`), `ComponentLevel` enum type, and named exports `componentLevelSchema`, `componentSpecSchema`.
- `packages/ui-spec/src/define-spec.ts` — `defineComponentSpec<T>()` helper that runs `componentSpecSchema.parse(input)`, freezes the result, and returns it typed as `ComponentSpec & { props: T }`.
- `packages/ui-spec/src/__tests__/component-spec.test.ts` — Vitest cases: valid spec passes; bad `level` rejected; missing `name` rejected; `props` not a Zod schema rejected; `defineComponentSpec()` returns a frozen, typed spec and throws on invalid input.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/schema-driven-ui.md  (the "ComponentSpec (per-component)" section — exact field list and meanings)
- docs/repository-structure.md  (packages/ui-spec src/ layout: component-spec.ts, define-spec.ts)
- docs/tech-stack.md  (Zod is the validation lib for @starter/ui-spec)
- docs/implementation-plan/phase-02-ui-spec/02-component-spec.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-spec/src/component-spec.ts:
   - Define `componentLevelSchema = z.enum(['atom','molecule','organism','template'])`.
   - Define `componentSpecSchema = z.object({ ... })` with the fields from docs/schema-driven-ui.md:
     - name: z.string().min(1)
     - level: componentLevelSchema
     - package: z.string().min(1)
     - category: z.string()
     - summary: z.string()
     - component: z.any()  (React.ComponentType is not a Zod primitive; document this as an opaque
       field validated by the registry/renderer, not by the schema itself)
     - props: z.custom<z.ZodType>(...)  — validate that the value is a Zod schema
       (check for `_def` or `parse`/`safeParse` being a function). Include a JSDoc note explaining
       that props is itself a Zod schema so consumer prop types derive via z.infer.
     - slots: z.array(z.string()).default([])
     - events: z.array(z.string()).default([])
     - defaults: z.record(z.string(), z.unknown()).default({})
     - themeKeys: z.array(z.string()).default([])
     - version: z.number().int().nonnegative().default(1)
   - Export `type ComponentSpec = z.infer<typeof componentSpecSchema>` and
     `type ComponentLevel = z.infer<typeof componentLevelSchema>`.
2. Create packages/ui-spec/src/define-spec.ts:
   - `export function defineComponentSpec<T extends z.ZodType>(
       input: Omit<ComponentSpec, 'props'> & { props: T }
     ): Readonly<ComponentSpec & { props: T }>` that:
       - Validates `input` via `componentSpecSchema.parse(input)` (this also fills defaults).
       - `Object.freeze`s the parsed result (deep-freeze is not required, but the top-level object must
         be frozen; document this).
       - Returns the frozen spec typed as `Readonly<ComponentSpec & { props: T }>`.
   - JSDoc on the function and its generic `T`.
3. Create packages/ui-spec/src/__tests__/component-spec.test.ts with Vitest cases:
   - A valid spec (Button example: name 'Button', level 'atom', package '@starter/ui-core',
     category 'actions', summary 'A button', component: a dummy fn, props: z.object({ label: z.string() }),
     slots ['children'], events ['onClick'], defaults {}, themeKeys ['color','radius'], version 1)
     parses via componentSpecSchema.parse and defineComponentSpec returns a frozen object.
   - An invalid level ('widget') throws on parse and on defineComponentSpec.
   - Missing name throws.
   - props that is not a Zod schema (e.g. a plain object) throws.
   - defineComponentSpec result is frozen: Object.isFrozen(...) === true, and mutating a field throws
     in strict mode / silently fails.

Conventions:
- JSDoc on all public functions, types, and exported schemas.
- Use `z.custom` for the `props` Zod-schema check; do NOT use `z.any()` without justification —
  the custom checker must verify the value is a Zod schema (e.g. `v && typeof v.safeParse === 'function'`).
- TypeScript strict; no `any` without justification. `component` may be `z.any()` but add a JSDoc note
  explaining why (React.ComponentType is not Zod-serialisable; the registry validates it separately).
- Use `z.record(z.string(), z.unknown())` for `defaults`.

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

- `pnpm -r typecheck` passes for `@starter/ui-spec`.
- `pnpm vitest run` for `@starter/ui-spec`:
  - Valid Button-style `ComponentSpec` parses; `defineComponentSpec()` returns a frozen, typed spec.
  - Invalid `level` (`'widget'`) is rejected by both `componentSpecSchema.parse` and `defineComponentSpec`.
  - Missing `name` is rejected.
  - `props` that is not a Zod schema (a plain object) is rejected.
  - The returned spec is frozen (`Object.isFrozen(spec) === true`).
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Done criteria

- `component-spec.ts` exports `componentSpecSchema`, `componentLevelSchema`, `type ComponentSpec`, `type ComponentLevel`.
- `define-spec.ts` exports `defineComponentSpec()` which validates via `componentSpecSchema.parse`, freezes, and returns a typed readonly spec.
- All five test cases pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- `z.custom` for the `props`-is-a-Zod-schema check may not be reliable across Zod minor versions — if the runtime check is flaky, use `z.unknown()` with a `.refine()` and log.
- `component: React.ComponentType` cannot be Zod-validated; if the team prefers a stronger check, accept a `z.custom` that verifies it is a function and log the trade-off.
- Deep-freezing nested arrays/objects in `defaults` may be desired for immutability — if so, implement a small `deepFreeze` and log the addition.
