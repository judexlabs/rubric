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

  it('hides the header and floats action buttons when tokens lang is text without data-title', () => {
    const tokens: RubricHighlightResult = {
      lang: 'text',
      lines: [[['hello', 'plain']]],
    };

    const { container } = render(<CodeBlock tokens={tokens} />);

    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
    const pre = container.querySelector('pre');
    expect(pre?.dataset['lang']).toBe('text');
    expect(pre?.className).toContain('pr-20');

    const actions = container.querySelector('[data-slot="code-block-actions"]');
    expect(actions).not.toBeNull();
    expect(actions?.className).toContain('absolute');
    expect(actions?.className).toContain('top-2');
    expect(actions?.className).toContain('right-2');

    const wrapButton = screen.getByRole('button', { name: 'Wrap lines' });
    expect(wrapButton.getAttribute('aria-pressed')).toBe('false');
    expect(wrapButton.className).toContain('bg-background');
    expect(wrapButton.className).toContain('border-border');
    expect(wrapButton.parentElement).toBe(actions);

    const copyButton = screen.getByRole('button', { name: 'Copy code' });
    expect(copyButton.className).toContain('bg-background');
    expect(copyButton.className).toContain('border-border');
    expect(copyButton.parentElement?.parentElement).toBe(actions);
  });

  it('toggles word wrapping in uncontrolled mode and updates header button styling', async () => {
    const user = userEvent.setup();
    const tokens: RubricHighlightResult = {
      lang: 'typescript',
      lines: [
        [
          ['const', 'keyword'],
          [' longLine = "example";', 'plain'],
        ],
      ],
    };

    const { container } = render(<CodeBlock data-title="wrap.ts" tokens={tokens} />);
    const pre = container.querySelector('pre');
    const wrapButton = screen.getByRole('button', { name: 'Wrap lines' });

    expect(wrapButton.getAttribute('aria-pressed')).toBe('false');
    expect(pre?.hasAttribute('data-wrap')).toBe(false);
    expect(pre?.className).not.toContain('whitespace-pre-wrap');

    await user.click(wrapButton);
    expect(wrapButton.getAttribute('aria-pressed')).toBe('true');
    expect(wrapButton.className).toContain('bg-background');
    expect(wrapButton.className).toContain('border-border');
    expect(pre?.hasAttribute('data-wrap')).toBe(true);
    expect(pre?.className).toContain('whitespace-pre-wrap');

    await user.click(wrapButton);
    expect(wrapButton.getAttribute('aria-pressed')).toBe('false');
    expect(wrapButton.className).not.toContain('bg-background');
    expect(pre?.hasAttribute('data-wrap')).toBe(false);
  });

  it('honors defaultWrap and still copies original unwrapped text to the clipboard', async () => {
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
      lang: 'bash',
      lines: [[['echo one two three four five', 'plain']], [['ls -la', 'plain']]],
    };

    try {
      const { container } = render(<CodeBlock data-title="run.sh" tokens={tokens} defaultWrap />);
      const pre = container.querySelector('pre');
      const wrapButton = screen.getByRole('button', { name: 'Wrap lines' });

      expect(wrapButton.getAttribute('aria-pressed')).toBe('true');
      expect(pre?.hasAttribute('data-wrap')).toBe(true);

      await user.click(screen.getByRole('button', { name: 'Copy code' }));
      await waitFor(() => {
        expect(copied).toEqual(['echo one two three four five\nls -la']);
      });
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
    }
  });

  it('supports controlled wrap and onWrapChange without mutating data-wrap internally', async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];

    const { container, rerender } = render(
      <CodeBlock
        data-lang="text"
        wrap={false}
        onWrapChange={(next) => {
          changes.push(next);
        }}
      >
        <code>{'controlled line'}</code>
      </CodeBlock>,
    );

    const pre = container.querySelector('pre');
    const wrapButton = screen.getByRole('button', { name: 'Wrap lines' });
    expect(wrapButton.getAttribute('aria-pressed')).toBe('false');
    expect(pre?.hasAttribute('data-wrap')).toBe(false);

    await user.click(wrapButton);
    expect(changes).toEqual([true]);
    expect(wrapButton.getAttribute('aria-pressed')).toBe('false');
    expect(pre?.hasAttribute('data-wrap')).toBe(false);

    rerender(
      <CodeBlock
        data-lang="text"
        wrap={true}
        onWrapChange={(next) => {
          changes.push(next);
        }}
      >
        <code>{'controlled line'}</code>
      </CodeBlock>,
    );
    expect(wrapButton.getAttribute('aria-pressed')).toBe('true');
    expect(pre?.hasAttribute('data-wrap')).toBe(true);
  });

  it('hides the wrap toggle when showWrapToggle={false} and restores pr-12 padding', () => {
    const { container } = render(
      <CodeBlock data-lang="text" showWrapToggle={false}>
        <code>{'plain line'}</code>
      </CodeBlock>,
    );

    expect(container.querySelector('[data-slot="code-block-wrap-toggle"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeTruthy();
    const pre = container.querySelector('pre');
    expect(pre?.className).toContain('pr-12');
    expect(pre?.className).not.toContain('pr-20');
  });

  it('applies custom wrapLabel to aria-label and title', () => {
    render(
      <CodeBlock data-lang="text" wrapLabel="Toggle soft wrap">
        <code>{'custom label'}</code>
      </CodeBlock>,
    );

    const wrapButton = screen.getByRole('button', { name: 'Toggle soft wrap' });
    expect(wrapButton.getAttribute('title')).toBe('Toggle soft wrap');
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
