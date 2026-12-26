import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  DocsSearchDialog,
  type DocsSearchResult,
} from '@/components/rubric/docs/docs-search-dialog';
import {
  normalizeSafeDocsUrl,
  renderSafeMarkedExcerpt,
} from '@/components/rubric/docs/search-helpers';

afterEach(() => {
  cleanup();
});

describe('renderSafeMarkedExcerpt', () => {
  it('renders <mark> nodes safely and strips <img> and <script> tags completely', () => {
    const { container } = render(
      <p>
        {renderSafeMarkedExcerpt(
          'Hello <mark>Rubric</mark> <img src=x onerror=alert(1)><script>bad()</script>',
        )}
      </p>,
    );

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
    expect(container.textContent).not.toContain('alert(1)');
    expect(container.textContent).not.toContain('bad()');

    const mark = container.querySelector('mark');
    expect(mark).not.toBeNull();
    expect(mark?.textContent).toBe('Rubric');
    expect(container.textContent).toContain('Hello ');
    expect(container.textContent).toContain('Rubric');
  });

  it('strips nested tags and untrusted attributes inside <mark>', () => {
    const { container } = render(
      <p>
        {renderSafeMarkedExcerpt('<mark onclick="alert(1)"><img src=x onerror=1>Dialog</mark>')}
      </p>,
    );

    expect(container.querySelector('img')).toBeNull();
    const mark = container.querySelector('mark');
    expect(mark).not.toBeNull();
    expect(mark?.getAttribute('onclick')).toBeNull();
    expect(mark?.textContent).toBe('Dialog');
  });
});

