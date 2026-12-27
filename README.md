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

| Layer                       | Items                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| :-------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Styles & Themes (2)**     | `style` (neutral OKLCH tokens, `--chart-1..5`, `.rubric-prose`), optional `theme-paper`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Runtime Libraries (9)**   | `utils`, `motion` (`RUBRIC_MOTION`), `motion-primitives`, `icon-motion`, `theme` (`ThemeProvider`), `use-mobile`, `code-tokens`, `highlight`, `rehype-code`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Layer 1 Primitives (72)** | 6 groups: Actions & Feedback (`alert`, `badge`, `banner`, `button`, `button-group`, `empty`, `kbd`, `progress`, `skeleton`, `spinner`, `toast`, `toggle`, `toggle-group`), Form Controls (`calendar`, `checkbox`, `combobox`, `date-picker`, `field`, `filter-menu`, `input`, `input-group`, `input-otp`, `label`, `number-field`, `radio-group`, `select`, `slider`, `switch`, `textarea`), Layout & Data (`aspect-ratio`, `avatar`, `card`, `carousel`, `chart`, `item`, `resizable`, `scroll-area`, `separator`, `table`), Navigation & Disclosure (`accordion`, `breadcrumb`, `collapsible`, `menubar`, `navigation-menu`, `pagination`, `segmented-control`, `stepper`, `tabs`), Overlays (`alert-dialog`, `command`, `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `hover-card`, `popover`, `sheet`, `tooltip`), AI & Conversation (`attachment`, `bubble`, `citation`, `composer`, `marker`, `message`, `message-actions`, `message-scroller`, `model-picker`, `questionnaire`, `status-pill`, `thinking`, `tool-call`, `trace`) |
| **Layer 2 Blocks (7)**      | Documentation (`callout`, `copy-button`, `code-block`, `live-code-block`, `docs` 16-file kit), Application (`sidebar` 5-file kit, `data-table` 4-file module)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Core Capabilities

- **Zero Radix or `tw-animate-css`:** Plain owned React 19 source files built strictly on `@base-ui/react` and `motion`.
- **Neutral OKLCH tokens:** Calm grayscale surface hierarchy with vermilion reserved for destructive/error semantics, plus optional `theme-paper`.
- **Motion & CSS guardrails:** Spring transitions honoring `prefers-reduced-motion`, explicit transitions (never `transition-all`), and `overflow-x: clip`.
- **Agent-ready `.md` mirrors:** Every content page serves a deterministic Markdown mirror alongside `/llms.txt` and `/r/registry.json`.

## Documentation

| Topic                        | Link                                                                                 |
| :--------------------------- | :----------------------------------------------------------------------------------- |
| Design system & OKLCH tokens | [rubric.judexlabs.com/design-system](https://rubric.judexlabs.com/design-system)     |
| All 72 UI primitives         | [rubric.judexlabs.com/components](https://rubric.judexlabs.com/components)           |
| Composable blocks            | [rubric.judexlabs.com/blocks](https://rubric.judexlabs.com/blocks)                   |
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
