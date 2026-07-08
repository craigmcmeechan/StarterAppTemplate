/**
 * `@starter/ui-renderer` — public API barrel.
 *
 * HEADLESS INVARIANT: this package depends ONLY on `@starter/ui-spec` + React.
 * It must NOT import `@starter/ui-core` or `@starter/ui-ribbon`. The registry
 * is populated by those packages importing it (see
 * `docs/schema-driven-ui.md` and `docs/architecture.md`), which keeps the
 * renderer decoupled from any specific component set. `package.json`
 * `dependencies` contains only `@starter/ui-spec`; `peerDependencies` contains
 * only `react`/`react-dom`.
 *
 * Public surface:
 * - Registry: {@link register}, {@link lookup}, {@link validate},
 *   {@link clearRegistry}, {@link getRegistry}, {@link RegistryEntry}.
 * - Renderer: {@link renderNode} (the per-node recursive renderer).
 * - Handlers: {@link resolveEventHandlers}, {@link HandlerContext} (declarative
 *   event-handler resolution).
 * - Component: {@link SchemaUI}, {@link SchemaUIProps} (the top-level
 *   `<SchemaUI spec registry context />` component).
 */

export {
  clearRegistry,
  getRegistry,
  lookup,
  register,
  validate,
  type RegistryEntry,
} from './registry';

export { renderNode } from './render-node';

export { resolveEventHandlers, type HandlerContext } from './handlers';

export { SchemaUI, type SchemaUIProps } from './SchemaUI';
