# Phase 06 — storybook · Substep 06.5 — Boot smoke + static build + turbo wiring

**Status:** not started
**Depends on:** 06.4
**Scope package:** `@starter/storybook`

## Goal

Run the end-to-end Storybook smoke: `pnpm --filter @starter/storybook storybook` boots the live catalog without errors and discovers **every** `*.stories.tsx` from `@starter/ui-core` and `@starter/ui-ribbon` (no missing-story warnings); the theme-switcher toggles `data-theme` between `light`/`dark`/(custom); and the spec-derived docs page renders for a sample component. Then run `pnpm --filter @starter/storybook build-storybook` and confirm it produces `packages/storybook/storybook-static/` (with an `index.html`). Finally, wire the `build-storybook` task into `turbo.json` (outputs `storybook-static/**`, cached) and leave a note for Phase 10 (CI) to remove the `continue-on-error` gate once Storybook is stable in CI. Done = Phase 06's phase test plan is green: the catalog boots, all stories are discovered, the static build succeeds, the theme switcher works, lint/format/typecheck pass.

## Files

- `turbo.json` — add (or confirm) the `build-storybook` task: cached, `outputs: ["packages/storybook/storybook-static/**"]` (or `storybook-static/**` relative to the package); dependsOn as appropriate (e.g. on any `^build` of `@starter/ui-core` / `@starter/ui-ribbon` / `@starter/theme` so stories have built CSS to consume — verify whether the UI packages need to build before Storybook; if stories import source directly via Vite, no build dep is needed). Add (or confirm) the `storybook` task as long-running and NOT cached (`cache: false`, `persistent: true`).
- `packages/storybook/package.json` — no change expected (scripts already added in 06.1); only edit if the boot/build revealed a missing script flag.
- (Documentation note, not a file) `PLANVARIATIONS.md` / `CHANGELOG.md` — if 06.5 surfaces deviations (e.g. a UI package needs to build before Storybook), log them per the orchestrator loop.
- (Cross-phase note) Leave a note for Phase 10 (CI) in this substep's report: once `build-storybook` runs in CI, remove the `continue-on-error` / allow-failure gate on the Storybook job so a regression fails CI. Do NOT edit Phase 10 plan files from this substep — report the note to the orchestrator.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/storybook.md  (Running it section: pnpm storybook / pnpm build-storybook; turbo.json declares
  storybook (long-running, not cached) and build-storybook (cached))
- docs/repository-structure.md  (turbo.json pipeline includes storybook + build-storybook)
- docs/implementation-plan/phase-06-storybook/05-run-and-build.md  (this substep)

Scope (do ONLY this):
1. Boot smoke: run `pnpm --filter @starter/storybook storybook` (background or with a timeout).
   Confirm:
   - It boots without errors and serves on port 6006.
   - The sidebar lists EVERY component from @starter/ui-core AND @starter/ui-ribbon — no
     "No stories loaded" / missing-story warnings in the boot output.
   - The theme-switcher toolbar glyph toggles data-theme on the root element between light/dark
     (and any custom themes); a sample story restyles when toggled.
   - The custom docs page (06.4) renders for a sample ui-core component (e.g. Button) with
     spec-derived props/slots/events/defaults/themeKeys tables.
   Then stop the process.
2. Static build: run `pnpm --filter @starter/storybook build-storybook`. Confirm it produces
   packages/storybook/storybook-static/ containing index.html and the built assets.
3. Wire turbo.json:
   - `build-storybook` task: cached, outputs ["packages/storybook/storybook-static/**"] (or the
     package-relative form turbo expects). Add dependsOn only if a ^build dep is needed (verify:
     if Storybook imports ui-core/ui-ribbon source directly via Vite, no build dep is needed;
     if it consumes their dist/, add dependsOn: ["^build"]).
   - `storybook` task: persistent true, cache false (long-running dev server).
   - Match the existing turbo.json style from Phase 00.5.
4. Run the Phase 06 phase test plan (from the phase README) and confirm green:
   - pnpm install / -r typecheck / lint / format:check.
   - The boot + build smokes above.
