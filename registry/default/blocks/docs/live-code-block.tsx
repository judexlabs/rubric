'use client';

import type { ReactElement } from 'react';
import { CodeBlock, type CodeBlockProps } from '@/components/rubric/docs/code-block';
import { useHighlightedCode } from '@/lib/highlight/use-highlighted-code';

export interface LiveCodeBlockProps extends Omit<CodeBlockProps, 'tokens' | 'children'> {
  readonly code: string;
  readonly lang?: string;
}

export function LiveCodeBlock({ code, lang, ...rest }: LiveCodeBlockProps): ReactElement {
  const { result, status } = useHighlightedCode(code, lang);
  return <CodeBlock {...rest} tokens={result} data-highlight-status={status} />;
}
