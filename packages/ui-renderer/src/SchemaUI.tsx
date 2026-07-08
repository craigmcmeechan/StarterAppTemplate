/**
 * @file `<SchemaUI>` — the top-level renderer component for `@starter/ui-renderer`.
 *
 * Mounts a `PageSpec` tree: resolves the root node's declarative `on` handlers
 * (via `resolveEventHandlers` from 03.4) against an app-supplied
 * {@link HandlerContext}, then calls `renderNode` (from 03.3) to produce the
 * React tree. Rendering is wrapped in a `RendererErrorBoundary` so validation
 * failures (unknown component, invalid props) and handler-resolution errors
 * surface as a controlled fallback rather than crashing the app.
 *
 * HEADLESS INVARIANT: imports only `@starter/ui-spec`, `react`, `./registry`,
 * `./render-node`, `./handlers`. No `@starter/ui-core` / `@starter/ui-ribbon`.
 */

import type { PageSpec } from '@starter/ui-spec';
import { Component, type ErrorInfo, type ReactElement, type ReactNode } from 'react';
import { renderNode } from './render-node';
import { resolveEventHandlers, type HandlerContext } from './handlers';
import type { RegistryEntry } from './registry';

/**
 * Whether to render the dev-mode error fallback (the `<div role="alert"
 * data-renderer-error>` with the error message) vs. a minimal production
 * fallback (`null`).
 *
 * Checks Vite's `import.meta.env.DEV` first (true in `vite dev`, false in
 * `vite build`), then falls back to `process.env.NODE_ENV` for non-Vite
 * runtimes (Vitest sets it to `'test'`). Both are accessed via casts to avoid
 * needing `@types/node` or Vite env types in this DOM-lib tsconfig.
 */
const isDevMode = (() => {
  const meta = import.meta as unknown as { env?: { DEV?: boolean } };
  if (meta.env?.DEV) return true;
  const g = globalThis as unknown as { process?: { env?: { NODE_ENV?: string } } };
  const nodeEnv = g.process?.env?.NODE_ENV;
  return nodeEnv !== undefined && nodeEnv !== 'production';
})();

/**
 * A no-op {@link HandlerContext} used when the `context` prop is omitted. The
 * `navigate`/`emit` handlers silently do nothing — apps that use `node.on`
 * should supply a real context. This default keeps `<SchemaUI>` usable without
 * any handler wiring (specs without `on` never touch it).
 */
const defaultContext: HandlerContext = {
  handlers: {
    navigate: () => {},
    emit: () => {},
  },
};

/**
 * The shape of an optional registry override passed to {@link SchemaUI}. v1
 * uses the module-level registry from `./registry` by default; this override
 * only affects root-level pre-validation (the recursion in `renderNode` still
 * uses the module-level registry).
 */
type RegistryOverride = {
  lookup: (name: string) => RegistryEntry;
  validate: (name: string, props: Record<string, unknown>) => Record<string, unknown>;
};

/**
 * Props for {@link SchemaUI}.
 *
 * @property spec - The root `PageSpec` node describing the screen to render.
 * @property registry - Optional override of the registry's `lookup`/`validate`
 *   used for **root-level pre-validation** before `renderNode` runs. When
 *   omitted, the module-level registry from `./registry` is used (the default
 *   path). v1 limitation: `renderNode` recurses through the module-level
 *   registry, so a custom `registry` only affects the root pre-check — full
 *   registry injection through the recursion is a future concern.
 * @property context - Optional app-supplied handler context for resolving
 *   `spec.on`. When omitted, a no-op context is used.
 */
export interface SchemaUIProps {
  /** The root `PageSpec` node describing the screen to render. */
  spec: PageSpec;
  /**
   * Optional registry override. When provided, its `lookup`/`validate` are
   * called for the root node before rendering (errors surface via the
   * boundary). `renderNode` still recurses through the module-level registry.
   */
  registry?: RegistryOverride;
  /** Optional app-supplied handler context for resolving `spec.on`. */
  context?: HandlerContext;
}

/**
 * Renders a `PageSpec` tree into React.
 *
 * Resolves the root node's `on` map via {@link resolveEventHandlers} (using
 * `context` or a no-op default), then calls {@link renderNode} to produce the
 * React tree. The whole render is wrapped in a {@link RendererErrorBoundary}
 * so errors thrown during validation (unknown component, invalid props) or
 * handler resolution surface as a controlled fallback instead of crashing:
 * - **dev** → `<div role="alert" data-renderer-error>{message}</div>` (the
 *   error message is shown so developers can diagnose the bad spec).
 * - **production** → `null` (a minimal fallback; the app's own error UI or
 *   the caller's boundary handles user-facing messaging).
 *
 * @example
 * ```tsx
 * <SchemaUI spec={pageSpec} context={appContext} />
 * ```
 */
export function SchemaUI({ spec, registry, context }: SchemaUIProps): ReactElement {
  return (
    <RendererErrorBoundary>
      <SchemaUITree spec={spec} registry={registry} context={context} />
    </RendererErrorBoundary>
  );
}

/**
 * Internal tree renderer — runs inside the {@link RendererErrorBoundary} so
 * that throws from `resolveEventHandlers`, `registry.lookup`/`validate`, or
 * `renderNode` are caught and surfaced via the fallback.
 */
function SchemaUITree({ spec, registry, context }: SchemaUIProps): ReactElement {
  const ctx = context ?? defaultContext;
  // Resolve the root node's declarative `on` handlers against the context.
  // Throws (caught by the boundary) on unknown handler type or missing
  // context handler.
  const resolvedHandlers = resolveEventHandlers(spec.on ?? {}, ctx);
  // Optional root pre-validation when a custom registry override is provided.
  // The module-level registry path is handled inside renderNode itself.
  if (registry) {
    registry.lookup(spec.component);
    registry.validate(spec.component, spec.props ?? {});
  }
  return renderNode(spec, resolvedHandlers);
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Internal React class error boundary that catches render/validation errors
 * from {@link SchemaUITree} and renders a fallback.
 *
 * In dev (`import.meta.env.DEV` or `NODE_ENV !== 'production'`), the fallback is
 * `<div role="alert" data-renderer-error>{message}</div>` so the error is
 * visible and queryable by tests. In production, the fallback is `null`.
 *
 * Does not auto-reset on spec changes (a known React ErrorBoundary
 * limitation); consumers can force a reset by changing the `key` on
 * `<SchemaUI>`.
 */
class RendererErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[SchemaUI] render error:', error.message, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      if (isDevMode) {
        return (
          <div role="alert" data-renderer-error>
            {this.state.error.message}
          </div>
        );
      }
      return null;
    }
    return this.props.children;
  }
}
