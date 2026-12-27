# AGENTS.md — Rubric

## Visibility & License

`judexlabs/rubric` is a **PUBLIC, MIT-licensed** repository powering the
`@rubric` React UI Registry (`https://rubric.judexlabs.com/r/{name}.json`).
All source files, comments, test fixtures, and commit messages are publicly
visible. Trademarks and brand marks are reserved (see `NOTICE`).

## Repository Layout

- `registry.json` — Canonical registry manifest compiled to `app/public/r/` by `shadcn build`.
- `registry/default/lib/` — Shared utilities (`utils.ts`, motion presets, `icon-motion.ts`, theme helpers, `use-mobile.ts`, syntax highlighting).
- `registry/default/ui/` — Layer 1 standalone base components (72 items across 6 groups) built on `@base-ui/react`, `motion`, and pure neutral OKLCH tokens.
- `registry/default/icons/` — 32 curated Motion-animated Lucide icon components (`@rubric/icon-<name>`, plus `@rubric/icons-lucide` meta-bundle) synced deterministically from `@judexlabs/miter-lucide` devDependency with zero runtime Miter coupling.
- `registry/default/blocks/` — Layer 2 composable scene modules (`docs/`, `sidebar/`, `data-table/`).
- `app/` — TanStack Start + React 19 prerendered site (141 HTML routes including `/icons`, 73 `.md` agent mirrors, `/llms.txt`, and static host for `app/public/r/`).
- `scripts/` — Zero-transpiler Node 24+ scripts (`sync-icons.ts`, `check-registry.ts`, `sync-llms.ts`, `build-static-endpoints.ts`, `check-site.ts`, `smoke-install.ts`).
- `tests/` — Vitest projects (`ui`, `blocks`, `contracts`, `site`).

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
pnpm icons:sync      # node scripts/sync-icons.ts (compile 32 icons from @judexlabs/miter-lucide)
pnpm icons:check     # node scripts/sync-icons.ts --check (zero-drift guard; also gates pnpm build)
pnpm registry:build  # shadcn build -o app/public/r
pnpm llms:sync       # node scripts/sync-llms.ts (sync tracked root llms.txt)
pnpm check           # vp check --deny-warnings (format, remand-lint, TS 7 type check)
pnpm registry:check  # node scripts/check-registry.ts
pnpm test            # vp test
pnpm build           # vp build && node scripts/build-static-endpoints.ts
pnpm site:check      # node scripts/check-site.ts (verify dist/client HTML, .md, llms.txt, _headers)
pnpm smoke:install   # node scripts/smoke-install.ts
pnpm preview         # wrangler dev (local Cloudflare Workers Static Assets preview)
```

`.vite-hooks/pre-commit` runs `vp staged` (`vp check --fix` on staged files).
Inspect `git status` and `git diff` before committing, and do not run
`git push` or `wrangler deploy` without explicit user confirmation.
