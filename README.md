<div align="center">
  <a href="https://rubric.judexlabs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" />
      <img alt="Rubric" src="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" width="48" height="48" />
    </picture>
  </a>
  <h1>Rubric</h1>
  <p><strong>Standalone React 19 UI registry built on Base UI, Motion, Tailwind CSS v4, and pure neutral OKLCH tokens.</strong></p>
  <p>
    <a href="https://rubric.judexlabs.com">rubric.judexlabs.com</a> &#183;
    <a href="https://rubric.judexlabs.com/r/registry.json">Registry Endpoint</a> &#183;
    <a href="https://rubric.judexlabs.com/llms.txt">llms.txt</a> &#183;
    <a href="https://judexlabs.com">Judex Labs</a> &#183;
    <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
  </p>
</div>

## Why Rubric

- **Independent ownership:** Zero `tw-animate-css`, `shadcn/tailwind.css`, or `radix-ui` runtime dependencies — components install as plain source files built on `@base-ui/react` and `motion`.
- **Neutral OKLCH tokens:** Pure neutral grayscale surface hierarchy with vermilion reserved strictly for destructive/error semantics, plus an optional `theme-paper` preset (warm Paper light & Obsidian dark).
- **Precision motion:** Spring-driven transitions that degrade cleanly under `prefers-reduced-motion`.
- **Self-hosted typography:** Preview bundles variable `Inter` and `JetBrains Mono` fonts with zero external CDNs or tracking.
- **Agent-ready Markdown mirrors:** Every content page serves a deterministic UTF-8 `.md` mirror (`/index.md`, `/design-system.md`, `/components.md`, `/components/{slug}.md`, `/blocks.md`, `/blocks/{slug}.md`, `/docs.md`) alongside `/llms.txt`.
- **TypeScript 7.1 & React 19:** Modern bundler resolution, strict AST hygiene checks, and shadcn-compatible JSON registry endpoints served at `https://rubric.judexlabs.com/r/{name}.json`.

## Quick Start (60 Seconds)

Add the `@rubric` registry namespace to your `components.json`:

```json
{
  "registries": {
    "@rubric": "https://rubric.judexlabs.com/r/{name}.json"
  }
}
```

Install styles, optional theme presets, primitives, or the full documentation kit:

```bash
# Base neutral OKLCH design tokens, density controls, and prose styles
npx shadcn@latest add https://rubric.judexlabs.com/r/style.json

# Optional warm Paper light & Obsidian dark theme preset
npx shadcn@latest add https://rubric.judexlabs.com/r/theme-paper.json

# Individual UI primitive
npx shadcn@latest add https://rubric.judexlabs.com/r/button.json

# Complete 16-file documentation shell and MDX blocks
npx shadcn@latest add https://rubric.judexlabs.com/r/docs.json
```

## Registry Catalog

### Styles & Themes

| Item          | Type             | Description                                                                                                                                |
| :------------ | :--------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| `style`       | `registry:style` | Pure neutral OKLCH light/dark tokens, density variables, reduced-motion defaults, and `.rubric-prose` / `.rubric-steps` / `.shiki` styles. |
| `theme-paper` | `registry:theme` | Optional warm Paper light & Obsidian dark preset with neutral ink `--primary` and vermilion `--destructive`.                               |

### Runtime Libraries

| Item     | Type           | Exports                                                                                                                         |
| :------- | :------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `utils`  | `registry:lib` | `cn(...inputs)` (`clsx` + `tailwind-merge`).                                                                                    |
| `motion` | `registry:lib` | `RUBRIC_MOTION`, `useRubricTransition`, `useControllableOpen`, `OverlayOpenProvider`, `useOverlayOpen`, `RubricMotionProvider`. |
| `theme`  | `registry:lib` | `ThemeProvider`, `useTheme`, `readThemePreference`, `writeThemePreference`, `resolveIsDark`, `ThemePreference`.                 |

### Layer 1 — UI Primitives (20)

