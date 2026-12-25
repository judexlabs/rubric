# AGENTS.md — Rubric

## Visibility & License

`judexlabs/rubric` is a **PUBLIC, MIT-licensed** repository powering the
`@rubric` React UI Registry (`https://rubric.judexlabs.com/r/{name}.json`).
All source files, comments, test fixtures, and commit messages are publicly
visible. Trademarks and brand marks are reserved (see `NOTICE`).

## Repository Layout

- `registry.json` — Canonical registry manifest compiled to `app/public/r/` by `shadcn build`.
- `registry/default/lib/` — Shared utilities (`utils.ts`, motion presets, theme helpers).
- `registry/default/ui/` — Layer 1 standalone base components built on `@base-ui/react` and `motion`.
- `registry/default/blocks/` — Layer 2 composable scene modules (such as `docs/`).
- `app/` — Vite + React 19 preview site and static host for `app/public/r/`.
- `scripts/` — Zero-transpiler Node 24+ verification scripts (`oxc-parser` AST checks and smoke installs).
- `tests/` — Vitest projects (`ui`, `blocks`, `contracts`).

## Public Hygiene & Architecture Rules

- **Strictly self-contained:** never add relative `file:../` dependencies, sibling workspace overrides, or references to private repositories.
- **No secrets or local paths:** never commit credentials, `.env*` files (except `.env.example`), tokens, or machine-specific absolute paths.
- **Standalone design system:** keep zero dependencies on `tw-animate-css`, `shadcn/tailwind.css`, or `radix-ui`. Use semantic OKLCH tokens rather than hardcoded palette classes.
- **TypeScript 7.1 & AST discipline:** omit `baseUrl` in `tsconfig.json` and use relative `./...` paths with `"moduleResolution": "bundler"`. Parse source ASTs with `oxc-parser`.
- **Lint & test hygiene:** follow `@judexlabs/remand-lint/oxlint/all` and `vite-plus/prefer-vite-plus-imports` (override `max-exports-per-module` only on `registry/default/ui/*.tsx`). Import test helpers from `'vite-plus/test'` and avoid test doubles (`vi.fn`, `vi.spyOn`, `vi.mock`).
- **CSS & accessibility:** use `overflow-x: clip`, avoid `transition-all`, and respect `prefers-reduced-motion`.

## Development & Verification

Prerequisites: Node.js `>=24.0.0` and `pnpm@12.30.1`.

```bash
pnpm install
pnpm check           # vp check --deny-warnings (format, remand-lint, TS 7 type check)
pnpm registry:build  # shadcn build -o app/public/r
pnpm registry:check  # node scripts/check-registry.ts
pnpm test            # vp test
pnpm build           # vp build
pnpm smoke:install   # node scripts/smoke-install.ts
```

`.vite-hooks/pre-commit` runs `vp staged` (`vp check --fix` on staged files).
Inspect `git status` and `git diff` before committing, and do not run
`git push` or `wrangler deploy` without explicit user confirmation.
