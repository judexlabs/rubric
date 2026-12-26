import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { describe, expect, it } from 'vite-plus/test';
import { rehypeRubricCode } from '@/lib/rehype-code';

async function renderMarkdown(md: string, langs: readonly string[]): Promise<string> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeRubricCode, { langs })
    .use(rehypeStringify);
  const file = await processor.process(md);
  return String(file);
}

describe('rehypeRubricCode unloaded alias fallback', () => {
  it('falls back to text for unloaded aliases while highlighting loaded aliases', async () => {
    const markdown = ['```py', 'def greet(): pass', '```', '', '```ts', 'const a = 1', '```'].join(
      '\n',
    );

    const html = await renderMarkdown(markdown, ['ts']);
    const template = document.createElement('template');
    template.innerHTML = html;
    const pres = template.content.querySelectorAll('pre');

    expect(html).not.toContain('style=');
    expect(pres).toHaveLength(2);

    const pyPre = pres[0];
    expect(pyPre?.getAttribute('data-lang')).toBe('text');
    expect(pyPre?.querySelector('[class^="rc-"]')).toBeNull();
    expect(pyPre?.querySelector('code')?.innerHTML).toBe(
      '<span data-line="">def greet(): pass</span>',
    );

    const tsPre = pres[1];
    expect(tsPre?.getAttribute('data-lang')).toBe('typescript');
    expect(tsPre?.querySelector('.rc-keyword')?.textContent).toBe('const');
  });
});
