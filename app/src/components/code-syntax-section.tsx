import type { ReactElement } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { CODE_SYNTAX_SAMPLE_TOKENS, CODE_SYNTAX_TOKENS } from '~/catalog/code-syntax-data';

interface ScopedPreviewCard {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly themeAttr?: 'light' | 'dark';
  readonly presetAttr?: 'paper';
}

const PREVIEW_CARDS: readonly ScopedPreviewCard[] = [
  {
    id: 'neutral-light',
    label: 'Neutral Light',
    description: '@rubric/style :root',
    themeAttr: 'light',
  },
  {
    id: 'neutral-dark',
    label: 'Neutral Dark',
    description: '@rubric/style [data-theme="dark"]',
    themeAttr: 'dark',
  },
  {
    id: 'paper-light',
    label: 'Paper Light',
    description: '@rubric/theme-paper [data-preset="paper"]',
    presetAttr: 'paper',
  },
];

export function CodeSyntaxSection(): ReactElement {
  return (
    <section id="code-syntax" className="scroll-mt-20 space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Code syntax</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Syntax highlighting renders semantic <code className="font-mono text-xs">.rc-*</code>{' '}
          classes mapped to 14 non-plain <code className="font-mono text-xs">--rubric-code-*</code>{' '}
          variables plus <code className="font-mono text-xs">--rubric-code-bg</code> and three
          line-surface overlays—with zero inline{' '}
          <code className="font-mono text-xs">style=&quot;color:&quot;</code> attributes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PREVIEW_CARDS.map((card) => (
          <div
            key={card.id}
            data-theme={card.themeAttr}
            data-preset={card.presetAttr}
            className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-3 text-foreground"
          >
            <div className="flex flex-col gap-0.5 px-0.5">
              <span className="text-xs font-semibold text-foreground">{card.label}</span>
              <code className="truncate font-mono text-[0.6875rem] text-muted-foreground">
                {card.description}
              </code>
            </div>
            <CodeBlock
              data-title="preview.tsx"
              data-lang="tsx"
              tokens={CODE_SYNTAX_SAMPLE_TOKENS}
              showLineNumbers
              highlightLines={[6]}
              className="my-0 text-xs leading-5"
            />
          </div>
        ))}
      </div>

      <ResponsiveTable label="Code syntax token variables">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2.5 font-medium">Token</th>
            <th className="px-3 py-2.5 font-medium">CSS Variable</th>
            <th className="px-3 py-2.5 font-medium">Class</th>
            <th className="px-3 py-2.5 font-medium">Usage</th>
          </tr>
        </thead>
        <tbody>
          {CODE_SYNTAX_TOKENS.map((token) => (
            <tr
              key={token.kind}
              data-testid="code-syntax-token-row"
              className="border-b border-border last:border-b-0"
            >
              <td className="px-3 py-2.5 align-top whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block size-4 shrink-0 rounded-xs border border-border"
                    style={{ backgroundColor: `var(${token.cssVar})` }}
                  />
                  <span className="font-medium text-foreground">{token.kind}</span>
                </div>
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                {token.cssVar}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                .rc-{token.kind}
              </td>
              <td className="min-w-[14rem] px-3 py-2.5 align-top text-xs text-muted-foreground">
                {token.usage}
              </td>
            </tr>
          ))}
        </tbody>
      </ResponsiveTable>
    </section>
  );
}
