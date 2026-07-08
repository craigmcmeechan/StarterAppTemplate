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
 * Placeholder barrel for the 03.1 scaffold — real exports (`registry`,
 * `<SchemaUI>`, `render-node`, `handlers`) land in 03.2–03.6.
 */
export {};
