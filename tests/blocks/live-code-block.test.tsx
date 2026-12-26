import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { LiveCodeBlock } from '@/components/rubric/docs/live-code-block';
import { highlightCode } from '@/lib/highlight/highlighter';

afterEach(() => {
  cleanup();
});

describe('LiveCodeBlock', () => {
  it('renders plain fallback with loading status first, then highlights with ready status', async () => {
    const { container } = render(<LiveCodeBlock code="const a = 1" lang="ts" />);

    const pre = container.querySelector('pre');
    expect(pre?.dataset['highlightStatus']).toBe('loading');
    expect(container.querySelector('[data-line]')).not.toBeNull();
    expect(container.querySelector('.rc-keyword')).toBeNull();

    const keyword = await screen.findByText('const');
    expect(keyword.className).toBe('rc-keyword');
    expect(pre?.dataset['highlightStatus']).toBe('ready');
    expect(pre?.dataset['lang']).toBe('typescript');
  });

  it('matches SSR output with initial client render before effects settle', () => {
    const ssrHtml = renderToString(<LiveCodeBlock code="x" lang="ts" />);
    const ssrDoc = new DOMParser().parseFromString(ssrHtml, 'text/html');
    const ssrPre = ssrDoc.querySelector('pre');
    expect(ssrPre).not.toBeNull();

    const { container } = render(<LiveCodeBlock code="x" lang="ts" />);
    const clientPre = container.querySelector('pre');
    expect(clientPre).not.toBeNull();
    expect(clientPre?.innerHTML).toBe(ssrPre?.innerHTML);
  });

  it('updates cleanly on rapid code changes and settles on the latest text', async () => {
    const { container, rerender } = render(<LiveCodeBlock code="a" lang="ts" />);
    rerender(<LiveCodeBlock code="const b" lang="ts" />);

    const pre = container.querySelector('pre');
    await waitFor(() => {
      expect(pre?.dataset['highlightStatus']).toBe('ready');
      expect(pre?.textContent).toBe('const b');
    });
    expect(container.querySelector('.rc-keyword')?.textContent).toBe('const');
  });

  it('ignores async highlight completion after immediate unmount without console errors', async () => {
    const consoleErrors: unknown[] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      consoleErrors.push(args);
    };

    try {
      const { unmount } = render(<LiveCodeBlock code="const u = 1" lang="ts" />);
      unmount();

      await act(async () => {
        await highlightCode('const u = 1', 'ts');
        await Promise.resolve();
      });

      expect(consoleErrors).toEqual([]);
    } finally {
      console.error = originalError;
    }
  });

  it('switches from ts to text, setting data-lang="text" and stripping all rc-* tokens', async () => {
    const { container, rerender } = render(<LiveCodeBlock code="const a = 1" lang="ts" />);

    const pre = container.querySelector('pre');
    await waitFor(() => {
      expect(pre?.dataset['highlightStatus']).toBe('ready');
    });
    expect(container.querySelector('.rc-keyword')).not.toBeNull();

    rerender(<LiveCodeBlock code="const a = 1" lang="text" />);

    await waitFor(() => {
      expect(pre?.dataset['lang']).toBe('text');
      expect(pre?.dataset['highlightStatus']).toBe('ready');
    });

    const rcElements = [...container.querySelectorAll('[class]')].filter((el) =>
      [...el.classList].some((cls) => cls.startsWith('rc-')),
    );
    expect(rcElements).toHaveLength(0);
  });
});
