/**
 * @file Component registry for `@starter/ui-renderer`.
 *
 * A module-level `Map` keyed by `spec.name` that pairs each registered
 * `ComponentSpec` (from `@starter/ui-spec`) with the React component it
 * resolves to. `ui-core` and `ui-ribbon` self-register their components on
 * import (see `docs/schema-driven-ui.md`); apps supply the populated registry
 * to `<SchemaUI>`. The registry validates nothing about React — it stores the
 * spec alongside the component type and, on `validate`, delegates prop
 * checking to the spec's Zod `props` schema.
 *
 * HEADLESS INVARIANT: imports only `@starter/ui-spec` + `react`. No
 * `@starter/ui-core` / `@starter/ui-ribbon`.
 */

import type { ComponentSpec } from '@starter/ui-spec';
import type { ComponentType } from 'react';

/**
 * A registry entry: a validated `ComponentSpec` paired with the React component
 * it resolves to.
 *
 * The registry is component-agnostic — it stores any React component type
 * regardless of its props' TS shape. `Component` is typed as
 * `ComponentType<Record<string, unknown>>` (the broadest props shape that
 * satisfies the "render whatever is registered" contract) rather than
 * `ComponentType<any>` to keep the `@typescript-eslint/no-explicit-any` lint
 * rule clean; the spec's `props` Zod schema is the source of truth for prop
 * validation, not the TS type here. See the 03.2 variation trigger.
 */
export interface RegistryEntry {
  spec: ComponentSpec;
  Component: ComponentType<Record<string, unknown>>;
}

/**
 * The module-level registry. `Map` keyed by `spec.name`. Populated by
 * `register`, read by `lookup`/`validate`, emptied by `clearRegistry`, and
 * exposed read-only-ish via `getRegistry`. Kept module-private; external code
 * reaches it through the accessors below.
 */
const registry = new Map<string, RegistryEntry>();

/**
 * Registers a component under its spec's `name`.
 *
 * Re-registering the same name **overwrites** the prior entry — duplicate
 * registration is not an error (apps may re-import a UI package during HMR or
 * tests). A `console.warn` is logged on duplicate to surface accidental
 * re-registration without breaking the overwrite contract.
 *
 * @param spec - The `ComponentSpec` describing the component (indexed by
 *   `spec.name`).
 * @param component - The React component to resolve when `lookup(name)` is
 *   called. Generic in `TProps` so callers pass components with their own
 *   props type (e.g. `ComponentType<{ label: string }>`); the registry widens
 *   internally to `ComponentType<Record<string, unknown>>` since it is
 *   component-agnostic.
 * @typeParam TProps - The component's own props type, inferred from
 *   `component`.
 */
export function register<TProps>(spec: ComponentSpec, component: ComponentType<TProps>): void {
  const name = spec.name;
  if (registry.has(name)) {
    console.warn(`[ui-renderer] Re-registering component "${name}" — overwriting prior entry.`);
  }
  registry.set(name, { spec, Component: component as ComponentType<Record<string, unknown>> });
}

/**
 * Looks up a registered component by name.
 *
 * @param name - The registry id (the spec's `name`).
 * @returns The {@link RegistryEntry} for that name.
 * @throws {Error} If no component is registered under `name`.
 */
export function lookup(name: string): RegistryEntry {
  const entry = registry.get(name);
  if (!entry) {
    throw new Error(`Unknown component "${name}" — did you forget to register it?`);
  }
  return entry;
}

/**
 * Validates `props` against the Zod `props` schema of the component registered
 * under `name`, returning the parsed (and default-filled) props.
 *
 * v1 is strict: invalid props throw a clear `Error` naming the component and
 * the Zod issues. Production-mode soft handling (drop invalid + apply
 * defaults) is a later substep's concern if needed — do not expect this to
 * swallow failures.
 *
 * @param name - The registry id whose spec's `props` schema validates `props`.
 * @param props - The raw props object to validate.
 * @returns The Zod-parsed props (with defaults applied by the schema).
 * @throws {Error} If `name` is unknown (re-thrown from {@link lookup}) or the
 *   props fail Zod validation.
 */
export function validate(name: string, props: Record<string, unknown>): Record<string, unknown> {
  const entry = lookup(name);
  const result = entry.spec.props.safeParse(props);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.') || '<root>'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid props for component "${name}": ${issues}`);
  }
  return result.data as Record<string, unknown>;
}

/**
 * Empties the registry. Primarily for test isolation so each case starts from
 * a clean map.
 */
export function clearRegistry(): void {
  registry.clear();
}

/**
 * Returns the underlying module-level registry `Map` for inspection. Callers
 * should treat it as read-only — mutate it via {@link register} /
 * {@link clearRegistry}.
 *
 * @returns The `Map<string, RegistryEntry>` backing this module.
 */
export function getRegistry(): Map<string, RegistryEntry> {
  return registry;
}
