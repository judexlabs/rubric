import type { EnrichedCatalogItem } from './catalog-types.ts';
import { CODE_SYNTAX_TOKENS } from './code-syntax-data.ts';
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
  TYPOGRAPHY_SPECS,
} from './design-system-data.ts';
import { BLOCK_SCENES, COMPONENT_GROUPS } from './groups.ts';
import type { ExportApiSpec } from './schema.ts';
import { SITE_ORIGIN } from '../config/routes.ts';

const GROUP_LABEL_BY_ID = new Map<string, string>([
  ...COMPONENT_GROUPS.map((group): readonly [string, string] => [group.id, group.label]),
  ...BLOCK_SCENES.map((scene): readonly [string, string] => [scene.id, scene.label]),
]);

function escapeTableCell(value: string): string {
  return value.replaceAll('|', '\\|').replaceAll(/\r?\n/g, ' ').trim();
}

function renderTable(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const headerLine = `| ${headers.map(escapeTableCell).join(' | ')} |`;
  const dividerLine = `| ${headers.map(() => '---').join(' | ')} |`;
  const bodyLines = rows.map((row) => `| ${row.map(escapeTableCell).join(' | ')} |`);
  return [headerLine, dividerLine, ...bodyLines].join('\n');
}

function renderApiSection(api: ExportApiSpec): string {
  const lines: string[] = [`### \`${api.name}\``, '', api.description];
  if (api.inherits !== undefined) {
    lines.push('', `Inherits: \`${api.inherits}\``);
  }
  if (api.props.length > 0) {
    lines.push(
      '',
      renderTable(
        ['Prop', 'Type', 'Default', 'Description'],
        api.props.map((prop) => [
          `\`${prop.name}\``,
          `\`${prop.type}\``,
          prop.defaultValue !== undefined ? `\`${prop.defaultValue}\`` : '—',
          prop.description,
        ]),
      ),
    );
  } else {
    lines.push('', 'No additional custom props beyond inherited attributes.');
  }
  return lines.join('\n');
}

export function renderCatalogItemMarkdown(item: EnrichedCatalogItem): string {
  const routePrefix = item.kind === 'component' ? '/components' : '/blocks';
  const canonicalUrl = `${SITE_ORIGIN}${routePrefix}/${item.slug}`;
  const mirrorUrl = `${canonicalUrl}.md`;
  const groupLabel = GROUP_LABEL_BY_ID.get(item.group) ?? item.group;

  const metaLines: string[] = [
    `- **Registry Type:** \`${item.registryType}\``,
    `- **${item.kind === 'component' ? 'Group' : 'Scene'}:** ${groupLabel}`,
    `- **Canonical URL:** ${canonicalUrl}`,
    `- **Markdown Mirror:** ${mirrorUrl}`,
    `- **Registry Endpoint:** \`${item.installUrl}\``,
  ];

  if (item.dependencies.length > 0) {
    metaLines.push(
      `- **NPM Dependencies:** ${item.dependencies.map((dep) => `\`${dep}\``).join(', ')}`,
    );
  }
  if (item.registryDependencies.length > 0) {
    metaLines.push(
      `- **Registry Dependencies:** ${item.registryDependencies.map((dep) => `\`${dep}\``).join(', ')}`,
    );
  }
  if (item.files.length > 0) {
    metaLines.push(`- **Files:** ${item.files.map((file) => `\`${file}\``).join(', ')}`);
  }
  if (item.bundledModules !== undefined && item.bundledModules.length > 0) {
    metaLines.push(
      `- **Bundled Modules (${item.bundledModules.length}):** ${item.bundledModules.map((mod) => `\`${mod}\``).join(', ')}`,
    );
  }

  const examplesSection = item.examples
    .map((example) =>
      [
        `### ${example.title}`,
        '',
        example.description,
        '',
        '```tsx',
        example.code.trimEnd(),
        '```',
      ].join('\n'),
    )
    .join('\n\n');

  const propsSection = item.apis.map(renderApiSection).join('\n\n');

  const keyboardTable = renderTable(
    ['Key', 'Behavior'],
    item.accessibility.keyboard.map((binding) => [`\`${binding.key}\``, binding.behavior]),
  );

  const accessibilitySection = [
    '### Roles',
    '',
    ...item.accessibility.roles.map((role) => `- ${role}`),
    '',
    '### ARIA Notes',
    '',
    ...item.accessibility.ariaNotes.map((note) => `- ${note}`),
    '',
    '### Keyboard Interactions',
    '',
    keyboardTable,
    '',
    '### Focus & Motion',
    '',
    ...item.accessibility.focusAndMotion.map((note) => `- ${note}`),
    '',
    '### Narrow-Viewport Behavior',
    '',
    ...item.accessibility.narrowScreenNotes.map((note) => `- ${note}`),
  ].join('\n');

  return [
    `# ${item.title}`,
    '',
    `> ${item.summary}`,
    '',
    ...metaLines,
    '',
    '## Installation',
    '',
    '```bash',
    `npx shadcn@latest add ${item.installUrl}`,
    '```',
    '',
    '## Examples',
    '',
    examplesSection,
    '',
    '## Props',
    '',
    propsSection,
    '',
    '## Accessibility',
    '',
    accessibilitySection,
    '',
  ].join('\n');
}