describe('normalizeSafeDocsUrl', () => {
  it('prevents protocol-relative URLs, strips unsafe schemes, and normalizes index.html paths', () => {
    expect(normalizeSafeDocsUrl('//evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('///evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('/\\evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('/\t/evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('/\n/evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('/\r/evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('\u0000//evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('javascript:alert(1)')).toBe('/');
    expect(normalizeSafeDocsUrl('  JaVaScRiPt:alert(1)')).toBe('/');
    expect(normalizeSafeDocsUrl('data:text/html,<script>alert(1)</script>')).toBe('/');
    expect(normalizeSafeDocsUrl('https://evil.example/phish')).toBe('/');
    expect(normalizeSafeDocsUrl('/docs/remand/index.html#rules')).toBe('/docs/remand#rules');
    expect(normalizeSafeDocsUrl('/docs/install.html?tab=pnpm#cli')).toBe(
      '/docs/install?tab=pnpm#cli',
    );
    expect(normalizeSafeDocsUrl('/index.html')).toBe('/');
  });
});

describe('DocsSearchDialog', () => {
  const sampleResults: readonly DocsSearchResult[] = [
    {
      id: 'install',
      url: '/docs/install/index.html',
      title: 'Install Rubric',
      badge: 'Guide',
      excerpt: renderSafeMarkedExcerpt('Run <mark>shadcn</mark> add'),
    },
    {
      id: 'unsafe',
      url: 'javascript:alert(1)',
      title: 'Unsafe Entry',
      excerpt: 'Sanitized target',
    },
  ];

  it('queries onSearch, navigates with ArrowDown/ArrowUp/Enter, and closes on Escape', async () => {
    const user = userEvent.setup();
    const queries: string[] = [];
    const navigated: string[] = [];
    const openStates: boolean[] = [];

    render(
      <DocsSearchDialog
        open
        onOpenChange={(next) => {
          openStates.push(next);
        }}
        onSearch={async (query) => {
          queries.push(query);
          return sampleResults;
        }}
        onNavigate={(url) => {
          navigated.push(url);
        }}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search documentation' });
    await user.type(input, 'ru');

    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeTruthy();
    });

    expect(queries).toEqual(['r', 'ru']);
    expect(input.getAttribute('aria-expanded')).toBe('true');

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0]?.id);
    expect(screen.getByText('shadcn').tagName).toBe('MARK');

    await user.keyboard('{ArrowDown}');
    expect(options[1]?.getAttribute('aria-selected')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[1]?.id);

    await user.keyboard('{ArrowUp}');
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');

    await user.keyboard('{Enter}');
    expect(navigated).toEqual(['/docs/install']);
    expect(openStates).toContain(false);

    openStates.length = 0;
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(openStates).toContain(false);
    });
  });

  it('sanitizes result URLs before rendering anchor hrefs and invoking onNavigate', async () => {
    const user = userEvent.setup();
    const navigated: string[] = [];

    render(
      <DocsSearchDialog
        open
        onOpenChange={() => {}}
        onSearch={async () => [
          {
            id: 'proto-rel',
            url: '//evil.example/steal',
            title: 'Protocol Relative',
          },
          {
            id: 'js-url',
            url: 'javascript:alert(1)',
            title: 'Script URL',
          },
        ]}
        onNavigate={(url) => {
          navigated.push(url);
        }}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search documentation' });
    await user.type(input, 'e');

    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeTruthy();
    });

    expect(screen.getByRole('link', { name: 'Protocol Relative' }).getAttribute('href')).toBe(
      '/evil.example/steal',
    );
    expect(screen.getByRole('link', { name: 'Script URL' }).getAttribute('href')).toBe('/');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(navigated).toEqual(['/']);
  });

  it('ignores Enter, ArrowDown, and ArrowUp while IME composition is active', async () => {
    const user = userEvent.setup();
    const navigated: string[] = [];
    const openStates: boolean[] = [];

    render(
      <DocsSearchDialog
        open
        onOpenChange={(next) => {
          openStates.push(next);
        }}
        onSearch={async () => sampleResults}
        onNavigate={(url) => {
          navigated.push(url);
        }}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search documentation' });
    await user.type(input, 'ru');

    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeTruthy();
    });

    const options = screen.getAllByRole('option');
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(input, { key: 'ArrowDown', isComposing: true });
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(navigated).toEqual([]);
    expect(openStates).toEqual([]);

    fireEvent.keyDown(input, { key: 'ArrowUp', isComposing: true });
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');
  });

  it('ignores ArrowDown and Enter while a follow-up search is still loading', async () => {
    const user = userEvent.setup();
    const navigated: string[] = [];
    let callCount = 0;
    const pending: { resolve?: (value: readonly DocsSearchResult[]) => void } = {};

    render(
      <DocsSearchDialog
        open
        onOpenChange={() => {}}
        onSearch={() => {
          callCount += 1;
          if (callCount === 1) {
            return Promise.resolve(sampleResults);
          }
          return new Promise<readonly DocsSearchResult[]>((resolve) => {
            pending.resolve = resolve;
          });
        }}
        onNavigate={(url) => {
          navigated.push(url);
        }}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search documentation' });
    await user.type(input, 'r');

    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeTruthy();
    });

    await user.type(input, 'u');
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('Searching...');
    });

    await user.keyboard('{ArrowDown}{Enter}');
    expect(navigated).toEqual([]);

    pending.resolve?.([]);
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('No matching documents found.');
    });
  });

  it('transitions to unavailable status when onSearch rejects', async () => {
    const user = userEvent.setup();

    render(
      <DocsSearchDialog
        open
        onOpenChange={() => {}}
        labels={{ unavailable: 'Search index is offline' }}
        onSearch={async () => {
          throw new Error('boom');
        }}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search documentation' });
    await user.type(input, 'fail');

    await waitFor(() => {
      const status = screen.getByRole('status');
      expect(status.textContent).toBe('Search index is offline');
    });
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('bounds dialog width on narrow screens and keeps zero sm:p-* padding classes', () => {
    render(<DocsSearchDialog open onOpenChange={() => {}} onSearch={async () => []} />);

    const dialog = document.querySelector<HTMLElement>('[data-slot="docs-search-dialog"]');
    expect(dialog).not.toBeNull();
    const tokens = (dialog?.className ?? '').split(/\s+/);
    expect(tokens).toContain('max-w-[calc(100%-1.5rem)]');
    expect(tokens).toContain('sm:max-w-[38rem]');
    expect(tokens).toContain('p-0');
    expect(tokens.filter((token) => token.startsWith('sm:p-'))).toEqual([]);
  });
});