`alert` · `badge` · `button` · `card` · `collapsible` · `dialog` · `dropdown-menu` · `input` · `kbd` · `popover` · `radio-group` · `scroll-area` · `separator` · `sheet` · `skeleton` · `switch` · `table` · `tabs` · `textarea` · `tooltip`

### Layer 2 — Composable Blocks (4)

| Item          | Description                                                                                                                                                                                                                                                         |
| :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `callout`     | Four-tone documentation callout with accessible note semantics.                                                                                                                                                                                                     |
| `copy-button` | Clipboard button with animated Copy/Check morph and polite live status announcement.                                                                                                                                                                                |
| `code-block`  | Scrollable code block with title/language header and `CopyButton`.                                                                                                                                                                                                  |
| `docs`        | Complete 16-file documentation shell (`DocsLayout`, `DocsSidebar`, `DocsToc`, `DocsBreadcrumbs`, `DocsPagination`, `DocsSearchDialog`, `ThemeSwitcher`, `DocsTabs`, `DocsCardGrid`, `ResponsiveTable`, `Steps`, `Callout`, `CodeBlock`, `CopyButton`, `DocsBadge`). |

## Design & Engineering Guardrails

- Use semantic OKLCH tokens rather than hardcoded palette classes.
- Use `overflow-x: clip` (never `overflow-x: hidden` or `100vw`).
- Use explicit CSS transition properties — never `transition-all`.
- Never use `dangerouslySetInnerHTML` or unnormalized URLs from external/search inputs.
- Respect `prefers-reduced-motion` across CSS and Motion transitions.

## Repository Layout

```text
registry.json            # Canonical registry manifest source of truth
llms.txt                 # Tracked compact LLM registry index (synced via pnpm llms:sync)
registry/default/lib/    # Shared utilities (utils, motion, theme)
registry/default/ui/     # Layer 1 standalone Base UI primitives (20)
registry/default/blocks/ # Layer 2 composable scene blocks (docs)
app/                     # TanStack Start + React 19 prerendered site & Workers asset host (app/public/r/)
scripts/                 # Registry, llms.txt, static .md endpoint, built-site, and smoke-install scripts
tests/                   # Vitest suites (ui, blocks, contracts, site)
```

## Development & Verification

Requires **Node.js `>=24.0.0`** and **`pnpm@12.30.1`**.

```bash
pnpm install
pnpm registry:build  # Compile registry.json into app/public/r/*.json
pnpm llms:sync       # Regenerate tracked root llms.txt from catalog metadata
pnpm check           # vp check --deny-warnings (format, remand-lint, TS 7 type check)
pnpm registry:check  # Validate registry contracts and AST hygiene
pnpm test            # Run Vitest projects (ui, blocks, contracts, site)
pnpm build           # Prerender TanStack Start site and emit static .md & llms.txt endpoints
pnpm site:check      # Verify built dist/client HTML routes, .md mirrors, llms.txt, and _headers
pnpm smoke:install   # Verify dual-fixture shadcn install flow
pnpm preview         # Preview built Workers Static Assets locally with wrangler dev
```

## License & Trademarks

Code and components are licensed under the [MIT License](./LICENSE).
&ldquo;Judex&rdquo;, &ldquo;Judex Labs&rdquo;, and &ldquo;Rubric&rdquo; trademarks and brand marks are reserved (see [NOTICE](./NOTICE)).

---

<p align="center">
  <strong>Judex Labs Ecosystem:</strong>
  <a href="https://judexlabs.com">judexlabs.com</a> &#183;
  <a href="https://github.com/judexlabs/docket">docket</a> &#183;
  <a href="https://github.com/judexlabs/remand">remand</a> &#183;
  <a href="https://github.com/judexlabs/inquest-mcp">inquest-mcp</a> &#183;
  <a href="https://github.com/judexlabs/rubric">rubric</a> &#183;
  <a href="https://github.com/judexlabs/website">website</a>
</p>