5. Note for Phase 10 (CI): in your report, state that once `build-storybook` runs in CI, the
   `continue-on-error` / allow-failure gate on the Storybook job should be removed so a
   regression fails CI. Do NOT edit Phase 10 plan files — just report the note.

Conventions:
- Do NOT change Storybook config (main.ts/preview.tsx/CustomDocsPage) in this substep unless a
  smoke failure forces it; if you must, log a PLANVARIATION.
- JSDoc on any new TS (none expected here — this is wiring + smoke).

When done, run and report results for:
- pnpm --filter @starter/storybook storybook (boot smoke — summarise: boots yes/no, stories
  discovered count from ui-core and ui-ribbon, theme switcher works yes/no, docs page renders yes/no)
- pnpm --filter @starter/storybook build-storybook (succeeds yes/no, storybook-static/ exists yes/no)
- pnpm -r typecheck / pnpm lint / pnpm format:check
- turbo.json diff (the build-storybook + storybook task entries)

Do NOT commit. Return: a bullet diff summary (files changed — likely just turbo.json), test
results, the Phase-10 CI note, and any deviation from the plan with a one-line reason. If you
deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/storybook storybook` boots on port 6006 without errors.
- **Story discovery:** the boot output / sidebar shows every `*.stories.tsx` from `@starter/ui-core` and `@starter/ui-ribbon` — no missing-story warnings; the count of stories in the sidebar matches the count of `*.stories.tsx` files under `packages/ui-core/src/` and `packages/ui-ribbon/src/`.
- **Theme switcher:** toggling the toolbar glyph flips `data-theme` between `light` and `dark` (and custom, if registered); a sample story restyles via the token swap.
- **Spec-derived docs:** opening a sample `ui-core` component's Docs tab renders the `CustomDocsPage` with props/slots/events/defaults/themeKeys tables populated from that component's `ComponentSpec`.
- `pnpm --filter @starter/storybook build-storybook` succeeds and `packages/storybook/storybook-static/index.html` exists.
- `turbo.json` has a cached `build-storybook` task with `outputs: ["packages/storybook/storybook-static/**"]` and a persistent, non-cached `storybook` task.
- `pnpm -r typecheck`, `pnpm lint`, `pnpm format:check` all green.
- Report includes the Phase-10 CI note (remove `continue-on-error` from the Storybook job once this phase lands).

## Done criteria

- Boot smoke green: catalog boots, all ui-core + ui-ribbon stories discovered, theme switcher toggles `data-theme`, docs page renders for a sample component.
- Static build green: `storybook-static/` produced with `index.html`.
- `turbo.json` wired: `build-storybook` cached with the right outputs; `storybook` persistent + non-cached.
- `pnpm -r typecheck` / `pnpm lint` / `pnpm format:check` green.
- Phase 06 phase test plan (from `phase-06-storybook/README.md`) fully green.
- Phase-10 CI note (remove `continue-on-error` on the Storybook job) included in the report for the orchestrator.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- A UI package's stories fail to render because they import `dist/` CSS that doesn't exist until the package builds — add `dependsOn: ["^build"]` to `build-storybook` in turbo.json (and to `storybook` if needed) and log; alternatively, point Storybook's Vite at the packages' source and log.
- `build-storybook` exceeds CI memory/time and needs `--disable-telemetry` / a timeout flag — add it and log.
- The `turbo.json` `outputs` path needs to be package-relative (`storybook-static/**`) rather than repo-relative (`packages/storybook/storybook-static/**`) — use the form Turbo 2.x expects and log.
- A `*.stories.tsx` from Phase 04/05 is broken or missing (Phase 04/05 not fully done) — log a PLANVARIATION and scope the discovery assertion to the stories that exist; do NOT author UI-package stories from this substep.
- `continue-on-error` is already not set on the CI Storybook job (Phase 10 not yet scaffolded, or scaffolded without it) — note it as a no-op for Phase 10 and proceed.
