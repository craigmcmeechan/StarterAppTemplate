# Phase 02 — ui-spec · Substep 02.4 — Spec versioning helpers

**Status:** not started
**Depends on:** 02.3
**Scope package:** `@starter/ui-spec`

## Goal

Implement spec versioning helpers in `packages/ui-spec/src/version.ts`. Per [docs/schema-driven-ui.md](../../schema-driven-ui.md), both `ComponentSpec` and `PageSpec` carry a `version`; when a component's props evolve it bumps its spec version and the renderer supports old and new versions side-by-side. This substep delivers: a `semver-ish` string validator (`major.minor`, e.g. `"1.0"`, `"2.3"`) used to tag spec format variants; a `SPEC_FORMAT_VERSION` constant (the current `ComponentSpec.version` default); and a `resolveSpecVersion(spec)` helper that normalises a spec's `version` field (accepting either a number or a `major.minor` string) to a comparable `{ major, minor }` shape and reports whether it matches the current format version. Tests assert: valid `major.minor` strings parse; invalid strings (extra patch segment, non-numeric) are rejected; `resolveSpecVersion` normalises numeric and string versions; the current format version is exposed.

## Files

- `packages/ui-spec/src/version.ts` — `specVersionSchema` (Zod: accepts `z.number().int().nonnegative()` OR the `semver-ish` string), `semverIshSchema` (Zod string matching `^\d+\.\d+$`), `SPEC_FORMAT_VERSION` constant (number, e.g. `1`), `resolveSpecVersion(spec)` function returning `{ major: number, minor: number, isCurrent: boolean }`, and exported types `SpecVersion`, `ResolvedSpecVersion`.
- `packages/ui-spec/src/__tests__/version.test.ts` — Vitest cases: `"1.0"` and `"2.3"` parse; `"1.0.0"`, `"v1"`, `"abc"` are rejected; numeric `version: 1` resolves to `{ major: 1, minor: 0, isCurrent: true }`; string `"2.0"` resolves to `{ major: 2, minor: 0, isCurrent: false }`; `SPEC_FORMAT_VERSION` is a positive integer.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/schema-driven-ui.md  (the "Spec versioning" section — breaking changes are additive; renderer
  normalises older specs forward)
- docs/repository-structure.md  (packages/ui-spec src/ layout: version.ts)
- docs/implementation-plan/phase-02-ui-spec/04-versioning.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-spec/src/version.ts:
   - `export const SPEC_FORMAT_VERSION = 1 as const;`  (the current ComponentSpec.version default).
   - `export const semverIshSchema = z.string().regex(/^\d+\.\d+$/, 'expected major.minor');`
   - `export const specVersionSchema = z.union([z.number().int().nonnegative(), semverIshSchema]);`
   - `export type SpecVersion = z.infer<typeof specVersionSchema>;`
   - `export interface ResolvedSpecVersion { major: number; minor: number; isCurrent: boolean; }`
   - `export function resolveSpecVersion(version: SpecVersion): ResolvedSpecVersion` that:
       - If `version` is a number, treats it as `major = version, minor = 0`.
       - If `version` is a string, splits on '.' into major/minor (both parsed to numbers).
       - Sets `isCurrent = (major === SPEC_FORMAT_VERSION)`. (Minor is informational for forward-compat.)
       - JSDoc the function and the v1 normalisation policy (numbers are legacy v1; strings are
         forward-looking major.minor tags).
   - Re-export `SPEC_FORMAT_VERSION`, `semverIshSchema`, `specVersionSchema`, `resolveSpecVersion`,
     `SpecVersion`, `ResolvedSpecVersion`.
2. Create packages/ui-spec/src/__tests__/version.test.ts with Vitest cases:
   - `semverIshSchema.parse('1.0')` and `.parse('2.3')` succeed.
   - `semverIshSchema.parse('1.0.0')`, `.parse('v1')`, `.parse('abc')` throw.
   - `resolveSpecVersion(1)` returns `{ major: 1, minor: 0, isCurrent: true }`.
   - `resolveSpecVersion('2.0')` returns `{ major: 2, minor: 0, isCurrent: false }`.
   - `resolveSpecVersion('1.5')` returns `{ major: 1, minor: 5, isCurrent: true }` (major matches
     SPEC_FORMAT_VERSION).
   - `SPEC_FORMAT_VERSION` is a positive integer (assert typeof === 'number' and >= 1).

Conventions:
- JSDoc on all public functions, types, constants, and exported schemas.
- Use `z.union` for `specVersionSchema`; do NOT use `z.any()`.
- TypeScript strict; no `any` without justification.
- The regex must be anchored (`^...$`) so trailing characters are rejected.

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
  - `"1.0"` and `"2.3"` parse via `semverIshSchema`.
  - `"1.0.0"`, `"v1"`, `"abc"` are rejected.
  - `resolveSpecVersion(1)` → `{ major: 1, minor: 0, isCurrent: true }`.
  - `resolveSpecVersion("2.0")` → `{ major: 2, minor: 0, isCurrent: false }`.
  - `resolveSpecVersion("1.5")` → `{ major: 1, minor: 5, isCurrent: true }`.
  - `SPEC_FORMAT_VERSION` is a positive integer.
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Done criteria

- `version.ts` exports `SPEC_FORMAT_VERSION`, `semverIshSchema`, `specVersionSchema`, `resolveSpecVersion`, `SpecVersion`, `ResolvedSpecVersion`.
- All listed test cases pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The versioning policy in docs/schema-driven-ui.md may evolve to full semver (`major.minor.patch`) — if the team prefers that, widen `semverIshSchema` to accept an optional patch and log.
- `z.union` error messages for the number/string union can be noisy — if so, use `z.custom` with a single `.refine` and log.
- `SPEC_FORMAT_VERSION` may need to be derived from a config or env rather than hardcoded — keep it a `const` for v1 and log if changed.
