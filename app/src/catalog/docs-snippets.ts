import { SITE_ORIGIN } from '../config/routes.ts';

export interface DocsCodeSnippet {
  readonly title: string;
  readonly lang: string;
  readonly code: string;
}

export const DOCS_CODE_SNIPPETS = {
  'install-pnpm': {
    title: 'Terminal',
    lang: 'bash',
    code: `pnpm dlx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
  },
  'install-npx': {
    title: 'Terminal',
    lang: 'bash',
    code: `npx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
  },
  'install-bunx': {
    title: 'Terminal',
    lang: 'bash',
    code: `bunx shadcn@latest add ${SITE_ORIGIN}/r/style.json`,
  },
  'install-primitives': {
    title: 'Install primitives and blocks',
    lang: 'bash',
    code: [
      `npx shadcn@latest add ${SITE_ORIGIN}/r/theme-paper.json`,
      `npx shadcn@latest add ${SITE_ORIGIN}/r/button.json`,
      `npx shadcn@latest add ${SITE_ORIGIN}/r/docs.json`,
    ].join('\n'),
  },
  'app-providers': {
    title: 'App root providers',
    lang: 'tsx',
    code: [
      "import { RubricMotionProvider } from '@/lib/motion';",
      "import { ThemeProvider } from '@/lib/theme';",
      '',
      'export function AppProviders({ children }: { children: React.ReactNode }) {',
      '  return (',
      '    <ThemeProvider>',
      '      <RubricMotionProvider>{children}</RubricMotionProvider>',
      '    </ThemeProvider>',
      '  );',
      '}',
    ].join('\n'),
  },
  'highlight-install-runtime': {
    title: 'Terminal',
    lang: 'bash',
    code: `npx shadcn@latest add ${SITE_ORIGIN}/r/live-code-block.json`,
  },
  'highlight-install-mdx': {
    title: 'Terminal',
    lang: 'bash',
    code: `npx shadcn@latest add ${SITE_ORIGIN}/r/rehype-code.json ${SITE_ORIGIN}/r/code-block.json`,
  },
  'highlight-install-tokens': {
    title: 'Terminal',
    lang: 'bash',
    code: `npx shadcn@latest add ${SITE_ORIGIN}/r/code-tokens.json ${SITE_ORIGIN}/r/code-block.json`,
  },
  'mdx-pipeline': {
    title: 'mdx-pipeline.ts',
    lang: 'ts',
    code: [
      "import rehypeStringify from 'rehype-stringify';",
      "import remarkParse from 'remark-parse';",
      "import remarkRehype from 'remark-rehype';",
      "import { unified } from 'unified';",
      "import { rehypeRubricCode } from '@/lib/rehype-code';",
      '',
      'const processor = unified()',
      '  .use(remarkParse)',
      '  .use(remarkRehype)',
      "  .use(rehypeRubricCode, { langs: ['ts', 'tsx', 'bash'] })",
      '  .use(rehypeStringify);',
      '',
      '// MDX component mapping:',
      '// export const mdxComponents = { pre: CodeBlock };',
    ].join('\n'),
  },
  'server-pretokenize': {
    title: 'snippet.tsx',
    lang: 'tsx',
    code: [
      "import { CodeBlock } from '@/components/rubric/docs/code-block';",
      "import type { RubricHighlightResult } from '@/lib/code-tokens/types';",
      "import { highlightCode } from '@/lib/highlight/highlighter';",
      '',
      'export async function loadCode(): Promise<RubricHighlightResult> {',
      "  return highlightCode('export const ok = true;\\nconsole.log(ok);', 'ts');",
      '}',
      '',
      'export function Snippet({ tokens }: { readonly tokens: RubricHighlightResult }) {',
      '  return (',
      '    <CodeBlock data-title="snippet.ts" tokens={tokens} showLineNumbers highlightLines={[2]} />',
      '  );',
      '}',
    ].join('\n'),
  },
} as const satisfies Record<string, DocsCodeSnippet>;

export type DocsCodeSnippetId = keyof typeof DOCS_CODE_SNIPPETS;
