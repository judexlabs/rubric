import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { Callout } from '@/components/rubric/docs/callout';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { DocsBadge } from '@/components/rubric/docs/docs-badge';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Steps } from '@/components/rubric/docs/steps';

afterEach(() => {
  cleanup();
});

describe('Callout', () => {
  it('renders all 4 tones with role="note", data-callout-type, and semantic OKLCH classes', () => {
    const tones = ['note', 'tip', 'caution', 'danger'] as const;

    render(
      <div>
        {tones.map((tone) => (
          <Callout key={tone} type={tone}>
            Body for {tone}
          </Callout>
        ))}
        <Callout type="caution" title="Custom warning">
          Watch out
        </Callout>
      </div>,
    );

    const notes = screen.getAllByRole('note');
    expect(notes).toHaveLength(5);

    for (const [index, tone] of tones.entries()) {
      const node = notes[index];
      expect(node?.dataset['calloutType']).toBe(tone);
      expect(node?.className).not.toMatch(/emerald|amber|bg-white|bg-zinc-|transition-all/);
    }

    const custom = notes[4];
    expect(custom?.getAttribute('aria-label')).toBe('Custom warning');
    expect(custom?.textContent).toContain('Custom warning');
    expect(custom?.textContent).toContain('Watch out');
    expect(custom?.className).not.toMatch(/(?:^|\s)(?:\[&>svg\]:)?text-warning(?:\s|$)/);
  });
});

describe('DocsBadge', () => {
  it('maps all 5 variants onto Badge with data-badge-variant and pure semantic tokens', () => {
    const variants = ['default', 'note', 'tip', 'caution', 'danger'] as const;

    render(
      <div>
        {variants.map((variant) => (
          <DocsBadge key={variant} text={variant} variant={variant} />
        ))}
      </div>,
    );

    for (const variant of variants) {
      const badge = screen.getByText(variant);
      expect(badge.dataset['slot']).toBe('badge');
      expect(badge.dataset['badgeVariant']).toBe(variant);
      expect(badge.className).not.toMatch(/emerald|amber|bg-white|bg-zinc-|transition-all/);
    }
  });
});

