import { BLOCK_SCENES, COMPONENT_GROUPS } from './groups.ts';
import { ICON_ARCHETYPES, ICON_CATALOG_META, LUCIDE_ICONS_VERSION } from './icons-meta.ts';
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
    `- [Animated Icons (${ICON_CATALOG_META.length})](${SITE_ORIGIN}/icons.md) (\`/icons.md\`) — Curated Motion-animated Lucide icon components (\`@rubric/icon-<name>\` and \`@rubric/icons-lucide\`).`,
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

function renderIconsIndexMarkdown(): string {
  const sections = ICON_ARCHETYPES.map((archetype) => {
    const items = ICON_CATALOG_META.filter((icon) => icon.archetype === archetype.id);
    const list = items.map((icon) => {
      const aliasSuffix = icon.aliases.length > 0 ? ` (aliases: ${icon.aliases.join(', ')})` : '';
      return `- \`@rubric/${icon.registryName}\` (\`${icon.componentName}\`)${aliasSuffix} — ${icon.description}`;
    });
    return [`## ${archetype.label} (${archetype.count})`, '', ...list].join('\n');
  }).join('\n\n');

  return [
    '# Rubric Animated Icons',
    '',
    `> ${ICON_CATALOG_META.length} curated Motion-animated Lucide icon components (compiled from \`lucide-static@${LUCIDE_ICONS_VERSION}\`) with zero runtime dependency on Miter.`,
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/icons`,
    `- **Markdown Mirror:** ${SITE_ORIGIN}/icons.md`,
    `- **Registry Endpoint:** \`${SITE_ORIGIN}/r/icon-{name}.json\``,
    `- **Full Bundle:** \`@rubric/icons-lucide\` (\`${SITE_ORIGIN}/r/icons-lucide.json\`)`,
    '',
    '## Installation',
    '',
    '```bash',
    `npx shadcn@latest add ${SITE_ORIGIN}/r/icon-bell.json`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/icons-lucide.json`,
    '```',
    '',
    '## AnimatedIconProps',
    '',
    '- `size?: number | string` (default `24`)',
    '- `strokeWidth?: number | string` (default `2`)',
    "- `trigger?: 'hover' | 'active' | 'mount' | 'ambient'`",
    '- `active?: boolean` (controlled trigger; stops and resets to resting state when `false`)',
    '- `label?: string` (switches from decorative `aria-hidden="true"` to `role="img"` + `aria-label`)',
    '- `ref?: Ref<AnimatedIconHandle>` (`startAnimation()` / `stopAnimation()`)',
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
  if (normalized === '/icons') {
    return renderIconsIndexMarkdown();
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
  const groupedComponentLines = COMPONENT_GROUPS.flatMap((group) => {
    const items = COMPONENT_ITEMS.filter((item) => item.group === group.id);
    if (items.length === 0) {
      return [];
    }
    const slugs = items
      .map((item) => item.slug)
      .toSorted()
      .map((slug) => `\`${slug}\``)
      .join(', ');
    return [`- **${group.label} (${items.length}):** ${slugs}`];
  });

  const groupedIconLines = ICON_ARCHETYPES.map((archetype) => {
    const names = ICON_CATALOG_META.filter((icon) => icon.archetype === archetype.id)
      .map((icon) => `\`${icon.name}\``)
      .join(', ');
    return `- **${archetype.label} (${archetype.count}):** ${names}`;
  });

  const blockLines = BLOCK_ITEMS.map(
    (item) =>
      `- \`@rubric/${item.slug}\` ([/blocks/${item.slug}.md](${SITE_ORIGIN}/blocks/${item.slug}.md)) — ${item.title}`,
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
    `- [Design System](${SITE_ORIGIN}/design-system.md) (\`/design-system.md\`) — OKLCH tokens, chart series, density/radii, motion specs, responsive rules, and invariants.`,
    `- [Components](${SITE_ORIGIN}/components.md) (\`/components.md\`) — All ${COMPONENT_ITEMS.length} Layer 1 UI primitives (individual pages at \`/components/{slug}.md\`).`,
    `- [Blocks](${SITE_ORIGIN}/blocks.md) (\`/blocks.md\`) — All ${BLOCK_ITEMS.length} Layer 2 composable blocks (individual pages at \`/blocks/{slug}.md\`).`,
    `- [Animated Icons](${SITE_ORIGIN}/icons.md) (\`/icons.md\`) — All ${ICON_CATALOG_META.length} Motion-animated Lucide icons (\`@rubric/icon-{name}\`).`,
    `- [Documentation](${SITE_ORIGIN}/docs.md) (\`/docs.md\`) — CLI setup, ThemeProvider & density, Motion, and Agent \`.md\` usage.`,
    '',
    '## Registry Packages',
    '',
    '- `@rubric/style` (`registry:style`): Pure neutral OKLCH light/dark tokens, `--chart-1..5`, density control variables, reduced-motion defaults, and `@layer components` styles.',
    '- `@rubric/theme-paper` (`registry:theme`): Optional warm Paper light & Obsidian dark theme override with neutral ink `--primary` and vermilion `--destructive`.',
    '- `@rubric/utils` (`registry:lib`): `cn(...inputs)` class-merging utility (`clsx` + `tailwind-merge`).',
    '- `@rubric/motion` (`registry:lib`): `RUBRIC_MOTION`, `useRubricTransition`, `useControllableOpen`, `OverlayOpenProvider`, `useOverlayOpen`, `RubricMotionProvider`.',
    '- `@rubric/motion-primitives` (`registry:lib`): `HoverGlide`, `HoverGlideSurface`, `useHoverGlide`, `SwapIcon`, `TextSwap`, `RollingNumber`, `AutoHeight`, `getStaggerDelay`.',
    '- `@rubric/icon-motion` (`registry:lib`): `useIconMotion`, `AnimatedIconHandle`, `AnimatedIconProps`, `IconMotionTrigger`, `UseIconMotionOptions`.',
    '- `@rubric/theme` (`registry:lib`): `ThemeProvider`, `useTheme`, `readThemePreference`, `writeThemePreference`, `resolveIsDark`, `ThemePreference`.',
    '- `@rubric/use-mobile` (`registry:lib`): SSR-safe `useIsMobile` hook built on `useSyncExternalStore` and `matchMedia`.',
    '- `@rubric/code-tokens` (`registry:lib`): Zero-dependency token types, language aliases, incremental line helpers, and DOM-contract renderer.',
    '- `@rubric/highlight` (`registry:lib`): Lazy Shiki core highlighter (`highlightCode`, `getRubricHighlighter`, `useHighlightedCode`) with JS regex engine.',
    '- `@rubric/rehype-code` (`registry:lib`): Build-time `rehypeRubricCode` plugin emitting zero-inline-style Rubric DOM-contract blocks.',
    '',
    `## Layer 1 UI Primitives (${COMPONENT_ITEMS.length})`,
    '',
    `All ${COMPONENT_ITEMS.length} \`registry:ui\` items live at \`${SITE_ORIGIN}/r/{name}.json\`; full API & accessibility specs live at \`/components/{slug}.md\`:`,
    '',
    ...groupedComponentLines,
    '',
    `## Layer 2 Composable Blocks (${BLOCK_ITEMS.length})`,
    '',
    ...blockLines,
    '',
    `## Animated Icons (${ICON_CATALOG_META.length})`,
    '',
    `Install individually (\`${SITE_ORIGIN}/r/icon-{name}.json\`) or together via \`@rubric/icons-lucide\`:`,
    '',
    ...groupedIconLines,
    '',
    '## Core CSS Tokens',
    '',
    '- Surfaces & ink: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`',
    '- Status, borders & charts: `--destructive`, `--destructive-foreground`, `--success`, `--warning`, `--border`, `--input`, `--ring`, `--chart-1..5`',
    '- Density heights: `--control-h-xs`, `--control-h-sm`, `--control-h-md`, `--control-h-lg` (override with `[data-density="compact"]`)',
    '- Dark mode selector: `.dark` or `[data-theme="dark"]` (sets `color-scheme: dark` for CSS `light-dark()`)',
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
