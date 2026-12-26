'use client';

import { useDeferredValue, useEffect, useState } from 'react';
import { resolveLanguage, type RubricLanguageId } from '@/lib/code-tokens/language';
import { extendResult, plainResult } from '@/lib/code-tokens/result';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';
import { highlightCode } from '@/lib/highlight/highlighter';

export interface HighlightedCodeState {
  readonly result: RubricHighlightResult;
  readonly status: 'loading' | 'ready';
}

interface StoredHighlightState {
  readonly code: string;
  readonly lang: RubricLanguageId;
  readonly result: RubricHighlightResult;
}

export function useHighlightedCode(code: string, lang?: string): HighlightedCodeState {
  const resolvedLang = resolveLanguage(lang);
  const deferred = useDeferredValue(code);
  const [state, setState] = useState<StoredHighlightState | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    void highlightCode(deferred, resolvedLang).then((result) => {
      if (!cancelled) {
        setState({ code: deferred, lang: resolvedLang, result });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [deferred, resolvedLang]);

  if (state !== undefined && state.code === code && state.lang === resolvedLang) {
    return { result: state.result, status: 'ready' };
  }
  if (state !== undefined && state.lang === resolvedLang) {
    const extended = extendResult(state.result, code);
    if (extended !== undefined) {
      return { result: extended, status: 'loading' };
    }
  }
  return { result: plainResult(code, resolvedLang), status: 'loading' };
}
