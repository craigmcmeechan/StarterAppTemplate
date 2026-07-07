# Phase 03 — ui-renderer · Substep 03.4 — Declarative event-handler resolution

**Status:** not started
**Depends on:** 03.3
**Scope package:** `@starter/ui-renderer`

## Goal

Implement declarative event-handler resolution in `packages/ui-renderer/src/handlers.ts`: a `resolveEventHandlers(onMap, context)` function that turns a `PageSpec` node's `on` event map (event name → a declarative handler descriptor such as `{ type: 'navigate', to: '/x' }` or `{ type: 'emit', event: 'save', payload?: unknown }`) into actual React event-handler callbacks. The renderer resolves these against an app-supplied handler map (`context.handlers`: `{ navigate: (to, ctx) => void, emit: (event, payload, ctx) => void }`) so the `PageSpec` stays data — no functions in the JSON. v1 supports the two handler types documented in `docs/schema-driven-ui.md` (`navigate`, `emit`); unknown handler types throw in dev. The returned object is a `{ [eventName: string]: (event?: React.SyntheticEvent) => void }` map ready to spread onto the rendered component. Tests cover both handler types, unknown-type throws, and a missing-handler-in-context throw.

## Files

- `packages/ui-renderer/src/handlers.ts` — `EventHandler` type (from `@starter/ui-spec`), `HandlerContext` type (holds the app-supplied `handlers` map + any app data), `resolveEventHandlers(onMap, context)` function. JSDoc on every export.
- `packages/ui-renderer/src/handlers.test.ts` — Vitest tests for `navigate`, `emit`, unknown type, missing context handler, and the returned callback shape.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer src/ layout: handlers.ts)
- docs/schema-driven-ui.md  (Data binding & events v1: node.on maps event names to declarative handlers
  like { onClick: { type: 'navigate', to: '/x' } } or { onClick: { type: 'emit', event: 'save' } };
  resolved against an app-supplied handler map; specs stay JSON-serialisable — no functions in the JSON)
- docs/implementation-plan/phase-02-ui-spec/03-page-spec.md  (EventHandler shape on PageSpec.on)
- docs/implementation-plan/phase-03-ui-renderer/04-event-handlers.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-renderer/src/handlers.ts:
   - Import `EventHandler` type from `@starter/ui-spec` (if re-exported there). If the type is named
     differently, use the Phase 02 name and log.
   - Define and export `HandlerContext`:
     `{ handlers: { navigate: (to: string, ctx: HandlerContext) => void; emit: (event: string, payload: unknown, ctx: HandlerContext) => void }; data?: Record<string, unknown> }`.
     (The app supplies this; the renderer passes it through. `data` is an opaque app-data bag for v1;
     richer binding is roadmap.)
   - Define and export `resolveEventHandlers(onMap: Record<string, EventHandler>, context: HandlerContext):
     Record<string, (event?: React.SyntheticEvent) => void>`.
     For each `eventName` → `handler` in `onMap`:
       - If `handler.type === 'navigate'`: return a callback that calls `context.handlers.navigate(handler.to, context)`.
       - If `handler.type === 'emit'`: return a callback that calls `context.handlers.emit(handler.event, handler.payload, context)`.
       - Else: throw `Unknown event handler type "<type>" on event "<eventName>"` (dev).
     If a referenced `context.handlers.<type>` is missing, throw with a clear message naming the handler type.
     The returned callbacks accept the optional React `SyntheticEvent` (ignored / forwarded only if the
     handler signature wants it — keep v1 simple: ignore the event arg in the navigate/emit calls).
   - JSDoc on `HandlerContext` and `resolveEventHandlers`, including the v1 handler-type list and the
     "no functions in the JSON" invariant.
2. Create packages/ui-renderer/src/handlers.test.ts:
   - Build a mock `HandlerContext` with `navigate` (records its `to` arg) and `emit` (records
     `event` + `payload`) handlers.
   - `resolveEventHandlers({ onClick: { type: 'navigate', to: '/home' } }, ctx)` returns a map whose
     `onClick`, when called, invokes the navigate handler with `'/home'`.
   - `resolveEventHandlers({ onChange: { type: 'emit', event: 'save', payload: { a: 1 } } }, ctx)`:
     calling `onChange` invokes emit with `'save'` and `{ a: 1 }`.
   - `resolveEventHandlers({ onClick: { type: 'nope' } }, ctx)` throws (unknown handler type).
   - `resolveEventHandlers({ onClick: { type: 'navigate', to: '/x' } }, { handlers: {} } as any)` throws
     (missing `navigate` in context.handlers).
   - Multiple events in one `onMap` each resolve independently.

Conventions:
- JSDoc on all public functions and types.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification (the `as any` in the missing-handler test is a
  test-only justified exception).
- Keep the renderer HEADLESS: import only from `@starter/ui-spec` and `react`. No UI package imports.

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

- `pnpm -r typecheck` passes for `@starter/ui-renderer` (handlers.ts + test typecheck).
- `pnpm vitest run` for `@starter/ui-renderer` passes:
  - `navigate` handler type resolves to a callback that calls `context.handlers.navigate(to, ctx)`.
  - `emit` handler type resolves to a callback that calls `context.handlers.emit(event, payload, ctx)`.
  - Unknown handler type throws.
  - Missing handler in `context.handlers` throws.
  - Multiple events in one `onMap` resolve independently.
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Done criteria

- `handlers.ts` exists with `HandlerContext` and `resolveEventHandlers`, both JSDoc'd.
- `handlers.test.ts` passes and covers navigate, emit, unknown-type, missing-context-handler, and multi-event cases.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `EventHandler` shape from Phase 02 may have deviated (e.g. a discriminated union with more types, or `payload` named differently) — adapt the type imports and the `resolveEventHandlers` switch and log.
- Phase 02 may not export an `EventHandler` type under that name — define a local equivalent aligned with the `PageSpec.on` schema and log.
- The v1 handler set may need more than `navigate`/`emit` to be useful (e.g. `setState`, `toggle`) — add only what `docs/schema-driven-ui.md` v1 lists; if more are required, flag as a variation and keep the seam extensible.
- Passing the `React.SyntheticEvent` through to handlers may be required by tests — adapt the callback signature and log.
