import { BLOCK_SCENES, COMPONENT_GROUPS } from './groups.ts';
import { BLOCK_ITEMS, COMPONENT_ITEMS, getBlockBySlug, getComponentBySlug } from './index.ts';
import {
  renderCatalogItemMarkdown,
  renderDesignSystemMarkdown,
  renderDocsMarkdown,
} from './markdown-helpers.ts';
import { ALL_MARKDOWN_ROUTES, SITE_ORIGIN, getMarkdownPathForRoute } from '../config/routes.ts';

const MARKDOWN_PATH_TO_ROUTE = new Map<string, string>();
for (const route of ALL_MARKDOWN_ROUTES) {
  const mdPath = getMarkdownPathForRoute(route);
  if (mdPath !== null) {
    MARKDOWN_PATH_TO_ROUTE.set(mdPath, route);
  }
}

function normalizeRoutePath(routePath: string): string {
  if (routePath === '/') {
    return '/';
  }
  return routePath.replace(/\/+$/, '');
}

function renderHomeMarkdown(): string {
  return [
    '# Rubric',
    '',
    '> Standalone React 19 UI registry (`@rubric`) built by Judex Labs on `@base-ui/react`, `motion`, Tailwind CSS v4, and pure neutral OKLCH tokens.',
    '',
    `- **Site:** ${SITE_ORIGIN}`,
    `- **Registry Endpoint:** \`${SITE_ORIGIN}/r/{name}.json\``,
    `- **LLM Index:** [${SITE_ORIGIN}/llms.txt](${SITE_ORIGIN}/llms.txt) (\`/llms.txt\`)`,
    '',
    '## Quick Start',
    '',
    '```bash',
    `npx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/button.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/docs.json`,
    '```',
    '',
    '## Explore Rubric (Markdown Mirrors)',
    '',
    `- [Design System](${SITE_ORIGIN}/design-system.md) (\`/design-system.md\`) — Pure neutral OKLCH & Paper/Obsidian color tokens, density heights, Motion presets, responsive contracts, and architectural invariants.`,
    `- [Components (${COMPONENT_ITEMS.length})](${SITE_ORIGIN}/components.md) (\`/components.md\`) — All ${COMPONENT_ITEMS.length} Layer 1 UI primitives grouped across ${COMPONENT_GROUPS.length} categories.`,
    `- [Blocks (${BLOCK_ITEMS.length})](${SITE_ORIGIN}/blocks.md) (\`/blocks.md\`) — Composable Layer 2 scene modules including the 16-file Documentation Kit.`,
    `- [Documentation](${SITE_ORIGIN}/docs.md) (\`/docs.md\`) — CLI setup, ThemeProvider & compact density, Motion configuration, and Agent \`.md\` mirror usage.`,
    `- [llms.txt](${SITE_ORIGIN}/llms.txt) (\`/llms.txt\`) — Compact machine-readable registry index (< 150 lines).`,
    '',
  ].join('\n');
}

function renderComponentsIndexMarkdown(): string {
  const sections = COMPONENT_GROUPS.map((group) => {
    const items = COMPONENT_ITEMS.filter((item) => item.group === group.id);
    const list = items.map(
      (item) =>
        `- [${item.title}](${SITE_ORIGIN}/components/${item.slug}.md) (\`/components/${item.slug}.md\`) — ${item.summary}`,
    );
    return [`## ${group.label}`, '', group.description, '', ...list].join('\n');
  }).join('\n\n');

  return [
    '# Rubric Components',
    '',
    `> All ${COMPONENT_ITEMS.length} Layer 1 UI primitives (\`registry:ui\`) built on \`@base-ui/react\`, \`motion\`, and pure neutral OKLCH tokens.`,
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/components`,
    `- **Markdown Mirror:** ${SITE_ORIGIN}/components.md`,
    `- **Registry Endpoint:** \`${SITE_ORIGIN}/r/{slug}.json\``,
    '',
    sections,
    '',
  ].join('\n');
}

