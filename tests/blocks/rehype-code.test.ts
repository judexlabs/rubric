import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { describe, expect, it } from 'vite-plus/test';
import { rehypeRubricCode } from '@/lib/rehype-code';

async function renderMarkdown(md: string, langs?: readonly string[]): Promise<string> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeRubricCode, langs !== undefined ? { langs } : undefined)
    .use(rehypeStringify);
  const file = await processor.process(md);
  return String(file);
}

function parseHtml(html: string): DocumentFragment {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

describe('rehypeRubricCode', () => {
  it('transforms fenced code blocks to the Rubric DOM contract without inline styles', async () => {
    const markdown = [
      '```ts title="a.ts" {2} showLineNumbers',
      'const a = 1',
      'const b = 2',
      '```',
      '',
      '```foo',
      'plain',
      '```',
    ].join('\n');

    const html = await renderMarkdown(markdown);

    expect(html).not.toContain('style=');
    expect(html).not.toContain('class="line"');
    expect(html).toContain('class="rubric-code"');
    expect(html).toContain('data-lang="typescript"');
    expect(html).toContain('data-title="a.ts"');
    expect(html).toContain('data-line-numbers');
    expect(html).toContain('rc-keyword');

    const fragment = parseHtml(html);
    const pres = fragment.querySelectorAll('pre');
    expect(pres).toHaveLength(2);

    const tsPre = pres[0];
    const tsCode = tsPre?.querySelector('code');
    expect(tsPre?.getAttribute('class')).toBe('rubric-code');
    expect(tsPre?.getAttribute('data-lang')).toBe('typescript');
    expect(tsPre?.getAttribute('data-title')).toBe('a.ts');
    expect(tsPre?.hasAttribute('data-line-numbers')).toBe(true);
    expect(tsPre?.getAttribute('data-line-numbers')).toBe('');

    const tsLines = tsCode?.querySelectorAll(':scope > [data-line]') ?? [];
    expect(tsLines).toHaveLength(2);
    expect(tsLines[0]?.hasAttribute('data-highlighted')).toBe(false);
    expect(tsLines[1]?.hasAttribute('data-highlighted')).toBe(true);
    expect(tsLines[1]?.getAttribute('data-highlighted')).toBe('');
    expect(tsCode?.innerHTML).toContain('</span>\n<span data-line="" data-highlighted="">');
    expect(tsCode?.lastChild?.nodeType).toBe(Node.ELEMENT_NODE);
    expect(tsCode?.querySelector('span:not([data-line]):not([class])')).toBeNull();

    const fallbackPre = pres[1];
    const fallbackCode = fallbackPre?.querySelector('code');
    expect(fallbackPre?.getAttribute('class')).toBe('rubric-code');
    expect(fallbackPre?.getAttribute('data-lang')).toBe('text');
    expect(fallbackPre?.hasAttribute('data-title')).toBe(false);
    expect(fallbackPre?.hasAttribute('data-line-numbers')).toBe(false);
    expect(fallbackPre?.innerHTML).not.toContain('rc-');
    expect(fallbackCode?.innerHTML).toBe('<span data-line="">plain</span>');
  });

  it('supports highlight ranges, single-quoted titles, empty lines, and ignores meta syntax inside titles', async () => {
    const markdown = [
      "```js title='demo {2} showLineNumbers.js' {1,3-4}",
      'const a = 1',
      '',
      'const c = 3',
      'const d = 4',
      'const e = 5',
      '```',
    ].join('\n');

    const html = await renderMarkdown(markdown);
    const fragment = parseHtml(html);
    const pre = fragment.querySelector('pre');
    const code = pre?.querySelector('code');

    expect(html).not.toContain('style=');
    expect(pre?.getAttribute('data-lang')).toBe('javascript');
    expect(pre?.getAttribute('data-title')).toBe('demo {2} showLineNumbers.js');
    expect(pre?.hasAttribute('data-line-numbers')).toBe(false);

    const lines = code?.querySelectorAll(':scope > [data-line]') ?? [];
    expect(lines).toHaveLength(5);
    expect(Array.from(lines, (line) => line.hasAttribute('data-highlighted'))).toEqual([
      true,
      false,
      true,
      true,
      false,
    ]);
    expect(lines[1]?.innerHTML).toBe('');
    expect(code?.childNodes).toHaveLength(9);
  });

  it('defaults untagged fences to text and accepts a custom langs option', async () => {
    const markdown = ['```', 'hello', '```', '', '```ts', 'const ok = true', '```'].join('\n');
    const html = await renderMarkdown(markdown, ['ts']);
    const fragment = parseHtml(html);
    const pres = fragment.querySelectorAll('pre');

    expect(pres).toHaveLength(2);
    expect(pres[0]?.getAttribute('data-lang')).toBe('text');
    expect(pres[0]?.innerHTML).not.toContain('rc-');
    expect(pres[1]?.getAttribute('data-lang')).toBe('typescript');
    expect(pres[1]?.innerHTML).toContain('rc-keyword');
  });

  it('reuses the initialized transformer across multiple process calls on the same processor', async () => {
    const processor = unified()
      .use(remarkParse)
      .use(remarkRehype)
      .use(rehypeRubricCode, { langs: ['ts'] })
      .use(rehypeStringify);

    const first = String(await processor.process('```ts\nconst a = 1\n```'));
    const second = String(await processor.process('```ts\nlet b = 2\n```'));

    expect(first).toContain('rc-keyword');
    expect(first).toContain('const');
    expect(second).toContain('rc-keyword');
    expect(second).toContain('let');
    expect(first).not.toContain('style=');
    expect(second).not.toContain('style=');
  });

  it('ignores empty titles, unquoted attribute braces, inverted ranges, and evaluates huge ranges safely', async () => {
    const markdown = [
      '```ts title="" foo={1}',
      'const a = 1',
      'const b = 2',
      'const c = 3',
      '```',
      '',
      '```ts {2,10-99999999}',
      'const a = 1',
      'const b = 2',
      'const c = 3',
      '```',
      '',
      '```ts {1} {3} {3-1}',
      'const a = 1',
      'const b = 2',
      'const c = 3',
      '```',
    ].join('\n');

    const html = await renderMarkdown(markdown, ['ts']);
    const fragment = parseHtml(html);
    const pres = fragment.querySelectorAll('pre');

    expect(pres).toHaveLength(3);

    const emptyMetaPre = pres[0];
    expect(emptyMetaPre?.hasAttribute('data-title')).toBe(false);
    const emptyMetaLines = emptyMetaPre?.querySelectorAll('code > [data-line]') ?? [];
    expect(Array.from(emptyMetaLines, (line) => line.hasAttribute('data-highlighted'))).toEqual([
      false,
      false,
      false,
    ]);

    const hugeRangePre = pres[1];
    const hugeRangeLines = hugeRangePre?.querySelectorAll('code > [data-line]') ?? [];
    expect(Array.from(hugeRangeLines, (line) => line.hasAttribute('data-highlighted'))).toEqual([
      false,
      true,
      false,
    ]);

    const adjacentPre = pres[2];
    const adjacentLines = adjacentPre?.querySelectorAll('code > [data-line]') ?? [];
    expect(Array.from(adjacentLines, (line) => line.hasAttribute('data-highlighted'))).toEqual([
      true,
      false,
      true,
    ]);
  });
});
