import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CODE_BLOCK_META: CatalogItemMeta = {
  slug: 'code-block',
  title: 'Code Block',
  kind: 'block',
  group: 'documentation',
  scope: 'module',
  summary:
    'Scrollable documentation code block that extracts nested React/Shiki text nodes for CopyButton and renders optional title or language header bars.',
  previewMode: 'container',
  examples: [
    {
      id: 'titled-code-block',
      title: 'Titled Code Block',
      description: 'Displays a header bar with filename and right-aligned CopyButton.',
      code: `import { CodeBlock } from '@/components/rubric/docs/code-block';

export function CodeBlockTitledExample() {
  return (
    <CodeBlock data-title="components.json" data-lang="json">
      <code className="language-json">{JSON.stringify({ registries: { '@rubric': 'https://rubric.judexlabs.com/r/{name}.json' } }, null, 2)}</code>
    </CodeBlock>
  );
}`,
    },
    {
      id: 'minimal-code-block',
      title: 'Plain Code Block',
      description:
        'When no title or non-text language is set, CopyButton floats in the top-right corner with automatic right padding.',
      code: `import { CodeBlock } from '@/components/rubric/docs/code-block';

export function CodeBlockPlainExample() {
  return (
    <CodeBlock data-lang="text">
      <code>pnpm registry:build && pnpm registry:check</code>
    </CodeBlock>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'CodeBlock',
      description:
        'Preformatted code container with recursive ReactNode text extraction, language class detection, and integrated CopyButton.',
      inherits: "ComponentProps<'pre'>",
      props: [
        {
          name: 'data-title',
          type: 'string',
          description: 'Optional filename or caption displayed in the top header bar.',
        },
        {
          name: 'data-lang',
          type: 'string',
          description:
            'Language identifier used as fallback header label (unless "text") and reflected on the <pre> element.',
        },
        {
          name: 'aria-label',
          type: 'string',
          description:
            'Custom accessible region name; defaults to "<headerLabel> code block" or "Code block".',
        },
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Code content (plain string, <code>, or Shiki-highlighted spans).',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes merged onto the scrollable <pre> element.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['region (on <pre tabIndex={0}> for keyboard-scrollable code regions)'],
    ariaNotes: [
      'Focusable <pre> region includes a descriptive aria-label derived from data-title or data-lang.',
      'Recursively extracts plain text from nested Shiki <span> elements so CopyButton copies clean source without HTML markup.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Focuses CopyButton and the scrollable <pre> region.' },
      {
        key: 'ArrowLeft / ArrowRight',
        behavior: 'Scrolls long code lines horizontally when <pre> is focused.',
      },
    ],
    focusAndMotion: [
      'Uses focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset on the scrollable <pre> container.',
      'Delegates clipboard icon animation to CopyButton.',
    ],
    narrowScreenNotes: [
      'Applies overflow-x-auto with rubric-scroll inside an overflow-hidden rounded border so wide code lines never push page width.',
    ],
  },
};