export function renderDesignSystemMarkdown(): string {
  const colorTable = renderTable(
    [
      'Token',
      'CSS Variable',
      'Neutral Light',
      'Neutral Dark',
      'Paper Light',
      'Paper Dark',
      'Usage',
    ],
    COLOR_TOKENS.map((token) => [
      `\`${token.token}\``,
      `\`${token.cssVar}\``,
      `\`${token.neutralLight}\``,
      `\`${token.neutralDark}\``,
      `\`${token.paperLight}\``,
      `\`${token.paperDark}\``,
      token.usage,
    ]),
  );

  const typographyTable = renderTable(
    ['Specimen', 'Token / Class', 'Source / Rule', 'Usage'],
    TYPOGRAPHY_SPECS.map((spec) => [
      spec.name,
      `\`${spec.tokenOrClass}\``,
      `\`${spec.source}\``,
      spec.usage,
    ]),
  );

  const densityTable = renderTable(
    ['Token', 'Category', 'Default', 'Compact', 'Usage'],
    DENSITY_TOKENS.map((token) => [
      `\`${token.token}\``,
      `\`${token.category}\``,
      `\`${token.defaultValue}\``,
      `\`${token.compactValue}\``,
      token.usage,
    ]),
  );

  const motionTable = renderTable(
    ['Preset', 'Kind', 'Parameters', 'Usage'],
    MOTION_SPECS.map((spec) => [
      `\`RUBRIC_MOTION.${spec.name}\``,
      `\`${spec.kind}\``,
      `\`${spec.parameters}\``,
      spec.usage,
    ]),
  );

  const responsiveList = RESPONSIVE_RULES.map(
    (rule) => `- **${rule.title}** (\`${rule.id}\`): ${rule.contract}`,
  ).join('\n');

  const codeSyntaxTable = renderTable(
    ['Token', 'CSS Variable', 'Class', 'Usage'],
    CODE_SYNTAX_TOKENS.map((token) => [
      `\`${token.kind}\``,
      `\`${token.cssVar}\``,
      `\`.rc-${token.kind}\``,
      token.usage,
    ]),
  );

  const invariantsTable = renderTable(
    ['Forbidden Pattern', 'Category', 'Reason', 'Replacement'],
    FORBIDDEN_PATTERNS.map((item) => [
      `\`${item.pattern}\``,
      `\`${item.category}\``,
      item.reason,
      item.replacement,
    ]),
  );

  return [
    '# Rubric Design System',
    '',
    '> Standalone OKLCH token architecture, density-bound control heights, Motion spring presets, responsive viewport contracts, and non-negotiable architectural invariants.',
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/design-system`,
    `- **Markdown Mirror:** ${SITE_ORIGIN}/design-system.md`,
    '- **Base Style Package:** `@rubric/style` (pure neutral OKLCH light & dark)',
    '- **Optional Theme Override:** `@rubric/theme-paper` (warm Paper light & Obsidian dark)',
    '',
    '## Color & Surface Tokens',
    '',
    'Activate dark mode via `.dark` or `[data-theme="dark"]` on `<html>`.',
    '',
    colorTable,
    '',
    '## Typography & Numeric Rhythm',
    '',
    'Self-host `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono` (zero external font CDNs). Use `.rubric-prose` for scoped documentation copy and `.rubric-numeric` (`font-variant-numeric: tabular-nums`) for aligned numeric columns.',
    '',
    typographyTable,
    '',
    '## Density & Radii',
    '',
    'Apply `data-density="compact"` on `<html>` or a subtree container to tighten control heights across all buttons and form controls. Base `--radius` defaults to `0.5rem`.',
    '',
    densityTable,
    '',
    '## Motion System',
    '',
    'Import `RUBRIC_MOTION`, `useRubricTransition`, `RubricMotionProvider`, and `OverlayOpenProvider` from `@/lib/motion`. All transitions honor `prefers-reduced-motion: reduce`.',
    '',
    motionTable,
    '',
    '## Responsive & Narrow-Viewport Contracts',
    '',
    responsiveList,
    '',
    '## Code syntax',
    '',
    'Syntax highlighting emits semantic `.rc-*` classes mapped to 14 non-plain `--rubric-code-*` variables (plus `--rubric-code-bg` and three line-surface overlays: `--rubric-code-line-highlight`, `--rubric-code-inserted-bg`, and `--rubric-code-deleted-bg`) across Neutral Light, Neutral Dark, Paper Light, and Paper Dark with zero inline `style="color:"` attributes.',
    '',
    codeSyntaxTable,
    '',
    '## Architectural Invariants',
    '',
    invariantsTable,
    '',
  ].join('\n');
}

export function renderDocsMarkdown(): string {
  return [
    '# Rubric Documentation',
    '',
    '> Setup guide for installing `@rubric` components via the shadcn CLI, configuring themes and density, applying Motion presets, and consuming Agent Markdown mirrors.',
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/docs`,
    `- **Markdown Mirror:** ${SITE_ORIGIN}/docs.md`,
    '',
    '## CLI Setup & Installation',
    '',
    'Rubric ships as a standalone shadcn-compatible registry built on `@base-ui/react`, `motion`, Tailwind CSS v4, and pure neutral OKLCH tokens. Install `@rubric/style` first, then add any UI primitive or composable block:',
    '',
    '```bash',
    `# 1. Base OKLCH tokens, density variables, and .rubric-* utility classes`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
    '',
    `# 2. Optional warm Paper & Obsidian theme preset`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/theme-paper.json`,
    '',
    `# 3. Individual Layer 1 UI primitives`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/button.json`,
    '',
    `# 4. Complete 16-file documentation shell`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/docs.json`,
    '```',
    '',
    'Core shared libraries (`@rubric/utils`, `@rubric/motion`, `@rubric/theme`) are pulled automatically as registry dependencies whenever required by a component.',
    '',
    '## Theming & Density',
    '',
    '- Wrap your application root in `ThemeProvider` (`@/lib/theme`) and read or update preferences (`light` | `dark` | `system`) with `useTheme()`.',
    '- Dark tokens bind to both `.dark` and `[data-theme="dark"]` selectors.',
    '- Switch any page or panel to compact density by setting `data-density="compact"` on `<html>` or a wrapper element; `--control-h-xs` through `--control-h-lg` scale automatically.',
    '- Self-host `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono` rather than loading external font CDNs.',
    '',
    '## Motion System',
    '',
    '- Wrap the app in `RubricMotionProvider` (`@/lib/motion`) so `MotionConfig reducedMotion="user"` applies globally.',
    '- Use `RUBRIC_MOTION` (`snappy`, `tactile`, `sheet`, `fade`) via `useRubricTransition()` for spring physics and reduced-motion fallbacks.',
    '- Overlays (`Dialog`, `Sheet`, `DropdownMenu`, `Popover`, `Tooltip`) bridge Base UI state into Motion `AnimatePresence` via `useControllableOpen` and `OverlayOpenProvider`.',
    '',
    '## Code highlighting',
    '',
    'All three highlighting paths share one DOM contract (`<code><span data-line="">...</span></code>`) using `.rc-<kind>` classes styled by `--rubric-code-*` variables—never inline `style="color:"` attributes. Static pages ship zero Shiki bytes to the browser.',
    '',
    '### Install Combinations',
    '',
    '- **Runtime highlighting only:** install `@rubric/live-code-block` (pulls `@rubric/highlight`, `@rubric/code-tokens`, and `@rubric/code-block`).',
    '- **Build-time MDX:** install `@rubric/rehype-code` and `@rubric/code-block`.',
    '- **Pre-tokenized display only:** install `@rubric/code-tokens` and `@rubric/code-block` (zero `shiki` dependency in client bundles).',
    '',
    '```bash',
    `# Runtime highlighting (editable / streaming code)`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/live-code-block.json`,
    '',
    `# Build-time MDX pipeline`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/rehype-code.json ${SITE_ORIGIN}/r/code-block.json`,
    '',
    `# Display pre-tokenized results only`,
    `npx shadcn@latest add ${SITE_ORIGIN}/r/code-tokens.json ${SITE_ORIGIN}/r/code-block.json`,
    '```',
    '',
    '### MDX Integration (`rehypeRubricCode`)',
    '',
    '```ts',
    `import rehypeStringify from 'rehype-stringify';`,
    `import remarkParse from 'remark-parse';`,
    `import remarkRehype from 'remark-rehype';`,
    `import { unified } from 'unified';`,
    `import { rehypeRubricCode } from '@/lib/rehype-code';`,
    '',
    'const processor = unified()',
    '  .use(remarkParse)',
    '  .use(remarkRehype)',
    "  .use(rehypeRubricCode, { langs: ['ts', 'tsx', 'bash'] })",
    '  .use(rehypeStringify);',
    '',
    '// In MDX components, map `pre` to `CodeBlock`:',
    '// export const mdxComponents = { pre: CodeBlock };',
    '```',
    '',
    '### Server Pre-tokenization (`highlightCode`)',
    '',
    '```tsx',
    `import { CodeBlock } from '@/components/rubric/docs/code-block';`,
    `import type { RubricHighlightResult } from '@/lib/code-tokens/types';`,
    `import { highlightCode } from '@/lib/highlight/highlighter';`,
    '',
    'export async function loadCode(): Promise<RubricHighlightResult> {',
    "  return highlightCode('export const ok = true;\\nconsole.log(ok);', 'ts');",
    '}',
    '',
    'export function Snippet({ tokens }: { readonly tokens: RubricHighlightResult }) {',
    '  return <CodeBlock data-title="snippet.ts" tokens={tokens} showLineNumbers highlightLines={[2]} />;',
    '}',
    '```',
    '',
    'For editable or streaming snippets, render `LiveCodeBlock` (`/blocks/live-code-block`) or call `useHighlightedCode(code, lang)` directly.',
    '',
    '## Agent Markdown Mirrors (.md)',
    '',
    'Every content page on Rubric publishes a deterministic UTF-8 Markdown mirror alongside its HTML route so AI agents and CLI tools can inspect exact install commands, props, and accessibility contracts without scraping DOM markup:',
    '',
    `- Index discovery: [${SITE_ORIGIN}/llms.txt](${SITE_ORIGIN}/llms.txt) (\`/llms.txt\`)`,
    `- Home overview: [${SITE_ORIGIN}/index.md](${SITE_ORIGIN}/index.md) (\`/index.md\`)`,
    `- Design system tokens & invariants: [${SITE_ORIGIN}/design-system.md](${SITE_ORIGIN}/design-system.md) (\`/design-system.md\`)`,
    `- Component catalog: [${SITE_ORIGIN}/components.md](${SITE_ORIGIN}/components.md) (\`/components.md\`) and \`/components/{slug}.md\``,
    `- Block catalog: [${SITE_ORIGIN}/blocks.md](${SITE_ORIGIN}/blocks.md) (\`/blocks.md\`) and \`/blocks/{slug}.md\``,
    `- Setup documentation: [${SITE_ORIGIN}/docs.md](${SITE_ORIGIN}/docs.md) (\`/docs.md\`)`,
    '',
  ].join('\n');
}
