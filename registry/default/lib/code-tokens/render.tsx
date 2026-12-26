import type { ReactNode } from 'react';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';

export interface RenderTokenLinesOptions {
  readonly highlightLines?: readonly number[];
}

export function renderTokenLines(
  result: RubricHighlightResult,
  options?: RenderTokenLinesOptions,
): ReactNode {
  const highlighted =
    options?.highlightLines !== undefined ? new Set(options.highlightLines) : null;
  const nodes: ReactNode[] = [];

  for (const [lineIndex, line] of result.lines.entries()) {
    if (lineIndex > 0) {
      nodes.push('\n');
    }
    const isHighlighted = highlighted?.has(lineIndex + 1) ?? false;
    nodes.push(
      <span key={lineIndex} data-line="" data-highlighted={isHighlighted ? '' : undefined}>
        {line.map(([text, kind], tokenIndex) =>
          kind === 'plain' ? (
            text
          ) : (
            <span key={tokenIndex} className={`rc-${kind}`}>
              {text}
            </span>
          ),
        )}
      </span>,
    );
  }

  return nodes;
}
