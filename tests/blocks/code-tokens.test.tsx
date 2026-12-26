import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { resolveLanguage } from '@/lib/code-tokens/language';
import { renderTokenLines } from '@/lib/code-tokens/render';
import { extendResult, normalizeCode, plainResult, resultToText } from '@/lib/code-tokens/result';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';

afterEach(() => {
  cleanup();
});

describe('resolveLanguage', () => {
  it('resolves canonical ids, aliases, whitespace, casing, and unknown fallbacks', () => {
    expect(resolveLanguage('TS')).toBe('typescript');
    expect(resolveLanguage(' sh ')).toBe('bash');
    expect(resolveLanguage('tsx')).toBe('tsx');
    expect(resolveLanguage('foo')).toBe('text');
    expect(resolveLanguage(undefined)).toBe('text');
    expect(resolveLanguage('yml')).toBe('yaml');
    expect(resolveLanguage('rs')).toBe('rust');
    expect(resolveLanguage('plaintext')).toBe('text');
  });
});

describe('normalizeCode', () => {
  it('normalizes CRLF and CR to LF and strips a single trailing newline', () => {
    expect(normalizeCode('a\r\nb\rc\n')).toBe('a\nb\nc');
    expect(normalizeCode('')).toBe('');
    expect(normalizeCode('\n')).toBe('');
    expect(normalizeCode('a\n\n')).toBe('a\n');
  });
});

describe('plainResult and resultToText', () => {
  it('builds plain token lines with normalized language and empty line arrays', () => {
    expect(plainResult('a\r\n\r\nb', 'ts')).toEqual({
      lang: 'typescript',
      lines: [[['a', 'plain']], [], [['b', 'plain']]],
    });
    expect(plainResult('')).toEqual({
      lang: 'text',
      lines: [[]],
    });
  });

  it('round-trips plainResult through resultToText to match normalizeCode', () => {
    for (const sample of ['x\r\ny', '', '中文 🚀\tz']) {
      expect(resultToText(plainResult(sample))).toBe(normalizeCode(sample));
    }
  });
});

describe('extendResult', () => {
  it('appends suffix plain tokens when resultToText is a prefix of normalized code', () => {
    const prefix: RubricHighlightResult = {
      lang: 'bash',
      lines: [[['echo', 'function']]],
    };

    expect(extendResult(prefix, 'echo hi\nls')).toEqual({
      lang: 'bash',
      lines: [
        [
          ['echo', 'function'],
          [' hi', 'plain'],
        ],
        [['ls', 'plain']],
      ],
    });

    expect(extendResult(prefix, 'cat')).toBeUndefined();
    expect(extendResult(prefix, 'echo\nls\n\npwd')).toEqual({
      lang: 'bash',
      lines: [[['echo', 'function']], [['ls', 'plain']], [], [['pwd', 'plain']]],
    });
    expect(extendResult(prefix, 'echo')).toEqual(prefix);
  });
});

describe('renderTokenLines', () => {
  it('renders DOM contract lines, highlight attributes, token spans, and bare plain text nodes', () => {
    const result: RubricHighlightResult = {
      lang: 'ts',
      lines: [
        [
          ['const', 'keyword'],
          [' x', 'plain'],
        ],
        [],
        [['1', 'number']],
      ],
    };

    const { container } = render(
      <pre>
        <code>{renderTokenLines(result, { highlightLines: [2] })}</code>
      </pre>,
    );

    const code = container.querySelector('code');
    expect(code).not.toBeNull();
    expect(code?.textContent).toBe('const x\n\n1');

    const lineElements = container.querySelectorAll('[data-line]');
    expect(lineElements).toHaveLength(3);
    expect(lineElements[0]?.hasAttribute('data-highlighted')).toBe(false);
    expect(lineElements[1]?.hasAttribute('data-highlighted')).toBe(true);
    expect(lineElements[2]?.hasAttribute('data-highlighted')).toBe(false);

    const keywordSpan = container.querySelector('.rc-keyword');
    expect(keywordSpan?.textContent).toBe('const');
    expect(container.querySelector('.rc-plain')).toBeNull();
    expect(container.querySelectorAll('[style]')).toHaveLength(0);

    const firstLine = lineElements[0];
    expect(firstLine).toBeDefined();
    const childNodes = Array.from(firstLine?.childNodes ?? []);
    expect(childNodes).toHaveLength(2);
    expect(childNodes[0]?.nodeType).toBe(Node.ELEMENT_NODE);
    expect(childNodes[1]?.nodeType).toBe(Node.TEXT_NODE);
    expect(childNodes[1]?.textContent).toBe(' x');
  });
});