describe('CopyButton', () => {
  it('calls injected writeText, announces Copied, and toggles NBSP on repeated copies', async () => {
    const user = userEvent.setup();
    const written: string[] = [];

    render(
      <CopyButton
        text="pnpm check"
        writeText={async (value) => {
          written.push(value);
        }}
      />,
    );

    const button = screen.getByRole('button', { name: 'Copy code' });
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(button.querySelector('[data-slot="swap-icon"]')).not.toBeNull();

    await user.click(button);
    await waitFor(() => {
      expect(status.textContent).toBe('Copied');
    });
    expect(written).toEqual(['pnpm check']);
    expect(button.getAttribute('aria-label')).toBe('Copied');

    await user.click(button);
    await waitFor(() => {
      expect(status.textContent).toBe('Copied\u00A0');
    });
    expect(written).toEqual(['pnpm check', 'pnpm check']);

    await user.click(button);
    await waitFor(() => {
      expect(status.textContent).toBe('Copied');
    });
    expect(written).toEqual(['pnpm check', 'pnpm check', 'pnpm check']);
  });

  it('announces errorLabel when writeText rejects', async () => {
    const user = userEvent.setup();

    render(
      <CopyButton
        text="secret"
        errorLabel="Clipboard blocked"
        writeText={async () => {
          throw new Error('denied');
        }}
      />,
    );

    const button = screen.getByRole('button', { name: 'Copy code' });
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(button.querySelector('[data-slot="swap-icon"]')).not.toBeNull();

    await user.click(button);
    await waitFor(() => {
      expect(status.textContent).toBe('Clipboard blocked');
    });
    expect(button.getAttribute('aria-label')).toBe('Clipboard blocked');
  });

  it('resets status to idle and clears role="status" after 2000ms', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      render(<CopyButton text="pnpm test" writeText={async () => {}} />);

      const button = screen.getByRole('button', { name: 'Copy code' });
      const status = screen.getByRole('status');

      await act(async () => {
        fireEvent.click(button);
        await Promise.resolve();
      });

      expect(button.dataset['copyStatus']).toBe('copied');
      expect(button.getAttribute('aria-label')).toBe('Copied');
      expect(status.textContent).toBe('Copied');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1999);
      });
      expect(button.dataset['copyStatus']).toBe('copied');
      expect(status.textContent).toBe('Copied');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });
      expect(button.dataset['copyStatus']).toBe('idle');
      expect(button.getAttribute('aria-label')).toBe('Copy code');
      expect(status.textContent).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('clears the reset timer and ignores pending writes after unmount', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    // WHY: jsdom implements requestAnimationFrame with setTimeout(16.667ms), so track only the 2000ms reset timer.
    const originalSetTimeout = globalThis.setTimeout;
    const originalClearTimeout = globalThis.clearTimeout;
    const activeResetTimers = new Set<unknown>();
    globalThis.setTimeout = new Proxy(originalSetTimeout, {
      apply(target, thisArg, argArray: unknown[]) {
        const id: unknown = Reflect.apply(target, thisArg, argArray);
        if (argArray[1] === 2000) {
          activeResetTimers.add(id);
        }
        return id;
      },
    });
    globalThis.clearTimeout = new Proxy(originalClearTimeout, {
      apply(target, thisArg, argArray: unknown[]) {
        if (argArray[0] !== undefined) {
          activeResetTimers.delete(argArray[0]);
        }
        return Reflect.apply(target, thisArg, argArray);
      },
    });
    const consoleErrors: unknown[] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      consoleErrors.push(args);
    };

    try {
      const timerView = render(<CopyButton text="reset" writeText={async () => {}} />);

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
        await Promise.resolve();
      });

      expect(activeResetTimers.size).toBe(1);
      timerView.unmount();
      expect(activeResetTimers.size).toBe(0);

      let resolveWrite: (() => void) | undefined;
      const pendingWrite = new Promise<void>((resolve) => {
        resolveWrite = resolve;
      });

      const pendingView = render(
        <CopyButton
          text="pending"
          writeText={async () => {
            await pendingWrite;
          }}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
      pendingView.unmount();

      await act(async () => {
        resolveWrite?.();
        await Promise.resolve();
        await Promise.resolve();
        await vi.advanceTimersByTimeAsync(2000);
      });

      expect(activeResetTimers.size).toBe(0);
      expect(consoleErrors).toEqual([]);
    } finally {
      console.error = originalError;
      globalThis.setTimeout = originalSetTimeout;
      globalThis.clearTimeout = originalClearTimeout;
      vi.useRealTimers();
    }
  });
});

describe('CodeBlock', () => {
  it('extracts nested React text nodes, renders data-title/data-lang, and exposes region semantics', async () => {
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

    try {
      render(
        <div>
          <CodeBlock data-title="vite.config.ts" data-lang="ts">
            <code>
              <span>{'const '}</span>
              <span>
                {'mode'}
                {' = '}
              </span>
              <span>{'"strict";\n'}</span>
            </code>
          </CodeBlock>
          <CodeBlock data-lang="bash">
            <code>{'pnpm test\n'}</code>
          </CodeBlock>
          <CodeBlock data-lang="text">
            <code>{'plain output\n'}</code>
          </CodeBlock>
        </div>,
      );

      const regions = screen.getAllByRole('region');
      expect(regions).toHaveLength(3);
      expect(regions[0]?.getAttribute('tabindex')).toBe('0');
      expect(regions[0]?.getAttribute('aria-label')).toBe('vite.config.ts code block');
      expect(screen.getByText('vite.config.ts')).toBeTruthy();
      expect(screen.getByText('bash')).toBeTruthy();
      expect(screen.queryByText('text')).toBeNull();

      const copyButtons = screen.getAllByRole('button', { name: 'Copy code' });
      expect(copyButtons).toHaveLength(3);
      expect(copyButtons[2]?.className).toContain('bg-background');
      expect(copyButtons[2]?.className).toContain('border-border');
      const firstButton = copyButtons[0];
      expect(firstButton).toBeDefined();
      if (firstButton !== undefined) {
        await user.click(firstButton);
      }

      await waitFor(() => {
        expect(copied).toEqual(['const mode = "strict";']);
      });
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
    }
  });
});

