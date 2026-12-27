import type { CatalogItemMeta } from '../../catalog-types.ts';

export const LIVE_CODE_BLOCK_META: CatalogItemMeta = {
  slug: 'live-code-block',
  title: 'Live Code Block',
  kind: 'block',
  group: 'documentation',
  scope: 'module',
  summary:
    'Client-side documentation code block that renders immediate plain-text lines on first paint and progressively highlights code with Shiki.',
  previewMode: 'container',
  examples: [
    {
      id: 'interactive-live-code',
      title: 'Interactive Runtime Highlighting',
      description:
        'Edit TypeScript in the textarea while LiveCodeBlock incrementally updates and highlights tokens.',
      code: `import { useState } from 'react';
import { LiveCodeBlock } from '@/components/rubric/docs/live-code-block';
import { Textarea } from '@/components/ui/textarea';

export function LiveCodeInteractiveExample() {
  const [code, setCode] = useState("const greeting: string = 'hello rubric';\\nconsole.log(greeting);");

  return (
    <div className="flex flex-col gap-3">
      <Textarea
        aria-label="TypeScript source"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        className="font-mono text-xs"
      />
      <LiveCodeBlock code={code} lang="ts" data-title="playground.ts" showLineNumbers />
    </div>
  );
}`,
    },
    {
      id: 'streaming-live-code',
      title: 'Streaming Append Highlighting',
      description:
        'Streams code chunks progressively while preserving existing token spans and respecting prefers-reduced-motion.',
      code: `import { LiveCodeBlock } from '@/components/rubric/docs/live-code-block';

export function LiveCodeStreamingExample({ streamedCode }: { readonly streamedCode: string }) {
  return <LiveCodeBlock code={streamedCode} lang="tsx" data-title="stream.tsx" />;
}`,
    },
  ],
  apis: [
    {
      name: 'LiveCodeBlock',
      description:
        'Client component that delegates async highlighting to useHighlightedCode and renders CodeBlock with data-highlight-status.',
      inherits: "Omit<CodeBlockProps, 'tokens' | 'children'>",
      props: [
        {
          name: 'code',
          type: 'string',
          description: 'Raw source string to tokenize and render.',
        },
        {
          name: 'lang',
          type: 'string',
          defaultValue: "'text'",
          description: 'Language name or alias normalized against RUBRIC_LANGUAGES.',
        },
        {
          name: 'showLineNumbers',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Inherited from CodeBlock; renders CSS counter line numbers on <pre>.',
        },
        {
          name: 'highlightLines',
          type: 'readonly number[]',
          description:
            'Inherited from CodeBlock; 1-based line numbers marked with data-highlighted.',
        },
        {
          name: 'wrap',
          type: 'boolean',
          description: 'Inherited from CodeBlock; controlled word-wrap state.',
        },
        {
          name: 'defaultWrap',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Inherited from CodeBlock; initial uncontrolled word-wrap state.',
        },
        {
          name: 'showWrapToggle',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Inherited from CodeBlock; displays the word-wrap toggle button.',
        },
        {
          name: 'data-title',
          type: 'string',
          description: 'Inherited from CodeBlock; optional filename or caption in the header bar.',
        },
      ],
    },
    {
      name: 'useHighlightedCode',
      description:
        'React hook returning deferred Shiki highlight results and loading/ready status with cancellation on unmount.',
      props: [
        {
          name: 'code',
          type: 'string',
          description: 'Source code string to highlight asynchronously.',
        },
        {
          name: 'lang',
          type: 'string',
          defaultValue: "'text'",
          description: 'Optional language identifier or alias.',
        },
      ],
    },
  ],
  accessibility: {
    roles: [
      'region (on <pre tabIndex={0}> for keyboard-scrollable code regions)',
      'button (word-wrap toggle with aria-pressed and CopyButton inside header or top-right corner)',
    ],
    ariaNotes: [
      'Delegates accessible region labeling, word-wrap toggle semantics, and clipboard live announcements to CodeBlock and CopyButton.',
      'Renders identical plain-text [data-line] DOM during SSR and initial client paint before highlighting resolves.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Focuses the Wrap lines toggle button, CopyButton, and the scrollable <pre> region.',
      },
      {
        key: 'ArrowLeft / ArrowRight',
        behavior: 'Scrolls wide code lines horizontally when <pre> is focused.',
      },
    ],
    focusAndMotion: [
      'Uses focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset on <pre>.',
      'Streaming demos and consumers honor prefers-reduced-motion: reduce by displaying full code immediately without timed chunks.',
    ],
    narrowScreenNotes: [
      'Inherits overflow-x-auto with rubric-scroll inside an overflow-hidden container so wide lines never cause horizontal page overflow.',
    ],
  },
};
