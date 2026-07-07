# Phase 00 — Bootstrap · Substep 00.8 — Husky + lint-staged (optional)

**Status:** not started
**Depends on:** 00.4, 00.6
**Scope package:** root

## Goal

Add optional Git hooks (Husky) with lint-staged so staged `*.{ts,tsx,js,mjs}` files are linted + formatted before a local commit. This is a convenience guardrail; the orchestrator's commit step still runs the quality gates explicitly. Marked optional — can be skipped without affecting later phases.

## Files

- `package.json` — add devDeps `husky`, `lint-staged`; `scripts.prepare: "husky"`; `lint-staged` config block (`*.{ts,tsx,js,mjs,cjs}: eslint --fix && prettier --write`, `*.{json,md,css,yml,yaml}: prettier --write`).
- `.husky/pre-commit` — runs `pnpm exec lint-staged`.
- `.gitignore` — ensure `.husky/_/` (Husky internals) is ignored (add if not).

## Sub-agent prompt

```
You are adding optional Husky + lint-staged pre-commit hooks to a pnpm monorepo.

Read first:
- docs/tech-stack.md  (Husky + lint-staged listed optional)
- AGENTS.md  (quality gates)

Scope (do ONLY this):
1. Add devDeps husky + lint-staged to root package.json; add "prepare": "husky".
2. Add a lint-staged config to package.json:
   - *.{ts,tsx,js,mjs,cjs}: eslint --fix, prettier --write
   - *.{json,md,css,yml,yaml}: prettier --write
3. Create .husky/pre-commit that runs `pnpm exec lint-staged`.
4. Add .husky/_ to .gitignore (Husky internals).

Conventions:
- Shell script in .husky/pre-commit starts with #!/usr/bin/env sh. No JSDoc.

When done, run and report:
- pnpm install
- pnpm exec husky .husky/pre-commit  (verify hook is installed; or `git config core.hooksPath`)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` runs `prepare` (husky) without error.
- `.husky/pre-commit` exists and is executable.
- `lint-staged` config valid (`pnpm exec lint-staged --debug` does not error on config).

## Done criteria

- Husky + lint-staged installed; pre-commit hook present.
- `lint-staged` config parses.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- Husky v9 init flow differs — use the documented `husky init`/manual approach and log.
- `eslint --fix` on staged files needs the flat config resolved at root — confirm and log if a wrapper is needed.
