<a href="https://rubric.judexlabs.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/judexlabs/rubric/release/.github/assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/judexlabs/rubric/release/.github/assets/hero-light.svg" />
    <img alt="Rubric — Standalone React 19 UI registry on Base UI, Motion, and OKLCH tokens" src="https://raw.githubusercontent.com/judexlabs/rubric/release/.github/assets/hero-light.svg" width="100%" />
  </picture>
</a>

<p align="center">
  <a href="https://rubric.judexlabs.com">Overview</a> &#183;
  <a href="https://rubric.judexlabs.com/components">Components</a> &#183;
  <a href="https://rubric.judexlabs.com/blocks">Blocks</a> &#183;
  <a href="https://rubric.judexlabs.com/design-system">Design System</a> &#183;
  <a href="https://rubric.judexlabs.com/llms.txt">llms.txt</a>
</p>

## Quick Start

Add the `@rubric` registry namespace to `components.json`:

```json
{ "registries": { "@rubric": "https://rubric.judexlabs.com/r/{name}.json" } }
```

```bash
npx shadcn@latest add https://rubric.judexlabs.com/r/style.json
npx shadcn@latest add https://rubric.judexlabs.com/r/button.json
npx shadcn@latest add https://rubric.judexlabs.com/r/docs.json
```

## Registry At a Glance

| Layer                       | Items                                                                                                                                                                                                                     |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Styles & Themes**         | `style` (neutral OKLCH tokens + `.rubric-prose`), optional `theme-paper`                                                                                                                                                  |
| **Runtime Libraries**       | `utils`, `motion` (`RUBRIC_MOTION`), `theme` (`ThemeProvider`)                                                                                                                                                            |
| **Layer 1 Primitives (20)** | `alert`, `badge`, `button`, `card`, `collapsible`, `dialog`, `dropdown-menu`, `input`, `kbd`, `popover`, `radio-group`, `scroll-area`, `separator`, `sheet`, `skeleton`, `switch`, `table`, `tabs`, `textarea`, `tooltip` |
| **Layer 2 Blocks (4)**      | `callout`, `copy-button`, `code-block`, `docs` (16-file docs shell)                                                                                                                                                       |

## Core Capabilities

- **Zero Radix or `tw-animate-css`:** Plain owned React 19 source files built strictly on `@base-ui/react` and `motion`.
- **Neutral OKLCH tokens:** Calm grayscale surface hierarchy with vermilion reserved for destructive/error semantics, plus optional `theme-paper`.
- **Motion & CSS guardrails:** Spring transitions honoring `prefers-reduced-motion`, explicit transitions (never `transition-all`), and `overflow-x: clip`.
- **Agent-ready `.md` mirrors:** Every content page serves a deterministic Markdown mirror alongside `/llms.txt` and `/r/registry.json`.

## Documentation

| Topic                        | Link                                                                                 |
| :--------------------------- | :----------------------------------------------------------------------------------- |
| Design system & OKLCH tokens | [rubric.judexlabs.com/design-system](https://rubric.judexlabs.com/design-system)     |
| All 20 UI primitives         | [rubric.judexlabs.com/components](https://rubric.judexlabs.com/components)           |
| Composable docs blocks       | [rubric.judexlabs.com/blocks](https://rubric.judexlabs.com/blocks)                   |
| Installation & setup docs    | [rubric.judexlabs.com/docs](https://rubric.judexlabs.com/docs)                       |
| Registry JSON manifest       | [rubric.judexlabs.com/r/registry.json](https://rubric.judexlabs.com/r/registry.json) |

## License

Code and components are licensed under **MIT** ([LICENSE](./LICENSE)). Trademarks and brand marks are reserved ([NOTICE](./NOTICE)).

---

<p align="center">
  Part of <a href="https://judexlabs.com"><strong>Judex Labs</strong></a> &#183;
  <a href="https://github.com/judexlabs">All Projects</a> &#183;
  <a href="https://judexlabs.com/docs">Docs</a> &#183;
  <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
</p>