function renderBlocksIndexMarkdown(): string {
  const sections = BLOCK_SCENES.map((scene) => {
    const items = BLOCK_ITEMS.filter((item) => item.group === scene.id);
    const list = items.map(
      (item) =>
        `- [${item.title}](${SITE_ORIGIN}/blocks/${item.slug}.md) (\`/blocks/${item.slug}.md\`) — ${item.summary}`,
    );
    return [`## ${scene.label}`, '', scene.description, '', ...list].join('\n');
  }).join('\n\n');

  return [
    '# Rubric Blocks',
    '',
    `> Layer 2 composable scene modules (\`registry:block\`) built on Rubric primitives and semantic OKLCH tokens.`,
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/blocks`,
    `- **Markdown Mirror:** ${SITE_ORIGIN}/blocks.md`,
    `- **Registry Endpoint:** \`${SITE_ORIGIN}/r/{slug}.json\``,
    '',
    sections,
    '',
  ].join('\n');
}

export function resolveMarkdownRoute(mdPathname: string): string | null {
  return MARKDOWN_PATH_TO_ROUTE.get(mdPathname) ?? null;
}

export function renderRouteMarkdown(routePath: string): string | null {
  const normalized = normalizeRoutePath(routePath);

  if (normalized === '/') {
    return renderHomeMarkdown();
  }
  if (normalized === '/design-system') {
    return renderDesignSystemMarkdown();
  }
  if (normalized === '/components') {
    return renderComponentsIndexMarkdown();
  }
  if (normalized === '/blocks') {
    return renderBlocksIndexMarkdown();
  }
  if (normalized === '/docs') {
    return renderDocsMarkdown();
  }
  if (normalized.startsWith('/components/')) {
    const slug = normalized.slice('/components/'.length);
    const item = getComponentBySlug(slug);
    return item !== undefined ? renderCatalogItemMarkdown(item) : null;
  }
  if (normalized.startsWith('/blocks/')) {
    const slug = normalized.slice('/blocks/'.length);
    const item = getBlockBySlug(slug);
    return item !== undefined ? renderCatalogItemMarkdown(item) : null;
  }
  return null;
}

