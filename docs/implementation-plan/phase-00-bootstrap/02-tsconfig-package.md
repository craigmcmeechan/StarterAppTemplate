# Phase 00 — Bootstrap · Substep 00.2 — `@starter/tsconfig` package

**Status:** not started
**Depends on:** 00.1
**Scope package:** `@starter/tsconfig`

## Goal

Create the `@starter/tsconfig` package holding shared TypeScript config bases consumed by every workspace via `extends`. Bases: `base.json`, `web.json` (Vite + React), `node.json` (`apps/api`, `packages/database`), `react-library.json` (`packages/ui-*`), `tauri.json` (desktop frontend additions). This lets all later packages share strict compiler options from one place.

## Files

- `packages/tsconfig/package.json` — `name: "@starter/tsconfig"`, `private: true`, exports map for each base JSON.
- `packages/tsconfig/base.json` — strict compiler options (`strict`, `esModuleInterop`, `moduleResolution: bundler`, `skipLibCheck`, `forceConsistentCasingInFileNames`, `resolveJsonModule`, `isolatedModules`, target/module sensible defaults).
- `packages/tsconfig/web.json` — extends `./base.json`; lib DOM/DOM.Iterable; jsx `react-jsx`.
- `packages/tsconfig/node.json` — extends `./base.json`; lib ES2022; types `node`.
- `packages/tsconfig/react-library.json` — extends `./web.json`; declaration true, composite for package builds.
- `packages/tsconfig/tauri.json` — extends `./web.json`; adds `types` for `@tauri-apps/api`.
- `packages/tsconfig/tsconfig.json` — package's own config (extends base, includes nothing/empty).

## Sub-agent prompt

```
You are creating the shared TypeScript config package for a Turborepo + pnpm monorepo.

Read first:
- docs/repository-structure.md  (packages/tsconfig section: bases list)
- docs/tech-stack.md  (TypeScript locked)

Scope (do ONLY this):
1. Create packages/tsconfig/package.json: name "@starter/tsconfig", private true, version "0.0.0",
   "exports" mapping "./base", "./web", "./node", "./react-library", "./tauri" to their JSON files.
2. Create the five base JSONs as specified in this substep's Files section. base.json is strict;
   each specific base extends ./base.json and adds the documented lib/types/jsx.
3. Create packages/tsconfig/tsconfig.json extending ./base.json (include []).

Conventions:
- Use valid tsconfig JSON (comments allowed in tsconfig). No JSDoc (config).

When done, run and report:
- pnpm install
- pnpm -r typecheck  (tsconfig package should parse)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` succeeds (workspace picks up `@starter/tsconfig`).
- Each base JSON parses: `pnpm exec tsc --noEmit -p packages/tsconfig/tsconfig.json`.
- `node -e "require('./packages/tsconfig/base.json')"` parses each base (allowing JSON with comments — use `jsonc-parser` or `tsc --showConfig` to validate).

## Done criteria

- Six files exist; bases extend `./base.json` as specified.
- `tsc --showConfig -p packages/tsconfig/tsconfig.json` prints a merged config without error.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- `moduleResolution: bundler` requires a TS version incompatible with another tool — fall back to `node16` and log.
- `tauri.json` types need a Tauri package not yet present — keep it forward-looking and note it.
