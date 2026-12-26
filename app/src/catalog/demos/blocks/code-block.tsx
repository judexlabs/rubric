import type { ReactElement } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';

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

export const CODE_BLOCK_DEMO = {
  primary: CodeBlockTitledDemo,
  examples: [CodeBlockPlainDemo],
} as const;
