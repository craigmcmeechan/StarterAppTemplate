# Repository Structure

The concrete folder layout the template will be scaffolded into. This is the blueprint a future implementation step follows; it is consistent with [architecture.md](./architecture.md) and [tech-stack.md](./tech-stack.md). No code exists yet — this describes the intended structure.

## Top-level layout

```
StarterAppTemplate/
├── apps/
│   ├── web/                  # Vite + React web SPA
│   ├── desktop/              # Tauri V2 desktop app (Vite frontend + Rust backend)
│   └── api/                  # Node API (web backend: Hono/Fastify + Prisma/Drizzle + Postgres)
├── packages/
│   ├── theme/                # @starter/theme — design tokens + ThemeProvider
│   ├── ui-core/              # @starter/ui-core — generic atomic-design components
│   ├── ui-ribbon/            # @starter/ui-ribbon — Ribbon UI (OnlyOffice-style)
│   ├── ui-spec/              # @starter/ui-spec — ComponentSpec + PageSpec (Zod)
│   ├── ui-renderer/          # @starter/ui-renderer — registry + <SchemaUI>
│   ├── storybook/            # @starter/storybook — single Storybook catalog
│   ├── database/             # @starter/database — Prisma schema + client (web/api only)
│   ├── types/                # @starter/types — API DTOs (Zod)
│   ├── tsconfig/             # @starter/tsconfig — shared tsconfig bases
│   └── eslint-config/        # @starter/eslint-config — shared ESLint flat config
├── docs/                     # This documentation
├── .github/workflows/        # CI (GitHub Actions, Turbo remote cache)
├── .gitignore
├── .npmrc                    # pnpm hoisting policy
├── .nvmrc                    # Node.js version (20 LTS)
├── package.json              # Root: scripts delegate to turbo, shared devDeps
├── pnpm-workspace.yaml       # Workspace globs: apps/*, packages/*
├── turbo.json                # Task pipeline (build, dev, lint, test, typecheck, storybook, tauri)
└── tsconfig.json             # Root tsconfig (references package bases)
```

## `apps/web` — Vite + React web SPA

```
apps/web/
├── src/
│   ├── main.tsx             # mounts <App>, imports '@starter/ui-core'/'ui-ribbon' to populate registry
│   ├── App.tsx
│   ├── pages/              # PageSpec JSON/TS (or TSX screens)
│   └── lib/                # API client wrappers (typed via @starter/types)
├── public/
├── vite.config.ts
├── index.html
├── tsconfig.json           # extends @starter/tsconfig/web.json
├── eslint.config.mjs       # extends @starter/eslint-config
└── package.json           # deps: react, @starter/{theme,ui-core,ui-ribbon,ui-renderer,ui-spec,types}
```

Consumes `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-renderer`, `@starter/ui-spec`, `@starter/types`; calls `apps/api` over HTTP. Does **not** import `@starter/database`.

## `apps/desktop` — Tauri V2 desktop app

```
apps/desktop/
├── src/                     # Vite + React frontend (consumes UI lib + renderer + theme)
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/              # PageSpec JSON/TS
│   └── lib/                # Tauri invoke() wrappers
├── src-tauri/
│   ├── src/                # Rust: commands, state, error types, db module
│   ├── Cargo.toml          # Rust deps (tauri, tauri-plugin-sql, serde, ...)
│   ├── tauri.conf.json     # app identity, window, bundle, frontend devUrl
│   ├── capabilities/       # Tauri V2 capabilities/permissions
│   └── migrations/         # SQLite migrations
├── vite.config.ts
├── index.html
├── tsconfig.json           # extends @starter/tsconfig/web.json (+ tauri base as needed)
├── eslint.config.mjs       # extends @starter/eslint-config
└── package.json           # scripts: dev → tauri dev, build → tauri build
```

Consumes the same UI packages as `apps/web`; backend is Rust + SQLite (not `apps/api`). See [desktop-tauri.md](./desktop-tauri.md).

## `apps/api` — Node API (web backend)

```
apps/api/
├── src/
│   ├── index.ts            # server entrypoint (Hono/Fastify)
│   ├── routes/             # route handlers
│   ├── lib/                # app utilities
│   └── env.ts              # validated env (DATABASE_URL, PORT)
├── tsconfig.json          # extends @starter/tsconfig/node.json
├── eslint.config.mjs      # extends @starter/eslint-config
└── package.json          # deps: hono, @starter/database, @starter/types, zod
```

Consumes `@starter/database`, `@starter/types`. Web backend only. See [ADR 0003](./decisions/0003-backend-node-api-with-database.md).

## `packages/theme` — `@starter/theme`

```
packages/theme/src/
├── tokens.css             # design tokens (light/dark/custom) as CSS variables
├── base.css               # reset + base styles
├── theme-context.ts       # context + useTheme()
├── ThemeProvider.tsx
├── themes.ts              # theme registry (light, dark, custom)
└── index.ts               # barrel
```

See [theming.md](./theming.md).

## `packages/ui-core` — `@starter/ui-core`

