import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';

afterEach(() => {
  cleanup();
});

describe('CodeBlock', () => {
  it('renders pre-tokenized lines with line numbers, highlights, normalized lang, and clean textContent', async () => {
    const user = userEvent.setup();
    const originalClipboard = navigator.clipboard;
    const copied: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          copied.push(value);
        },
      },
    });

    const tokens: RubricHighlightResult = {
      lang: 'typescript',
      lines: [[['const', 'keyword']], [['x', 'plain']]],
    };

    try {
      const { container } = render(
        <CodeBlock tokens={tokens} showLineNumbers highlightLines={[1]} />,
      );

      const wrapper = container.querySelector('[data-slot="code-block"]');
      expect(wrapper?.className).toContain('bg-(--rubric-code-bg)');
      expect(wrapper?.className).not.toContain('bg-muted/40');

      const header = container.querySelector('[data-slot="code-block-header"]');
      expect(header).not.toBeNull();
      expect(header?.textContent).toContain('typescript');

      const pre = container.querySelector('pre');
      expect(pre?.dataset['lang']).toBe('typescript');
      expect(pre?.hasAttribute('data-line-numbers')).toBe(true);
      expect(pre?.textContent).toBe('const\nx');

      const lines = container.querySelectorAll('[data-line]');
      expect(lines).toHaveLength(2);
      expect(lines[0]?.hasAttribute('data-highlighted')).toBe(true);
      expect(lines[1]?.hasAttribute('data-highlighted')).toBe(false);
      expect(container.querySelector('.rc-keyword')?.textContent).toBe('const');

      await user.click(screen.getByRole('button', { name: 'Copy code' }));
      await waitFor(() => {
        expect(copied).toEqual(['const\nx']);
      });
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
    }
  });

  it('hides the header and floats the copy button when tokens lang is text without data-title', () => {
    const tokens: RubricHighlightResult = {
      lang: 'text',
      lines: [[['hello', 'plain']]],
    };

    const { container } = render(<CodeBlock tokens={tokens} />);

    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
    expect(container.querySelector('pre')?.dataset['lang']).toBe('text');

    const copyButton = screen.getByRole('button', { name: 'Copy code' });
    expect(copyButton.className).toContain('bg-background');
    expect(copyButton.className).toContain('border-border');
    expect(copyButton.parentElement?.className).toContain('absolute');
    expect(copyButton.parentElement?.className).toContain('top-2');
    expect(copyButton.parentElement?.className).toContain('right-2');
  });

  it('normalizes language aliases on the children path and hides unknown language headers', () => {
    const { container } = render(
      <div>
        <CodeBlock data-lang="ts">
          <code>{'const a = 1;\n'}</code>
        </CodeBlock>
        <CodeBlock data-lang="foo">
          <code>{'unknown lang\n'}</code>
        </CodeBlock>
      </div>,
    );

    const blocks = container.querySelectorAll('[data-slot="code-block"]');
    expect(blocks).toHaveLength(2);

    const tsBlock = blocks[0];
    const tsHeader = tsBlock?.querySelector('[data-slot="code-block-header"]');
    expect(tsHeader?.textContent).toContain('typescript');
    expect(tsBlock?.querySelector('pre')?.dataset['lang']).toBe('typescript');

    const fooBlock = blocks[1];
    expect(fooBlock?.querySelector('[data-slot="code-block-header"]')).toBeNull();
    expect(fooBlock?.querySelector('pre')?.dataset['lang']).toBe('text');
  });

  it('prefers tokens over children and warns in non-production when both are passed', () => {
    const warnings: unknown[] = [];
    const originalWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      warnings.push(args);
    };

    const tokens: RubricHighlightResult = {
      lang: 'bash',
      lines: [[['echo ok', 'plain']]],
    };

    try {
      const { container } = render(
        <CodeBlock tokens={tokens}>
          <code>{'fallback text'}</code>
        </CodeBlock>,
      );

      const pre = container.querySelector('pre');
      expect(pre?.textContent).toBe('echo ok');
      expect(pre?.dataset['lang']).toBe('bash');
      expect(warnings.length).toBe(1);
    } finally {
      console.warn = originalWarn;
    }
  });
});
