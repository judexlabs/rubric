import { resolveLanguage } from '@/lib/code-tokens/language';
import type { RubricHighlightResult, RubricTokenLine } from '@/lib/code-tokens/types';

export function normalizeCode(code: string): string {
  const lf = code.replaceAll('\r\n', '\n').replaceAll('\r', '\n');
  return lf.endsWith('\n') ? lf.slice(0, -1) : lf;
}

function toPlainLine(line: string): RubricTokenLine {
  return line.length === 0 ? [] : [[line, 'plain']];
}

export function plainResult(code: string, lang?: string): RubricHighlightResult {
  const normalized = normalizeCode(code);
  return {
    lang: resolveLanguage(lang),
    lines: normalized.split('\n').map(toPlainLine),
  };
}

export function resultToText(result: RubricHighlightResult): string {
  return result.lines.map((line) => line.map(([text]) => text).join('')).join('\n');
}

export function extendResult(
  result: RubricHighlightResult,
  code: string,
): RubricHighlightResult | undefined {
  const prefix = resultToText(result);
  const normalized = normalizeCode(code);
  if (!normalized.startsWith(prefix)) {
    return undefined;
  }
  const suffix = normalized.slice(prefix.length);
  if (suffix.length === 0) {
    return result;
  }
  const [firstSegment = '', ...restSegments] = suffix.split('\n');
  const prefixLines = result.lines.slice(0, -1);
  const lastLine = result.lines.at(-1) ?? [];
  const mergedLastLine: RubricTokenLine =
    firstSegment.length > 0 ? [...lastLine, [firstSegment, 'plain']] : lastLine;

  return {
    lang: result.lang,
    lines: [...prefixLines, mergedLastLine, ...restSegments.map(toPlainLine)],
  };
}
