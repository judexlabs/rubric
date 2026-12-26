import { describe, expect, it } from 'vite-plus/test';
import { RUBRIC_LANGUAGES, type RubricLanguageId } from '@/lib/code-tokens/language';
import { normalizeCode, plainResult, resultToText } from '@/lib/code-tokens/result';
import type { RubricHighlightResult, RubricTokenKind } from '@/lib/code-tokens/types';
import { getRubricHighlighter, highlightCode } from '@/lib/highlight/highlighter';
import { kindFromColor } from '@/lib/highlight/theme';

const LANGUAGE_SAMPLES: Readonly<Record<Exclude<RubricLanguageId, 'text'>, string>> = {
  bash: 'echo "hello"',
  css: 'body { color: red; }',
  diff: '+added line',
  go: 'package main',
  html: '<div class="a">hi</div>',
  javascript: 'const x = 1;',
  json: '{"a": 1}',
  jsonc: '{"a": 1} // note',
  jsx: '<div className="a" />',
  markdown: '# Heading',
  mdx: '<Badge label="hi" />',
  python: 'def greet(): return 1',
  rust: 'fn main() { let x = 1; }',
  sql: 'SELECT id FROM users;',
  toml: 'name = "rubric"',
  tsx: '<div className="a" />',
  typescript: 'const x: number = 1;',
  yaml: 'name: rubric',
};

function collectKinds(result: RubricHighlightResult): Set<RubricTokenKind> {
  const kinds = new Set<RubricTokenKind>();
  for (const line of result.lines) {
    for (const [, kind] of line) {
      kinds.add(kind);
    }
  }
  return kinds;
}

describe('highlightCode', () => {
  it('highlights TypeScript keywords, strings, and preserves exact source text', async () => {
    const input = "const a = 'x';";
    const result = await highlightCode(input, 'ts');

    expect(result.lang).toBe('typescript');
    expect(resultToText(result)).toBe(input);

    const tokens = result.lines.flat();
    expect(tokens.some(([text, kind]) => kind === 'keyword' && text === 'const')).toBe(true);
    expect(tokens.some(([text, kind]) => kind === 'string' && text.includes('x'))).toBe(true);
  });

  it('produces expected token kinds for json, diff, tsx, and js snippets', async () => {
    const jsonResult = await highlightCode('{"a": 1}', 'json');
    expect(collectKinds(jsonResult)).toContain('property');
    expect(collectKinds(jsonResult)).toContain('number');

    const diffResult = await highlightCode('+a\n-b', 'diff');
    expect(diffResult.lines).toHaveLength(2);
    expect(diffResult.lines[0]?.some(([, kind]) => kind === 'inserted')).toBe(true);
    expect(diffResult.lines[1]?.some(([, kind]) => kind === 'deleted')).toBe(true);

    const tsxResult = await highlightCode('<div className="a" />', 'tsx');
    expect(collectKinds(tsxResult)).toContain('tag');
    expect(collectKinds(tsxResult)).toContain('attribute');

    const jsResult = await highlightCode('// hi', 'js');
    expect(collectKinds(jsResult)).toContain('comment');
  });

  it('produces at least one non-plain token for every supported non-text language', async () => {
    const nonTextLanguages = RUBRIC_LANGUAGES.filter(
      (lang): lang is Exclude<RubricLanguageId, 'text'> => lang !== 'text',
    );

    for (const lang of nonTextLanguages) {
      const sample = LANGUAGE_SAMPLES[lang];
      const result = await highlightCode(sample, lang);
      expect(result.lang).toBe(lang);
      expect(resultToText(result)).toBe(sample);
      const hasStyledToken = result.lines.some((line) => line.some(([, kind]) => kind !== 'plain'));
      expect(hasStyledToken, `expected non-plain token for language "${lang}"`).toBe(true);
    }
  });

  it('falls back to plainResult for unknown languages and inputs over 100,000 chars', async () => {
    expect(await highlightCode('x', 'foo')).toEqual(plainResult('x'));

    const oversized = 'a'.repeat(100_001);
    expect(await highlightCode(oversized, 'ts')).toEqual(plainResult(oversized, 'ts'));
  });

  it('round-trips through JSON and normalizes CRLF without retaining carriage returns', async () => {
    const input = 'const s = "中文 🚀\t";\r\nlet y';
    const result = await highlightCode(input, 'ts');

    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    expect(resultToText(result)).toBe(normalizeCode(input));
    for (const line of result.lines) {
      for (const [text] of line) {
        expect(text).not.toContain('\r');
      }
    }
  });
});

describe('kindFromColor', () => {
  it('maps valid rubric CSS variable tokens and defaults unknown values to plain', () => {
    expect(kindFromColor('var(--rubric-code-keyword)')).toBe('keyword');
    expect(kindFromColor('#fff')).toBe('plain');
    expect(kindFromColor(undefined)).toBe('plain');
    expect(kindFromColor('var(--rubric-code-unknown)')).toBe('plain');
  });
});

describe('getRubricHighlighter', () => {
  it('returns the same singleton instance across consecutive calls', async () => {
    const first = await getRubricHighlighter(['ts']);
    const second = await getRubricHighlighter(['ts']);
    expect(second).toBe(first);
  });
});
