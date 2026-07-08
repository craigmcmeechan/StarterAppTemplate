/**
 * @file Spec versioning helpers for `@starter/ui-spec`.
 *
 * Both `ComponentSpec` and `PageSpec` carry a `version`. When a component's
 * props evolve, it bumps its spec version and the renderer supports old and new
 * versions side-by-side (older `PageSpec`s keep working). Breaking changes are
 * additive: a v2 spec extends v1; the renderer normalises older specs forward.
 * See [docs/schema-driven-ui.md](../../docs/schema-driven-ui.md) "Spec versioning".
 *
 * v1 specs carry a bare integer (`version: 1`). Forward-looking specs may tag a
 * `major.minor` string (e.g. `"2.0"`). This module validates both shapes and
 * normalises either to a comparable `{ major, minor, isCurrent }`.
 */

import { z } from 'zod';

/**
 * The current `ComponentSpec.version` / `PageSpec` format version. v1 specs
 * carry `version: 1` (a number); this is the default applied by
 * `componentSpecSchema`. `resolveSpecVersion` reports `isCurrent` against this.
 */
export const SPEC_FORMAT_VERSION = 1 as const;

/**
 * A `major.minor` string (e.g. `"1.0"`, `"2.3"`). The regex is anchored so a
 * trailing patch segment (`"1.0.0"`), a leading `v` (`"v1"`), or non-numeric
 * input (`"abc"`) is rejected.
 */
export const semverIshSchema = z.string().regex(/^\d+\.\d+$/, 'expected major.minor');

/**
 * A spec version: either a legacy non-negative integer (v1, e.g. `1`) or a
 * forward-looking `major.minor` string. Use `z.union` (not `z.any()`) so both
 * shapes are validated and surfaced in errors.
 */
export const specVersionSchema = z.union([z.number().int().nonnegative(), semverIshSchema]);

/** Inferred type of {@link specVersionSchema}: a number or a `major.minor` string. */
export type SpecVersion = z.infer<typeof specVersionSchema>;

/** The normalised, comparable form of a spec version. */
export interface ResolvedSpecVersion {
  /** Major version (matches `SPEC_FORMAT_VERSION` for the current format). */
  major: number;
  /** Minor version (informational for forward-compat). */
  minor: number;
  /** `true` when `major === SPEC_FORMAT_VERSION`. */
  isCurrent: boolean;
}

/**
 * Normalises a spec's `version` field to a comparable
 * {@link ResolvedSpecVersion}.
 *
 * v1 normalisation policy: a **number** is treated as `major = version,
 * minor = 0` (legacy v1 specs carry a bare integer). A **`major.minor`
 * string** is split on `.` into its two numeric parts. `isCurrent` is
 * `major === SPEC_FORMAT_VERSION` — minor is informational for forward-compat,
 * so a higher minor within the current major is still "current".
 *
 * @param version - The spec `version` (a non-negative integer or `major.minor`
 *   string). Validate via {@link specVersionSchema} first if the input is
 *   untrusted; this helper performs no validation, only normalisation.
 */
export function resolveSpecVersion(version: SpecVersion): ResolvedSpecVersion {
  if (typeof version === 'number') {
    return { major: version, minor: 0, isCurrent: version === SPEC_FORMAT_VERSION };
  }
  const [majorStr, minorStr] = version.split('.');
  const major = Number(majorStr);
  const minor = Number(minorStr);
  return { major, minor, isCurrent: major === SPEC_FORMAT_VERSION };
}