export function renderLlmsTxt(): string {
  const sortedComponents = [...COMPONENT_ITEMS].toSorted((left, right) =>
    left.slug.localeCompare(right.slug),
  );

  const componentLines = sortedComponents.map((item) => {
    const exportsList = item.apis.map((api) => `\`${api.name}\``).join(', ');
    return `- \`${item.slug}\` ([/components/${item.slug}.md](${SITE_ORIGIN}/components/${item.slug}.md)) — ${exportsList}`;
  });

  const blockLines = BLOCK_ITEMS.map(
    (item) =>
      `- \`${item.slug}\` ([/blocks/${item.slug}.md](${SITE_ORIGIN}/blocks/${item.slug}.md)) — ${item.title}`,
  );

  return [
    '# Rubric',
    '',
    '> Standalone React 19 UI registry (`@rubric`) built by Judex Labs on `@base-ui/react`, `motion`, Tailwind CSS v4, and pure neutral OKLCH tokens.',
    '',
    `Registry endpoint: \`${SITE_ORIGIN}/r/{name}.json\``,
    '',
    '## Agent Markdown Mirrors',
    '',
    `- [Home](${SITE_ORIGIN}/index.md) (\`/index.md\`) — Overview, quick start, and site map.`,
    `- [Design System](${SITE_ORIGIN}/design-system.md) (\`/design-system.md\`) — OKLCH tokens, density/radii, motion specs, responsive rules, and invariants.`,
    `- [Components](${SITE_ORIGIN}/components.md) (\`/components.md\`) — All ${COMPONENT_ITEMS.length} Layer 1 UI primitives (individual pages at \`/components/{slug}.md\`).`,
    `- [Blocks](${SITE_ORIGIN}/blocks.md) (\`/blocks.md\`) — All ${BLOCK_ITEMS.length} Layer 2 composable blocks (individual pages at \`/blocks/{slug}.md\`).`,
    `- [Documentation](${SITE_ORIGIN}/docs.md) (\`/docs.md\`) — CLI setup, ThemeProvider & density, Motion, and Agent \`.md\` usage.`,
    '',
    '## Registry Packages',
    '',
    '- `@rubric/style` (`registry:style`): Pure neutral OKLCH light/dark tokens, density control variables, reduced-motion defaults, and `@layer components` styles (`.rubric-prose`, `.rubric-steps`, `.rubric-scroll`, `.rubric-numeric`, `.rc-*`, `.shiki`).',
    '- `@rubric/theme-paper` (`registry:theme`): Optional warm Paper light & Obsidian dark theme override with neutral ink `--primary` and vermilion `--destructive`.',
    '- `@rubric/utils` (`registry:lib`): `cn(...inputs)` class-merging utility (`clsx` + `tailwind-merge`).',
    '- `@rubric/motion` (`registry:lib`): `RUBRIC_MOTION`, `useRubricTransition`, `useControllableOpen`, `OverlayOpenProvider`, `useOverlayOpen`, `RubricMotionProvider`.',
    '- `@rubric/theme` (`registry:lib`): `ThemeProvider`, `useTheme`, `readThemePreference`, `writeThemePreference`, `resolveIsDark`, `ThemePreference`.',
    '- `@rubric/code-tokens` (`registry:lib`): Zero-dependency token types, language aliases, incremental line helpers, and DOM-contract renderer.',
    '- `@rubric/highlight` (`registry:lib`): Lazy Shiki core highlighter (`highlightCode`, `getRubricHighlighter`, `useHighlightedCode`) with JS regex engine.',
    '- `@rubric/rehype-code` (`registry:lib`): Build-time `rehypeRubricCode` plugin emitting zero-inline-style Rubric DOM-contract blocks.',
    '- `@rubric/callout` (`registry:block`): Standalone four-tone documentation callout.',
    '- `@rubric/copy-button` (`registry:block`): Clipboard button with animated icon morph and live status announcement.',
    '- `@rubric/code-block` (`registry:block`): Scrollable code block with pre-tokenized `tokens`, line numbers, highlights, title/language header, word-wrap toggle, and `CopyButton`.',
    '- `@rubric/live-code-block` (`registry:block`): Progressive client-side highlighting wrapper built on `CodeBlock` and `useHighlightedCode`.',
    '- `@rubric/docs` (`registry:block`): Complete 16-file documentation shell (`DocsLayout`, `DocsSidebar`, `DocsToc`, `DocsBreadcrumbs`, `DocsPagination`, `DocsSearchDialog`, `renderSafeMarkedExcerpt`, `normalizeSafeDocsUrl`, `ThemeSwitcher`, `DocsTabs`, `DocsTabItem`, `DocsCardGrid`, `DocsCard`, `DocsBadge`, `ResponsiveTable`, `Steps`, `Callout`, `CodeBlock`, `CopyButton`).',
    '',
    `## Layer 1 UI Primitives (${COMPONENT_ITEMS.length})`,
    '',
    `All ${COMPONENT_ITEMS.length} \`registry:ui\` items live at \`${SITE_ORIGIN}/r/{name}.json\`:`,
    '',
    ...componentLines,
    '',
    `## Layer 2 Composable Blocks (${BLOCK_ITEMS.length})`,
    '',
    ...blockLines,
    '',
    '## Core CSS Tokens',
    '',
    '- Surfaces & ink: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`',
    '- Status & borders: `--destructive`, `--destructive-foreground`, `--success`, `--warning`, `--border`, `--input`, `--ring`',
    '- Density heights: `--control-h-xs`, `--control-h-sm`, `--control-h-md`, `--control-h-lg` (override with `[data-density="compact"]`)',
    '- Dark mode selector: `.dark` or `[data-theme="dark"]`',
    '- Motion tokens: `--duration-fast` (`140ms`), `--duration-normal` (`200ms`), `--ease-out`',
    '',
    '## Forbidden Patterns',
    '',
    '- Do NOT depend on `tw-animate-css`, `shadcn/tailwind.css`, or `radix-ui`.',
    '- Do NOT use `transition-all`; specify explicit CSS transition properties.',
    '- Do NOT use `dangerouslySetInnerHTML` or unnormalized URLs from external/search inputs.',
    '- Do NOT use `overflow-x: hidden` or `100vw` (use `overflow-x: clip`).',
    '- Do NOT hardcode non-semantic palette classes (`bg-white`, `bg-zinc-*`, `emerald-*`, `amber-*`).',
    '- Do NOT load external font CDNs; self-host `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono`.',
    '',
    '## Install Examples',
    '',
    '```bash',
    `npx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/theme-paper.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/button.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/docs.json`,
    '```',
    '',
  ].join('\n');
}
