# Phase 03 — ui-renderer · Substep 03.2 — Component registry

**Status:** not started
**Depends on:** 03.1
**Scope package:** `@starter/ui-renderer`

## Goal

Implement the component registry in `packages/ui-renderer/src/registry.ts`: a module-level `Map<string, { spec: ComponentSpec; Component: React.ComponentType }>` keyed by `spec.name`, exposed through `register(spec, component)` (stores the entry, overwriting duplicates), `lookup(name)` (returns the entry or throws with a clear "unknown component" message), `validate(name, props)` (runs the spec's Zod `props` schema against the supplied props, throwing in dev on invalid props), `clearRegistry()` (empties the map, for tests), and `getRegistry()` (returns the underlying Map for inspection). The registry validates nothing about React — it stores the `ComponentSpec` (from `@starter/ui-spec`) alongside the React component type it resolves to. Tests cover register/lookup/validate, duplicate-register overwrites, unknown-name throws, and clear/get.

## Files

- `packages/ui-renderer/src/registry.ts` — `RegistryEntry` type (`{ spec: ComponentSpec; Component: React.ComponentType<any> }`), the module-level `Map`, and the five exported functions (`register`, `lookup`, `validate`, `clearRegistry`, `getRegistry`). JSDoc on every export.
- `packages/ui-renderer/src/registry.test.ts` — Vitest tests using mock `ComponentSpec`s (Zod `props` schemas) and stand-in React components.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer src/ layout: registry.ts)
- docs/schema-driven-ui.md  (The registry section: register(spec) indexes by name; lookup; validate against
  the spec's props Zod schema)
- docs/implementation-plan/phase-02-ui-spec/02-component-spec.md  (ComponentSpec shape, props is a Zod schema)
- docs/implementation-plan/phase-03-ui-renderer/02-registry.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-renderer/src/registry.ts:
   - Define and export `RegistryEntry` type: `{ spec: ComponentSpec; Component: React.ComponentType<any> }`.
   - Maintain a module-level `const registry = new Map<string, RegistryEntry>()`.
   - `register(spec: ComponentSpec, component: React.ComponentType): void` — stores the entry keyed by
     `spec.name`. Re-registering the same name OVERWRITES the prior entry (do not throw on duplicate;
     log a dev-only warning if a dev-mode check is cheap, but overwriting is the contract).
   - `lookup(name: string): RegistryEntry` — returns the entry or throws an Error with a clear message
     like `Unknown component "<name>" — did you forget to register it?`.
   - `validate(name: string, props: Record<string, unknown>): Record<string, unknown>` — looks up the
     spec, runs `spec.props` (a Zod schema) against `props`, and returns the parsed (validated) props.
     On parse failure in dev, throw with a clear message including the component name and the Zod issues.
     (Keep v1 simple: throw on invalid. Production-mode soft handling is a later substep's concern if
     needed — do not build it here unless the plan says to.)
   - `clearRegistry(): void` — empties the Map (used by tests to start from a clean registry).
   - `getRegistry(): Map<string, RegistryEntry>` — returns the module-level Map (read access).
   - Import `ComponentSpec` from `@starter/ui-spec`. Import React types from `react`.
   - JSDoc on `RegistryEntry` and every exported function.
2. Create packages/ui-renderer/src/registry.test.ts:
   - Register a mock spec (name "Button", props = z.object({ label: z.string() })) with a stand-in
     component; `lookup("Button")` returns the entry; `lookup("Nope")` throws.
   - `validate("Button", { label: "Save" })` returns `{ label: "Save" }`; `validate("Button", { label: 123 })`
     throws (Zod parse failure).
   - Re-registering "Button" with a new component overwrites: `lookup` returns the new component.
   - `clearRegistry()` empties the map: subsequent `lookup("Button")` throws; `getRegistry().size === 0`.
   - Use `beforeEach(() => clearRegistry())` so tests are isolated.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification (the `React.ComponentType<any>` in RegistryEntry is
  the justified exception — the registry is component-agnostic).
- Use Zod's `.safeParse` or `.parse` from the spec.props schema for validation.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-renderer)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-renderer` (registry.ts + registry.test.ts typecheck).
- `pnpm vitest run` for `@starter/ui-renderer` passes:
  - `register` stores an entry; `lookup` returns it.
  - `lookup` of an unknown name throws.
  - `validate` returns parsed props for valid input; throws for invalid input (Zod failure).
  - Re-registering the same name overwrites the prior entry.
  - `clearRegistry()` empties the map; `getRegistry()` reflects the cleared state.
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Done criteria

- `registry.ts` exists with the five exported functions + `RegistryEntry` type, all JSDoc'd.
- `registry.test.ts` passes and covers register/lookup/validate/overwrite/clear/get.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `ComponentSpec` shape from Phase 02 may have deviated (e.g. `props` is a schema factory rather than a schema instance) — adapt `validate` to call the factory if needed and log.
- Zod error-message shape may differ across zod versions — adapt the error message construction and log.
- `React.ComponentType<any>` may trip the react-library ESLint preset's `no-explicit-any` — if so, use `React.ComponentType<Record<string, unknown>>` or an `unknown`-props generic and log.