describe('Steps, DocsTabs, DocsCardGrid, and ResponsiveTable', () => {
  it('renders Steps with rubric-steps class', () => {
    const { container } = render(
      <Steps className="custom-steps">
        <ol>
          <li>Install</li>
          <li>Verify</li>
        </ol>
      </Steps>,
    );

    const wrapper = container.querySelector('.rubric-steps');
    expect(wrapper).not.toBeNull();
    expect(wrapper?.className).toContain('custom-steps');
    expect(screen.getByText('Install')).toBeTruthy();
  });

  it('renders DocsTabs with keepMounted panels and switches active tab cleanly', async () => {
    const user = userEvent.setup();

    render(
      <DocsTabs
        items={[
          { value: 'pnpm', label: 'pnpm' },
          { value: 'npm', label: 'npm' },
        ]}
      >
        <DocsTabItem value="pnpm">pnpm add rubric</DocsTabItem>
        <DocsTabItem value="npm">npm install rubric</DocsTabItem>
      </DocsTabs>,
    );

    const pnpmPanel = screen.getByText('pnpm add rubric');
    const npmPanel = screen.getByText('npm install rubric');

    expect(pnpmPanel.hidden).toBe(false);
    expect(npmPanel.hidden).toBe(true);

    await user.click(screen.getByRole('tab', { name: 'npm' }));

    await waitFor(() => {
      expect(npmPanel.hidden).toBe(false);
      expect(pnpmPanel.hidden).toBe(true);
    });
  });

  it('renders DocsCardGrid and DocsCard with default and custom renderLink wrappers', () => {
    const linkCalls: string[] = [];
    const customRenderLink = ({
      href,
      className,
      children,
    }: {
      readonly href: string;
      readonly className: string;
      readonly children: ReactNode;
    }) => {
      linkCalls.push(href);
      return (
        <a data-custom-link="true" href={href} className={className}>
          {children}
        </a>
      );
    };

    const { container } = render(
      <DocsCardGrid>
        <DocsCard title="Static card" description="No link" />
        <DocsCard title="Anchor card" description="Default anchor" href="/docs/start" />
        <DocsCard
          title="Router card"
          description="Custom link"
          href="/docs/components"
          renderLink={customRenderLink}
        />
      </DocsCardGrid>,
    );

    expect(container.querySelector('[data-slot="docs-card-grid"]')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: 'Static card' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Anchor card' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Router card' })).toBeTruthy();

    const anchor = screen.getByRole('link', { name: /Anchor card/ });
    expect(anchor.getAttribute('href')).toBe('/docs/start');

    const routerLink = screen.getByRole('link', { name: /Router card/ });
    expect(routerLink.getAttribute('href')).toBe('/docs/components');
    expect(routerLink.dataset['customLink']).toBe('true');
    expect(linkCalls).toEqual(['/docs/components']);
  });

  it('renders ResponsiveTable inside a focusable overflow-x-auto region with rubric-numeric', () => {
    render(
      <ResponsiveTable label="API limits">
        <thead>
          <tr>
            <th>Tier</th>
            <th>Quota</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Free</td>
            <td>100</td>
          </tr>
        </tbody>
      </ResponsiveTable>,
    );

    const region = screen.getByRole('region', { name: 'API limits' });
    const table = screen.getByRole('table');

    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.className).toContain('overflow-x-auto');
    expect(table.className).toContain('rubric-numeric');
  });
});
