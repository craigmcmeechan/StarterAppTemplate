/**
 * @file Declarative event-handler resolution for `@starter/ui-renderer`.
 *
 * Turns a `PageSpec` node's `on` event map (event name → a declarative handler
 * descriptor such as `{ type: 'navigate', to: '/x' }` or
 * `{ type: 'emit', event: 'save', payload?: unknown }`) into actual React
 * event-handler callbacks, resolved against an app-supplied handler map. This
 * keeps a `PageSpec` data-only — no functions in the JSON — so specs stay
 * JSON-serialisable (stored, versioned, A/B tested, rendered identically on
 * web and Tauri). See `docs/schema-driven-ui.md` "Data binding & events (v1)".
 *
 * v1 supports two handler types: `navigate` and `emit`. Unknown types throw
 * in dev. The resolved callbacks are ready to spread onto the rendered
 * component via the `handlers` seam on `renderNode` (03.3) / `<SchemaUI>` (03.5).
 *
 * HEADLESS INVARIANT: imports only `@starter/ui-spec` and `react`. No
 * `@starter/ui-core` / `@starter/ui-ribbon`.
 */

import type { EventHandler } from '@starter/ui-spec';
import type { SyntheticEvent } from 'react';

/**
 * The app-supplied context the renderer passes to `resolveEventHandlers`.
 * Contains the handler implementations (`navigate`, `emit`) and an optional
 * opaque `data` bag for v1 app data (richer data binding is roadmap — see
 * `docs/schema-driven-ui.md`).
 *
 * Self-referential: each handler implementation receives the same
 * `HandlerContext` as its last argument so it can chain further actions or read
 * app data. Declared as an `interface` so the self-reference resolves.
 */
export interface HandlerContext {
  /** The app-supplied handler implementations for the v1 declarative types. */
  handlers: {
    /** Navigate to a route. `(to, ctx)` — `to` is the route string. */
    navigate: (to: string, ctx: HandlerContext) => void;
    /** Emit an app event. `(event, payload, ctx)` — `payload` is open. */
    emit: (event: string, payload: unknown, ctx: HandlerContext) => void;
  };
  /** Opaque app-data bag (v1). Not interpreted by the renderer. */
  data?: Record<string, unknown>;
}

/**
 * A `navigate` handler descriptor: `{ type: 'navigate', to: string }`.
 * Narrowing interface for the `type === 'navigate'` branch. The `to` field is
 * a passthrough extra on {@link EventHandler} (the schema validates only
 * `type`; extras are open), so it is cast here to a concrete `string`.
 */
interface NavigateHandler extends EventHandler {
  type: 'navigate';
  to: string;
}

/**
 * An `emit` handler descriptor: `{ type: 'emit', event: string, payload? }`.
 * Narrowing interface for the `type === 'emit'` branch.
 */
interface EmitHandler extends EventHandler {
  type: 'emit';
  event: string;
  payload?: unknown;
}

/**
 * Resolves a `PageSpec` node's `on` event map into concrete React event-handler
 * callbacks.
 *
 * For each `eventName` → `handler` entry in `onMap`:
 * - `handler.type === 'navigate'` → a callback that calls
 *   `context.handlers.navigate(handler.to, context)`.
 * - `handler.type === 'emit'` → a callback that calls
 *   `context.handlers.emit(handler.event, handler.payload, context)`.
 * - any other `type` → throws `Unknown event handler type "<type>" on event
 *   "<eventName>"` (dev-fail loud).
 *
 * If `context.handlers.<type>` is missing (e.g. the app did not supply a
 * `navigate` implementation), throws with a clear message naming the handler
 * type. Both throws happen at **resolution time** (when this function is
 * called), not when the returned callback is invoked — so misconfigured specs
 * fail before the component renders.
 *
 * The returned callbacks accept an optional `React.SyntheticEvent` (the
 * browser event) but v1 ignores it in the `navigate`/`emit` calls — keeping
 * the handler signatures simple. The event arg is accepted so the returned
 * map is directly spreadable onto a React component's `on*` props.
 *
 * **No functions in the JSON:** `onMap` is plain data (the `EventHandler`
 * descriptors are objects with a `type` + extras); the app's handler
 * implementations live in `context.handlers`, not in the spec. This keeps
 * `PageSpec` JSON-serialisable.
 *
 * @param onMap - The `PageSpec` node's `on` map (event name → declarative
 *   handler descriptor).
 * @param context - The app-supplied handler implementations + optional data.
 * @returns A map of `eventName` → React event-handler callback, ready to
 *   spread onto the rendered component.
 * @throws {Error} If a handler `type` is not `navigate` or `emit`, or if the
 *   matching `context.handlers.<type>` is missing/not a function.
 */
export function resolveEventHandlers(
  onMap: Record<string, EventHandler>,
  context: HandlerContext,
): Record<string, (event?: SyntheticEvent) => void> {
  const resolved: Record<string, (event?: SyntheticEvent) => void> = {};
  for (const [eventName, handler] of Object.entries(onMap)) {
    resolved[eventName] = resolveOne(eventName, handler, context);
  }
  return resolved;
}

/**
 * Resolves a single event handler. Module-private.
 *
 * Branches on `handler.type`; casts to the matching narrowing interface to
 * read the passthrough extras (`to` / `event` / `payload`). The cast is safe
 * because the `type` field was just discriminated.
 */
function resolveOne(
  eventName: string,
  handler: EventHandler,
  context: HandlerContext,
): (event?: SyntheticEvent) => void {
  switch (handler.type) {
    case 'navigate': {
      const { navigate } = context.handlers;
      if (typeof navigate !== 'function') {
        throw new Error(`Missing "navigate" handler in context for event "${eventName}"`);
      }
      const h = handler as NavigateHandler;
      return () => navigate(h.to, context);
    }
    case 'emit': {
      const { emit } = context.handlers;
      if (typeof emit !== 'function') {
        throw new Error(`Missing "emit" handler in context for event "${eventName}"`);
      }
      const h = handler as EmitHandler;
      return () => emit(h.event, h.payload, context);
    }
    default:
      throw new Error(`Unknown event handler type "${handler.type}" on event "${eventName}"`);
  }
}
