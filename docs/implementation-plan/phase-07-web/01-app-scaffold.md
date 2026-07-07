# Phase 07 — web · Substep 07.1 — App scaffold

**Status:** not started
**Depends on:** 00.8
**Scope package:** `apps/web`

## Goal

Create the `apps/web` workspace as a Vite + React SPA adapted to the monorepo. This is the empty husk: `package.json` (private, name `web`), `vite.config.ts`, `tsconfig.json` extending `@starter/tsconfig/web.json`, `tsconfig.node.json`, the entry `index.html` + `src/main.tsx` + `src/App.tsx`, and an ESLint flat config extending `@starter/eslint-config/web`. No theme, no registry, no routing yet — just a "Vite + React" skeleton that builds and lints inside the pnpm workspace. Done means `pnpm --filter web dev` boots and `pnpm --filter web build` produces `dist/`.

## Files

- `apps/web/package.json` — `name: "web"`, `private: true`, scripts (`dev`, `build`, `preview`, `typecheck`, `lint`, `format:check`); devDeps `vite`, `@vitejs/plugin-react`, `react`, `react-dom`, `@types/react`, `@types/react-dom`; workspace deps on `@starter/tsconfig`, `@starter/eslint-config` (added now; UI/theme/renderer/types deps are added in later substeps).
- `apps/web/vite.config.ts` — Vite config with `@vitejs/plugin-react`; `resolve` stays default (pnpm handles workspace symlinks); no proxy yet.
- `apps/web/tsconfig.json` — extends `@starter/tsconfig/web.json`; `include: ["src"]`; `references` to package bases as needed.
- `apps/web/tsconfig.node.json` — for `vite.config.ts` itself (extends `@starter/tsconfig/node.json` or a Vite-appropriate base).
- `apps/web/eslint.config.mjs` — flat config importing `@starter/eslint-config/web`.
- `apps/web/index.html` — Vite entry; mounts `/src/main.tsx`.
- `apps/web/src/main.tsx` — `ReactDOM.createRoot` rendering `<App />` (strict mode). No theme/registry imports yet.
- `apps/web/src/App.tsx` — placeholder `<App>` returning a single "Hello" element.
- `apps/web/public/` — keep empty or add a single `vite.svg` placeholder.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (apps/web section: folder layout, deps list)
- docs/architecture.md  (apps/web is a Vite + React SPA — Next.js was DROPPED per ADR 0005; do NOT use Next.js)
- docs/tech-stack.md  (Vite, React)
- docs/implementation-plan/phase-07-web/01-app-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create apps/web as a Vite + React SPA workspace, adapted from the `react-ts` Vite template to the monorepo (NOT scaffoled via `npm create vite` — write the files directly so they match the repo conventions).
2. package.json: name "web", private true, version "0.0.0". Scripts: dev -> "vite", build -> "tsc -b && vite build" (or just "vite build" if tsc -b is wired via turbo typecheck — pick the simpler), preview -> "vite preview", typecheck -> "tsc --noEmit", lint -> "eslint .", format:check -> "prettier --check .". devDependencies: vite, @vitejs/plugin-react, react, react-dom, @types/react, @types/react-dom (use versions consistent with the rest of the repo — check packages/ui-core or packages/theme for the React version pin). Workspace dependencies (workspace:*): @starter/tsconfig, @starter/eslint-config. Do NOT add UI/theme/renderer/types deps yet — those land in later substeps.
3. vite.config.ts: import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; export default defineConfig({ plugins: [react()] }).
4. tsconfig.json: extends @starter/tsconfig/web.json; include ["src"]; compilerOptions.baseUrl/paths if needed for workspace imports (pnpm symlinks usually make this unnecessary — only add if imports fail).
5. tsconfig.node.json: for vite.config.ts (extends @starter/tsconfig/node.json if available, else a minimal config that types Node).
6. eslint.config.mjs: flat config that imports and spreads the web preset from @starter/eslint-config.
7. index.html: standard Vite entry with <div id="root"></div> and <script type="module" src="/src/main.tsx">.
8. src/main.tsx: ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>).
9. src/App.tsx: a minimal placeholder App component with JSDoc.
10. Create an empty apps/web/public/ directory (or a single placeholder favicon).

Conventions:
- JSDoc on all public functions, types, and React component props (including App).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Vite + React conventions: ESM, no default exports for components unless the template demands it; prefer named exports.

When done, run and report results for:
- pnpm install  (so the new workspace is picked up)
- pnpm -r typecheck
- pnpm --filter web lint
- pnpm --filter web format:check
- pnpm --filter web build  (must emit dist/)

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm install` succeeds with `apps/web` recognised as a workspace.
- `pnpm --filter web typecheck` — `tsc --noEmit` passes.
- `pnpm --filter web build` — produces `apps/web/dist/` (Vite build succeeds).
- `pnpm --filter web dev` — Vite dev server boots on its default port (smoke; orchestrator can kill it after confirming).
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.

## Done criteria

- All listed files exist with JSDoc on `App` and any other public surface.
- `pnpm --filter web build` emits `dist/`.
- typecheck/lint/format:check green.
- No `Next.js` anywhere in `apps/web`.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- The `react-ts` Vite template's `tsconfig.node.json` shape differs from `@starter/tsconfig/node.json`'s assumptions — adjust `include`/`references` and log if needed.
- React version pinned elsewhere in the repo forces a different `@types/react` version — align to the existing pin.
- `@starter/eslint-config/web` preset does not exist yet (Phase 00.3 incomplete) — fall back to a minimal local flat config and log a PLANVARIATION.
