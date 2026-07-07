# Phase 07 — web · Substep 07.6 — Build + Playwright e2e smoke + turbo wiring

**Status:** not started
**Depends on:** 07.5
**Scope package:** `apps/web`

## Goal

Make `pnpm --filter web build` produce `apps/web/dist/` and add a Playwright e2e smoke test that boots the built app and asserts (a) the app loads, (b) the home (TSX) page renders, and (c) the schema-driven page renders its `PageSpec`-composed tree after navigating. Wire `web:build` and `web:e2e` into `turbo.json` so Turbo orchestrates them with the right dependencies. This closes Phase 07: the SPA builds, the e2e smoke is green, and the task pipeline knows about it.

## Files

- `apps/web/package.json` — add `e2e` script (`playwright test`) and devDeps `@playwright/test`. Ensure `build` script produces `dist/`.
- `apps/web/playwright.config.ts` — `baseURL` from `VITE_API_URL`/a fixed port, `webServer` config that runs `pnpm preview` (or `vite preview`) against the built `dist/` and waits for the port. Projects/browsers: chromium only (smoke).
- `apps/web/e2e/smoke.spec.ts` — Playwright test: visit `/`, assert HomePage content is visible; click the `/schema` nav link, assert the schema-driven page renders the expected `PageSpec` content (the Button label / Text value from 07.3's `schemaPageSpec`).
- `apps/web/.gitignore` — ensure `playwright-report/`, `test-results/`, and `dist/` are ignored (extend the root `.gitignore` if needed — do not duplicate root entries).
- `turbo.json` — add/extend tasks: `web:build` (or the generic `build` task already covers `apps/web` — confirm), `web:e2e` with `dependsOn: ["web:build"]` (and `^build` for upstream package builds), `outputs` for `dist/**`, cache config. Add `e2e` to the pipeline so `pnpm --filter web e2e` runs through Turbo.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/architecture.md  (Turborepo pipeline: build/dev/lint/test/typecheck; apps/web build)
- docs/tech-stack.md  (Playwright for e2e)
- docs/repository-structure.md  (apps/web layout; turbo.json tasks)
- docs/implementation-plan/phase-07-web/06-build-e2e.md  (this substep)

Scope (do ONLY this):
1. Ensure apps/web/package.json's `build` script emits dist/ (it should from 07.1; verify). Add an `e2e` script: "playwright test". Add @playwright/test to devDependencies (use the version consistent with the repo if Playwright appears elsewhere; otherwise latest stable). Run pnpm install.
2. Create apps/web/playwright.config.ts:
   - testDir: ./e2e
   - webServer: { command: 'pnpm preview', url: '<fixed port>', reuseExistingServer: !process.env.CI, timeout: 30000 } — use `vite preview`'s default (4173) or a fixed port you set in the preview script. The webServer runs against the built dist/ (so e2e depends on build having run).
   - projects: [chromium] only (smoke).
   - baseURL: the webServer url.
3. Create apps/web/e2e/smoke.spec.ts:
   - test('app boots and home page renders', ...): visit '/', assert HomePage content is visible.
   - test('schema-driven page renders', ...): visit '/', click the /schema nav link, assert the schema-driven page's expected content (the Button label / Text value from 07.3's schemaPageSpec) appears.
4. Update turbo.json: ensure `build` covers apps/web (outputs dist/**). Add an `e2e` task (or `web:e2e`) with dependsOn ["build"] (and the upstream ^build where appropriate) so e2e runs only after a successful build. Do NOT cache e2e (it's a verification task) — set `cache: false` for the e2e task.
5. Make sure apps/web/.gitignore (or root .gitignore) covers playwright-report/, test-results/, dist/. Extend root .gitignore if apps/web doesn't have its own.

Conventions:
- JSDoc on the Playwright config's purpose where useful (config files rarely need JSDoc — skip if not idiomatic).
- Playwright conventions: use the official config shape; do not hand-roll a server.
- TypeScript strict; no `any` without justification.
- Do NOT add unit tests here — this substep is build + e2e + turbo wiring only.

When done, run and report results for:
- pnpm install  (picks up @playwright/test)
- pnpm --filter web build  (must emit dist/)
- pnpm exec playwright install --with-deps chromium  (only if the runner image lacks browsers — note if this is skipped because browsers are already present)
- pnpm --filter web e2e  (Playwright smoke — must pass)
- pnpm -r typecheck
- pnpm --filter web lint
- pnpm --filter web format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm --filter web build` — produces `apps/web/dist/` with no errors.
- `pnpm --filter web e2e` — Playwright smoke passes both tests (home renders, schema-driven page renders after navigation).
- `pnpm -r typecheck` passes.
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.
- `turbo.json` includes the `e2e` task wired to depend on `build`; `pnpm turbo run e2e --filter=web` invokes the pipeline correctly.

## Done criteria

- `apps/web/dist/` is produced by `pnpm --filter web build`.
- `playwright.config.ts` + `e2e/smoke.spec.ts` exist; the smoke suite is green.
- `turbo.json` has the `e2e` task with `dependsOn: ["build"]` and `cache: false`.
- `playwright-report/`, `test-results/`, `dist/` are gitignored.
- typecheck/lint/format:check clean.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- Playwright browsers not installed in the CI/dev environment — `playwright install --with-deps` is required; note if the runner already has them.
- `vite preview`'s default port (4173) conflicts with another service — pick a fixed port and set it in both the `preview` script and `playwright.config.ts`.
- The 07.4 API client hits a real `apps/api` that isn't running during e2e — make the HomePage's health call degrade gracefully (render an error/loading state) so the e2e smoke doesn't depend on `apps/api` being up. Log if you had to add a guard.
- Turbo's task naming convention requires `web:build`/`web:e2e` rather than generic `build`/`e2e` — follow whatever the existing `turbo.json` uses (Phase 00.5) and log the alignment.
