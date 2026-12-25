# Rubric

Public React UI Registry (`@rubric`) built by Judex Labs on `@base-ui/react`, `motion`, Tailwind CSS v4, and TypeScript 7.1.

Registry endpoint: `https://rubric.judexlabs.com/r/{name}.json`

## Design Principles

- **Independent ownership:** Zero `tw-animate-css`, `shadcn/tailwind.css`, or `radix-ui` runtime dependencies.
- **Neutral OKLCH tokens:** Pure neutral grayscale surface hierarchy with vermilion reserved for destructive/error semantics, plus optional `theme-paper` preset.
- **Precision motion:** Spring-driven transitions that degrade cleanly under `prefers-reduced-motion`.
- **Self-hosted preview:** Preview site bundles variable `Inter` and `JetBrains Mono` fonts with zero external CDNs or tracking.

## Repository Layout

- `registry.json` — Registry manifest source of truth.
- `registry/default/lib/` — Shared utilities (`@rubric/utils`).
- `registry/default/ui/` — Layer 1 standalone primitives.
- `registry/default/blocks/` — Layer 2 composable scene blocks.
- `app/` — Vite + React 19 preview app and Cloudflare Workers static asset host (`app/public/r/`).
- `tests/` — Vitest suites (`ui`, `blocks`, `contracts`).

## Development

Requires Node.js `>=24.0.0` and `pnpm@12.30.1`.

```bash
pnpm install
pnpm check
pnpm registry:build
pnpm test
```

## License

Code and components are licensed under the [MIT License](LICENSE).
Judex Labs and Rubric trademarks and brand marks are reserved (see [NOTICE](NOTICE)).
