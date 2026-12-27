import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CODE_BLOCK_META: CatalogItemMeta = {
  slug: 'code-block',
  title: 'Code Block',
  kind: 'block',
  group: 'documentation',
  scope: 'module',
  summary:
    'Scrollable documentation code block rendering pre-tokenized lines with optional line numbers, highlighted lines, word-wrap toggle, title/language headers, and CopyButton text extraction.',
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
    {
      id: 'pre-tokenized-code-block',
      title: 'Pre-tokenized Code Block',
      description:
        'Generate RubricHighlightResult tokens on the server or in a route loader with highlightCode, then pass tokens to CodeBlock with zero runtime Shiki.',
      code: `import { CodeBlock } from '@/components/rubric/docs/code-block';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';
import { highlightCode } from '@/lib/highlight/highlighter';

export async function loadHighlightedSnippet(): Promise<RubricHighlightResult> {
  return highlightCode("export const ready = true;\\nconsole.log(ready);", 'ts');
}

export function CodeBlockPreTokenizedExample({
  tokens,
}: {
  readonly tokens: RubricHighlightResult;
}) {
  return (
    <CodeBlock
      data-title="snippet.ts"
      tokens={tokens}
      showLineNumbers
      highlightLines={[2]}
    />
  );
}`,
    },
    {
      id: 'wrapped-code-block',
      title: 'Wrapped Code Block',
      description:
        'Enables soft line wrapping with defaultWrap and hanging-indent alignment when showLineNumbers is active, while CopyButton continues copying the original unwrapped source.',
      code: `import { CodeBlock } from '@/components/rubric/docs/code-block';

export function CodeBlockWrappedExample() {
  return (
    <CodeBlock data-title="command.ts" data-lang="ts" showLineNumbers defaultWrap>
      <code>{\`export const registryEndpoint = 'https://rubric.judexlabs.com/r/code-block.json?utm_source=docs&mode=wrapped';\`}</code>
    </CodeBlock>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'CodeBlock',
      description:
        'Preformatted code container supporting pre-tokenized RubricHighlightResult rendering, CSS counter line numbers, highlighted lines, word-wrap toggling, fallback ReactNode text extraction, and integrated CopyButton.',
      inherits: "ComponentProps<'pre'>",
      props: [
        {
          name: 'tokens',
          type: 'RubricHighlightResult',
          description:
            'Pre-tokenized line array rendered through renderTokenLines as [data-line] spans with .rc-* classes and zero inline styles.',
        },
        {
          name: 'showLineNumbers',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Adds data-line-numbers to <pre> to display unselectable CSS line counters.',
        },
        {
          name: 'highlightLines',
          type: 'readonly number[]',
          description: '1-based line numbers marked with data-highlighted when rendering tokens.',
        },
        {
          name: 'wrap',
          type: 'boolean',
          description: 'Controlled word-wrap state; overrides internal defaultWrap state when set.',
        },
        {
          name: 'defaultWrap',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial word-wrap state in uncontrolled mode.',
        },
        {
          name: 'onWrapChange',
          type: '(wrapped: boolean) => void',
          description:
            'Callback invoked with the next boolean state when the wrap button is clicked.',
        },
        {
          name: 'showWrapToggle',
          type: 'boolean',
          defaultValue: 'true',
          description:
            'Shows or hides the word-wrap toggle button next to CopyButton in both header and floating layouts.',
        },
        {
          name: 'wrapLabel',
          type: 'string',
          defaultValue: "'Wrap lines'",
          description:
            'Accessible static aria-label and title for the word-wrap toggle button (paired with aria-pressed).',
        },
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
          description:
            'Fallback code content (plain string, <code>, or rehype-transformed spans) rendered when tokens is omitted.',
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
    roles: [
      'region (on <pre tabIndex={0}> for keyboard-scrollable code regions)',
      'button (word-wrap toggle with aria-pressed and CopyButton inside code-block-actions)',
    ],
    ariaNotes: [
      'Focusable <pre> region includes a descriptive aria-label derived from data-title or data-lang.',
      'Word-wrap toggle keeps a constant aria-label (default "Wrap lines") and exposes its state via aria-pressed.',
      'Extracts plain source text via resultToText(tokens) or recursive ReactNode traversal so CopyButton copies clean unwrapped code without HTML markup.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Focuses the Wrap lines toggle button, CopyButton, and the scrollable <pre> region.',
      },
      {
        key: 'Enter / Space',
        behavior:
          'Toggles line wrapping or copies code when the corresponding action button is focused.',
      },
      {
        key: 'ArrowLeft / ArrowRight',
        behavior: 'Scrolls long code lines horizontally when <pre> is focused and wrapping is off.',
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