```
packages/ui-core/
├── src/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   ├── templates/
│   └── index.ts          # imports every component folder, registers each spec, re-exports
├── tsconfig.json         # extends @starter/tsconfig/react-library.json
├── eslint.config.mjs
└── package.json         # deps: react, @starter/theme, @starter/ui-spec, @starter/ui-renderer
```

Each component lives in its own folder under its atomic level (see the pattern below). `src/index.ts` imports every component and calls `registry.register(spec)` for each, then re-exports.

### Per-component folder pattern

```
packages/ui-core/src/atoms/button/
├── index.ts            # barrel: exports Button, ButtonProps, buttonSpec
├── Button.tsx          # implementation
├── button.css          # styles via theme CSS variables
├── types.ts            # ButtonProps interface
├── Button.test.tsx     # Vitest + Testing Library tests
├── Button.stories.tsx  # Storybook CSF 3 stories
└── Button.spec.ts      # ComponentSpec (typed, Zod-validated) — source of truth
```

Atomic levels: `atoms/`, `molecules/`, `organisms/`, `templates/`. A component may only depend on components at its level or lower. See [ui-library.md](./ui-library.md).

## `packages/ui-ribbon` — `@starter/ui-ribbon`

Same structure as `ui-core` (atomic levels + per-component folders + `ComponentSpec`). The Ribbon is an organism composed of molecules/atoms from `ui-core`, modelled as a data-driven component.

```
packages/ui-ribbon/
├── src/
│   ├── atoms/          # ribbon-specific atoms not in ui-core
│   ├── molecules/
│   ├── organisms/
│   │   └── ribbon/      # the Ribbon organism + its spec (data-driven)
│   └── index.ts
└── package.json        # deps: react, @starter/{ui-core,theme,ui-spec,ui-renderer}
```

## `packages/ui-spec` — `@starter/ui-spec`

```
packages/ui-spec/src/
├── component-spec.ts    # Zod schema + types for ComponentSpec
├── page-spec.ts         # Zod schema + types for PageSpec (recursive)
├── version.ts           # spec versioning helpers
├── define-spec.ts       # defineComponentSpec() helper
└── index.ts
```

No React, no UI — pure schemas and types. Consumed by `ui-core`, `ui-ribbon`, `ui-renderer`, `storybook`. See [schema-driven-ui.md](./schema-driven-ui.md).

## `packages/ui-renderer` — `@starter/ui-renderer`

```
packages/ui-renderer/src/
├── registry.ts          # component registry (name -> ComponentSpec)
├── SchemaUI.tsx          # <SchemaUI spec={pageSpec} registry={...} />
├── render-node.ts        # node resolution + prop validation + slot composition
├── handlers.ts           # declarative event handler resolution
└── index.ts
```

Consumes only `@starter/ui-spec`. The registry is populated by `ui-core`/`ui-ribbon` importing it. See [schema-driven-ui.md](./schema-driven-ui.md).

## `packages/storybook` — `@starter/storybook`

```
packages/storybook/
├── .storybook/
│   ├── main.ts          # story globs (../../ui-core/src/**/*.stories.*, etc.) + addons
│   ├── preview.tsx      # ThemeProvider decorator + theme-switcher toolbar
│   └── manager.ts       # (optional) UI customisation
├── package.json        # deps: storybook, @storybook/*, @starter/{theme,ui-core,ui-ribbon,ui-spec}
└── tsconfig.json
```

Single Storybook instance aggregating stories from all UI packages. See [storybook.md](./storybook.md).

## `packages/database`, `packages/types`, `packages/tsconfig`, `packages/eslint-config`

- **`@starter/database`** — `prisma/schema.prisma`, migrations, `src/index.ts` (PrismaClient + helpers). Consumed by `apps/api` only.
- **`@starter/types`** — Zod schemas for API DTOs + inferred types. Consumed by `apps/web` and `apps/api`.
- **`@starter/tsconfig`** — bases: `base.json`, `web.json`, `node.json`, `react-library.json` (a `tauri.json` variant may be added for the desktop frontend).
- **`@starter/eslint-config`** — flat-config presets: web, node, react-library.

## Root config files

| File                  | Purpose                                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `package.json`        | Root scripts delegate to `turbo run …`; shared devDependencies.                                                        |
| `pnpm-workspace.yaml` | `packages: ['apps/*', 'packages/*']`.                                                                                  |
| `turbo.json`          | Pipeline: `build`, `dev`, `lint`, `test`, `typecheck`, `storybook`, `build-storybook`, `desktop:dev`, `desktop:build`. |
| `.npmrc`              | pnpm hoisting/linking policy.                                                                                          |
| `.nvmrc`              | Node.js 20 LTS.                                                                                                        |
| `tsconfig.json`       | Root references for editor-wide typechecking.                                                                          |
| `.github/workflows/`  | CI: install → `turbo run build lint typecheck test` + `build-storybook`, remote cache.                                 |

## Naming convention

Internal packages are scoped under `@starter/*`. `starter` is a placeholder — rename the scope to match the product when cloning the template. Package names: `theme`, `ui-core`, `ui-ribbon`, `ui-spec`, `ui-renderer`, `storybook`, `database`, `types`, `tsconfig`, `eslint-config`.
