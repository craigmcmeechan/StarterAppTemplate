# Phase 09 — desktop · Substep 09.2 — `tauri.conf.json` + capabilities + frontend wiring (theme/registry/renderer parity)

**Status:** not started
**Depends on:** 09.1
**Scope package:** `apps/desktop`

## Goal

Flesh out `tauri.conf.json` (app identity, window, dev URL, build dist dir, bundle config) and the Tauri V2 **capabilities/permissions** for the sample commands the later substeps will expose, then wire the frontend to the shared UI library exactly as `apps/web` does: import `@starter/ui-core` and `@starter/ui-ribbon` (self-registration into the renderer registry), wrap the app in `ThemeProvider` from `@starter/theme`, and render a sample schema-driven screen via `<SchemaUI>` from `@starter/ui-renderer` using a `PageSpec` from `@starter/ui-spec`. Done means the desktop frontend is visually and structurally the **same** as `apps/web`'s wired state (07.2/07.3): the shared components render in the Tauri webview, theme switching works, and the scaffold's placeholder is replaced by a real `<SchemaUI>` render.

## Files

- `apps/desktop/src-tauri/tauri.conf.json` — finalise: `identifier`, `productName`, `version`, `build.frontendDist` (`../dist`), `build.devUrl` (Vite dev server URL from 09.1), `app.windows` (main window title/size), `bundle` (icon refs, targets default), and any `app.security` CSP Tauri V2 requires for the dev URL.
- `apps/desktop/src-tauri/capabilities/default.json` — expand the capability set: grant the main window permission to invoke the app's own commands (the sample commands defined in 09.3/09.4 — `greet`/`list_items`/`upsert_item` or whatever names 09.3 will use; if 09.3 hasn't landed yet, leave a clearly-marked TODO and the core:default set, then 09.3 will add the specific command permissions). Grant the SQL plugin permission if the Tauri SQL plugin is the chosen approach (09.4 decides — leave a TODO here and let 09.4 add it).
- `apps/desktop/package.json` — add workspace deps on `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-renderer`, `@starter/ui-spec` (mirror `apps/web`'s deps from 07.2).
- `apps/desktop/src/main.tsx` — import `@starter/ui-core` and `@starter/ui-ribbon` (side-effect: registry self-registration), wrap `<App />` in `ThemeProvider`, render `<SchemaUI>` with a sample `PageSpec` (or delegate the screen to `App.tsx`).
- `apps/desktop/src/App.tsx` — render a sample schema-driven screen via `<SchemaUI>` using a `PageSpec` (mirror `apps/web`'s 07.3 `schemaPageSpec` so the two apps render the same tree — this is the parity demonstration). JSDoc on `App`.
- `apps/desktop/src/pages/` — hold the sample `PageSpec` (TS) reused from `@starter/ui-spec` patterns (or inline in `App.tsx` if that's what `apps/web` does — match `apps/web`'s choice from 07.3).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (tauri.conf.json shape, capabilities/permissions, consuming the shared packages — the main.tsx import block, parity with apps/web)
- docs/architecture.md  (desktop frontend consumes the SAME UI packages as apps/web — @starter/theme, @starter/ui-core, @starter/ui-ribbon, @starter/ui-renderer, @starter/ui-spec; backend is Rust+SQLite, NOT apps/api)
- docs/repository-structure.md  (apps/desktop layout; apps/web layout for parity reference)
- docs/theming.md  (ThemeProvider + CSS-variable theming — works identically in the Tauri webview)
- docs/schema-driven-ui.md  (PageSpec + <SchemaUI>)
- docs/implementation-plan/phase-07-web/02-theme-and-registry-wiring.md and 03-schemaui-wiring.md  (THE parity reference — match apps/web's wiring)
- docs/implementation-plan/phase-09-desktop/02-tauri-config-and-frontend.md  (this substep)

Scope (do ONLY this):
1. Finalise apps/desktop/src-tauri/tauri.conf.json: identifier (e.g. "com.starter.desktop"), productName, version, build.frontendDist = "../dist", build.devUrl = the Vite dev server URL from 09.1, app.windows with one main window, bundle config with default targets + the scaffold's icons, and the app.security CSP Tauri V2 requires to load the dev URL (the scaffold's default CSP is fine for dev; do not lock down for production here — 09.6 can revisit if needed).
2. Expand apps/desktop/src-tauri/capabilities/default.json: the main window gets core:default plus permission to invoke the app's own sample commands. The command names are decided in 09.3 (e.g. "greet") and 09.4 (e.g. "list_items", "upsert_item") — if those substeps haven't landed, add the core:default set now and leave a clearly-commented TODO for 09.3/09.4 to add the specific command permissions. Grant the Tauri SQL plugin permission only if 09.4 has chosen the plugin route (leave a TODO otherwise). Do NOT over-permit — Tauri V2 capability hygiene matters.
3. Add workspace deps to apps/desktop/package.json: @starter/theme, @starter/ui-core, @starter/ui-ribbon, @starter/ui-renderer, @starter/ui-spec (workspace:*). Mirror apps/web's versions exactly. Run pnpm install.
4. Wire apps/desktop/src/main.tsx to match apps/web's 07.2 wiring: side-effect imports of @starter/ui-core and @starter/ui-ribbon (registry self-registration), wrap <App /> in ThemeProvider from @starter/theme. The main.tsx import block in docs/desktop-tauri.md is the reference.
5. Replace apps/desktop/src/App.tsx's placeholder with a schema-driven screen via <SchemaUI> from @starter/ui-renderer, using a PageSpec that mirrors apps/web's 07.3 sample (same tree — Button + Text or whatever 07.3 uses). This is the parity demonstration: the same PageSpec renders on both targets. JSDoc on App and any local types.
6. If apps/web colocates PageSpecs under src/pages/, mirror that here; if 07.3 inlines the spec in App.tsx, mirror that instead. Match apps/web's choice.

Conventions:
- JSDoc on all public frontend functions, types, and React component props (including App).
- Rust doc-comments where you touch Rust config (capabilities files are JSON — comments only if the parser allows).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Tauri V2 capability conventions: capabilities live in src-tauri/capabilities/, are JSON, and reference permissions by identifier. Do not use the V1 allowlist in tauri.conf.json.
- Do NOT add Rust commands here — 09.3 does. Do NOT add SQLite here — 09.4 does. Do NOT add invoke() wrappers here — 09.5 does. This substep is config + frontend wiring only.

When done, run and report results for:
- pnpm install
- pnpm --filter desktop typecheck
- pnpm --filter desktop lint
- pnpm --filter desktop format:check
- pnpm --filter desktop build  (or `pnpm --filter desktop exec vite build` if the build script is `tauri build`)
- cargo build  (from apps/desktop/src-tauri/ — the config change must not break the Rust build)
- pnpm --filter desktop exec tauri dev  (SMOKE — boot a native window, confirm the <SchemaUI> renders the same tree as apps/web and theme switching works, then kill it. Skip if headless and note it.)

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm install` succeeds; `@starter/*` workspace deps resolve.
- `pnpm --filter desktop typecheck` passes.
- `pnpm --filter desktop build` (or `vite build`) emits `apps/desktop/dist/`.
- `cargo build` (from `src-tauri/`) — the config/capabilities changes compile.
- `pnpm --filter desktop lint` and `pnpm --filter desktop format:check` clean.
- `tauri dev` smoke — native window shows the `<SchemaUI>` rendering the same tree as `apps/web`; theme switching works (or deferred to 09.6 if headless).
- Parity: the `PageSpec` rendered in `apps/desktop` matches `apps/web`'s 07.3 sample.

## Done criteria

- `tauri.conf.json` finalised with identity, window, dev URL, dist dir, bundle config.
- `capabilities/default.json` grants the main window the core:default set + has a clearly-commented TODO (or the specific command permissions if 09.3 has landed).
- Frontend wired identically to `apps/web` 07.2/07.3: `ThemeProvider` + registry self-imports + `<SchemaUI>` rendering a sample `PageSpec`.
- The same `PageSpec` renders on web and desktop (parity demonstrated).
- Frontend typecheck/lint/format:check green; `cargo build` green.
- No Node API / Postgres / `@starter/database` imports.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- Tauri V2's required CSP / `app.security` shape for the dev URL differs from the scaffold default — follow the installed version's requirements and log.
- `apps/web`'s 07.3 `PageSpec` is more complex than a simple Button+Text (e.g. it already wires the Ribbon) — mirror whatever 07.3 actually ships and log the alignment.
- The Tauri SQL plugin's capability identifier differs from the documented one (09.4 will finalize) — leave the TODO and let 09.4 add the exact permission.
- Capability files require a specific `remote`/`local` scope syntax the docs don't show — follow the installed Tauri V2 docs and log.
