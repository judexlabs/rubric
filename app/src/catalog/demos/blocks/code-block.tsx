import type { ReactElement } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';

const PRE_TOKENIZED_SAMPLE: RubricHighlightResult = {
  lang: 'typescript',
  lines: [
    [
      ['export', 'keyword'],
      [' ', 'plain'],
      ['const', 'keyword'],
      [' ', 'plain'],
      ['ready', 'variable'],
      [' ', 'plain'],
      ['=', 'punctuation'],
      [' ', 'plain'],
      ['true', 'number'],
      [';', 'punctuation'],
    ],
    [
      ['console', 'variable'],
      ['.', 'punctuation'],
      ['log', 'function'],
      ['(', 'punctuation'],
      ['ready', 'variable'],
      [');', 'punctuation'],
    ],
  ],
};

function CodeBlockTitledDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock data-title="components.json" data-lang="json" className="my-0">
        <code>{`{
  "registries": {
    "@rubric": "https://rubric.judexlabs.com/r/{name}.json"
  }
}`}</code>
      </CodeBlock>
    </div>
  );
}

function CodeBlockPlainDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock data-lang="text" className="my-0">
        <code>pnpm dlx shadcn@latest add https://rubric.judexlabs.com/r/code-block.json</code>
      </CodeBlock>
    </div>
  );
}

function CodeBlockPreTokenizedDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock
        data-title="snippet.ts"
        tokens={PRE_TOKENIZED_SAMPLE}
        showLineNumbers
        highlightLines={[2]}
        className="my-0"
      />
    </div>
  );
}

const WRAPPED_SAMPLE: RubricHighlightResult = {
  lang: 'typescript',
  lines: [
    [
      ['export', 'keyword'],
      [' ', 'plain'],
      ['const', 'keyword'],
      [' ', 'plain'],
      ['registryEndpoint', 'variable'],
      [' ', 'plain'],
      ['=', 'punctuation'],
      [' ', 'plain'],
      ["'https://rubric.judexlabs.com/r/code-block.json?utm_source=docs&mode=wrapped'", 'string'],
      [';', 'punctuation'],
    ],
    [
      ['console', 'variable'],
      ['.', 'punctuation'],
      ['log', 'function'],
      ['(', 'punctuation'],
      ['registryEndpoint', 'variable'],
      [');', 'punctuation'],
    ],
  ],
};

function CodeBlockWrappedDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock
        data-title="command.ts"
        tokens={WRAPPED_SAMPLE}
        showLineNumbers
        defaultWrap
        highlightLines={[1]}
        className="my-0"
      />
    </div>
  );
}

export const CODE_BLOCK_DEMO = {
  primary: CodeBlockTitledDemo,
  examples: [CodeBlockPlainDemo, CodeBlockPreTokenizedDemo, CodeBlockWrappedDemo],
} as const;
