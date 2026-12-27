import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination } from '@/components/rubric/docs/docs-pagination';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import { DocsToc, type DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { ThemeSwitcher } from '@/components/rubric/docs/theme-switcher';
import type { ThemePreference } from '@/lib/theme';

afterEach(() => {
  cleanup();
});

const SAMPLE_SIDEBAR: readonly DocsSidebarGroup[] = [
  {
    id: 'start',
    label: 'Getting started',
    items: [
      { label: 'Overview', href: '/docs' },
      { label: 'Install', href: '/docs/install' },
    ],
  },
  {
    id: 'components',
    label: 'Components',
    items: [{ label: 'Dialog', href: '/docs/dialog' }],
  },
];

const SAMPLE_TOC: readonly DocsTocEntry[] = [
  { id: 'overview', text: 'Overview', depth: 2 },
  { id: 'props', text: 'Props', depth: 3 },
];

describe('DocsBreadcrumbs', () => {
  it('renders accessible breadcrumb navigation, current page state, and supports renderLink', () => {
    const visited: string[] = [];
    render(
      <DocsBreadcrumbs
        ariaLabel="Page trail"
        items={[
          { label: 'Docs', href: '/docs' },
          { label: 'Components', href: '/docs/components' },
          { label: 'Dialog', href: null },
        ]}
        renderLink={({ href, className, children }) => {
          visited.push(href);
          return (
            <a data-router="true" href={href} className={className}>
              {children}
            </a>
          );
        }}
      />,
    );

    const nav = screen.getByRole('navigation', { name: 'Page trail' });
    expect(nav.hasAttribute('data-pagefind-ignore')).toBe(true);
    expect(visited).toEqual(['/docs', '/docs/components']);

    const current = screen.getByText('Dialog');
    expect(current.getAttribute('aria-current')).toBe('page');
  });

  it('returns null when items is empty', () => {
    const { container } = render(<DocsBreadcrumbs items={[]} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('DocsPagination', () => {
  it('renders prev and next links with rel attributes and custom labels', () => {
    render(
      <DocsPagination
        prev={{ label: 'Overview', href: '/docs' }}
        next={{ label: 'Dialog', href: '/docs/dialog' }}
        labels={{ nav: 'Guide pages', previous: 'Back', next: 'Forward' }}
      />,
    );

    const nav = screen.getByRole('navigation', { name: 'Guide pages' });
    expect(nav.hasAttribute('data-pagefind-ignore')).toBe(true);

    const prevLink = screen.getByRole('link', { name: /Back.*Overview/ });
    const nextLink = screen.getByRole('link', { name: /Forward.*Dialog/ });
    expect(prevLink.getAttribute('rel')).toBe('prev');
    expect(prevLink.getAttribute('href')).toBe('/docs');
    expect(nextLink.getAttribute('rel')).toBe('next');
    expect(nextLink.getAttribute('href')).toBe('/docs/dialog');
  });

  it('returns null when both prev and next are null', () => {
    const { container } = render(<DocsPagination prev={null} next={null} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('DocsSidebar', () => {
  it('marks active route with aria-current="page", renders active rail, and fires onNavigate', async () => {
    const user = userEvent.setup();
    let navigated = 0;

    const { container } = render(
      <DocsSidebar
        groups={SAMPLE_SIDEBAR}
        currentHref="/docs/install"
        ariaLabel="Section nav"
        onNavigate={() => {
          navigated += 1;
        }}
        renderLink={({ href, className, children, onClick, 'aria-current': ariaCurrent }) => (
          <a
            href={href}
            className={className}
            aria-current={ariaCurrent}
            onClick={(event) => {
              event.preventDefault();
              onClick?.();
            }}
          >
            {children}
          </a>
        )}
      />,
    );

    const nav = screen.getByRole('navigation', { name: 'Section nav' });
    expect(nav.hasAttribute('data-pagefind-ignore')).toBe(true);

    const activeLink = screen.getByRole('link', { name: 'Install' });
    expect(activeLink.getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBeNull();
    expect(container.querySelector('[data-slot="docs-sidebar-active-rail"]')).not.toBeNull();

    await user.click(activeLink);
    expect(navigated).toBe(1);
  });

  it('normalizes trailing slash before hash fragment when matching currentHref', () => {
    render(
      <DocsSidebar
        groups={[
          {
            id: 'guides',
            label: 'Guides',
            items: [
              { label: 'CLI Setup', href: '/docs#cli-setup' },
              { label: 'Highlighting', href: '/docs#code-highlighting' },
            ],
          },
        ]}
        currentHref="/docs/#code-highlighting"
        ariaLabel="Guides nav"
      />,
    );

    expect(screen.getByRole('link', { name: 'Highlighting' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(screen.getByRole('link', { name: 'CLI Setup' }).getAttribute('aria-current')).toBeNull();
  });
});

describe('DocsToc', () => {
  it('renders desktop table of contents with active location rail', () => {
    const { container } = render(<DocsToc entries={SAMPLE_TOC} title="Contents" />);

    const nav = screen.getByRole('navigation', { name: 'Contents' });
    expect(nav.hasAttribute('data-pagefind-ignore')).toBe(true);

    const firstLink = screen.getByRole('link', { name: 'Overview' });
    expect(firstLink.getAttribute('aria-current')).toBe('location');
    expect(firstLink.getAttribute('href')).toBe('#overview');
    expect(container.querySelector('[data-slot="docs-toc-active-rail"]')).not.toBeNull();

    const nestedLink = screen.getByRole('link', { name: 'Props' });
    expect(nestedLink.className).toContain('pl-3');
  });

  it('toggles mobile collapsible TOC and closes after selecting an entry', async () => {
    const user = userEvent.setup();

    render(<DocsToc entries={SAMPLE_TOC} variant="mobile" title="On this page" />);

    const trigger = screen.getByRole('button', { name: 'On this page' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await user.click(trigger);
    await waitFor(() => {
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
    });

    const propsLink = screen.getByRole('link', { name: 'Props' });
    await user.click(propsLink);

    await waitFor(() => {
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });
  });

  it('tracks intersecting headings in document order and preserves activeId across identical entry re-renders', () => {
    const originalObserver = globalThis.IntersectionObserver;
    let observerCallback: IntersectionObserverCallback | null = null;
    let observeCount = 0;
    let disconnectCount = 0;

    class FakeIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly scrollMargin = '';
      readonly thresholds: readonly number[] = [0];

      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }

      observe(): void {
        observeCount += 1;
      }

      unobserve(): void {}

      disconnect(): void {
        disconnectCount += 1;
      }

      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    globalThis.IntersectionObserver = FakeIntersectionObserver;
    try {
      const { rerender } = render(
        <div>
          <h2 id="overview">Overview</h2>
          <h3 id="props">Props</h3>
          <h2 id="examples">Examples</h2>
          <DocsToc
            entries={[
              { id: 'overview', text: 'Overview', depth: 2 },
              { id: 'props', text: 'Props', depth: 3 },
              { id: 'examples', text: 'Examples', depth: 2 },
            ]}
          />
        </div>,
      );

      const overviewEl = document.getElementById('overview');
      const propsEl = document.getElementById('props');
      const examplesEl = document.getElementById('examples');
      expect(overviewEl).not.toBeNull();
      expect(propsEl).not.toBeNull();
      expect(examplesEl).not.toBeNull();
      expect(observerCallback).not.toBeNull();

      const emit = (target: Element, isIntersecting: boolean): void => {
        observerCallback?.(
          [{ target, isIntersecting } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      };

      act(() => {
        if (overviewEl !== null) {
          emit(overviewEl, true);
        }
      });
      expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe(
        'location',
      );

      act(() => {
        if (examplesEl !== null) {
          emit(examplesEl, true);
        }
      });
      expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe(
        'location',
      );

      act(() => {
        if (overviewEl !== null) {
          emit(overviewEl, false);
        }
      });
      expect(screen.getByRole('link', { name: 'Examples' }).getAttribute('aria-current')).toBe(
        'location',
      );

      const initialObserveCount = observeCount;
      const initialDisconnectCount = disconnectCount;

      rerender(
        <div>
          <h2 id="overview">Overview</h2>
          <h3 id="props">Props</h3>
          <h2 id="examples">Examples</h2>
          <DocsToc
            entries={[
              { id: 'overview', text: 'Overview', depth: 2 },
              { id: 'props', text: 'Props', depth: 3 },
              { id: 'examples', text: 'Examples', depth: 2 },
            ]}
          />
        </div>,
      );

      expect(screen.getByRole('link', { name: 'Examples' }).getAttribute('aria-current')).toBe(
        'location',
      );
      expect(observeCount).toBe(initialObserveCount);
      expect(disconnectCount).toBe(initialDisconnectCount);
    } finally {
      globalThis.IntersectionObserver = originalObserver;
    }
  });

  it('returns null when entries is empty', () => {
    const { container } = render(<DocsToc entries={[]} />);
    expect(container.innerHTML).toBe('');
  });

  it('updates aria-current="location" on desktop TOC click and hashchange', async () => {
    const user = userEvent.setup();
    render(
      <DocsToc
        entries={[
          { id: 'overview', text: 'Overview', depth: 2 },
          { id: 'props', text: 'Props', depth: 3 },
          { id: 'a11y', text: 'Accessibility', depth: 2 },
        ]}
      />,
    );

    const propsLink = screen.getByRole('link', { name: 'Props' });
    await user.click(propsLink);
    expect(propsLink.getAttribute('aria-current')).toBe('location');

    window.location.hash = '#a11y';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Accessibility' }).getAttribute('aria-current')).toBe(
        'location',
      );
    });
    window.history.replaceState({}, '', '/');
  });
});

describe('DocsLayout', () => {
  it('renders 3-column docs landmarks, pagefind attributes, prose wrapper, and mobile sheet navigation', async () => {
    const user = userEvent.setup();
    const sidebar: ReactNode = (
      <DocsSidebar groups={SAMPLE_SIDEBAR} currentHref="/docs/install" ariaLabel="Sidebar" />
    );

    const { container } = render(
      <DocsLayout
        title="Install Rubric"
        description="Add components into your repository."
        toc={SAMPLE_TOC}
        sidebar={sidebar}
        breadcrumbs={
          <DocsBreadcrumbs
            items={[
              { label: 'Docs', href: '/docs' },
              { label: 'Install', href: null },
            ]}
          />
        }
        pagination={
          <DocsPagination
            prev={{ label: 'Overview', href: '/docs' }}
            next={{ label: 'Dialog', href: '/docs/dialog' }}
          />
        }
        mobileHeaderTitle="Rubric Docs"
        mobileSheetTopSlot={<div>Product switcher</div>}
        mobileSheetFooterSlot={<div>Repository link</div>}
        articleMetaProps={{ 'data-pagefind-meta': 'product:Rubric' }}
        footerSlot={<div>Edit this page</div>}
      >
        <h2 id="overview">Overview</h2>
        <p>Install steps go here.</p>
      </DocsLayout>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Install Rubric' })).toBeTruthy();
    expect(screen.getByText('Add components into your repository.')).toBeTruthy();

    const article = container.querySelector('article');
    expect(article).not.toBeNull();
    expect(article?.hasAttribute('data-pagefind-body')).toBe(true);
    expect(article?.getAttribute('data-pagefind-meta')).toBe('product:Rubric');
    expect(container.querySelector('.rubric-prose')).not.toBeNull();
    expect(screen.getByText('Edit this page')).toBeTruthy();

    const openMenu = screen.getByRole('button', { name: 'Open navigation: Rubric Docs' });
    expect(openMenu.getAttribute('aria-label')).toContain('Open navigation');
    expect(openMenu.getAttribute('aria-label')).toContain('Rubric Docs');
    expect(openMenu.textContent).toContain('Rubric Docs');

    await user.click(openMenu);
    await waitFor(() => {
      expect(screen.getByText('Product switcher')).toBeTruthy();
      expect(screen.getByText('Repository link')).toBeTruthy();
    });

    const closeMenu = screen.getByRole('button', { name: 'Close navigation' });
    await user.click(closeMenu);
    await waitFor(() => {
      expect(screen.queryByText('Product switcher')).toBeNull();
    });
  });

  it('includes the fallback sidebarTitle in mobile trigger aria-label when mobileHeaderTitle is omitted', () => {
    render(
      <DocsLayout
        title="Overview"
        toc={SAMPLE_TOC}
        sidebar={<DocsSidebar groups={SAMPLE_SIDEBAR} currentHref="/docs" ariaLabel="Sidebar" />}
      >
        <p>Body</p>
      </DocsLayout>,
    );

    const openMenu = screen.getByRole('button', {
      name: 'Open navigation: Documentation navigation',
    });
    expect(openMenu.textContent).toContain('Documentation navigation');
  });

  it('supports headerActions, prose={false}, contentWidth="wide", empty toc, and controlled mobile Sheet with hideMobileBar', () => {
    const sidebar: ReactNode = (
      <DocsSidebar groups={SAMPLE_SIDEBAR} currentHref="/docs/install" ariaLabel="Sidebar" />
    );

    const { container, rerender } = render(
      <DocsLayout
        title="Component Gallery"
        description="Interactive preview."
        headerActions={<button type="button">Copy CLI</button>}
        prose={false}
        contentWidth="wide"
        toc={[]}
        sidebar={sidebar}
        hideMobileBar
        mobileNavOpen={false}
        onMobileNavOpenChange={() => {}}
        mobileSheetTopSlot={<div>Drawer switcher</div>}
      >
        <div>Custom non-prose showcase</div>
      </DocsLayout>,
    );

    const layout = container.querySelector<HTMLElement>('[data-slot="docs-layout"]');
    expect(layout).not.toBeNull();
    expect(layout?.className).not.toContain('xl:grid-cols-[240px_minmax(0,1fr)_220px]');
    expect(container.querySelectorAll('aside')).toHaveLength(1);
    expect(container.querySelector('.rubric-prose')).toBeNull();
    expect(container.querySelector('.max-w-4xl')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Copy CLI' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Open navigation/ })).toBeNull();
    expect(screen.queryByText('Drawer switcher')).toBeNull();

    rerender(
      <DocsLayout
        title="Component Gallery"
        description="Interactive preview."
        headerActions={<button type="button">Copy CLI</button>}
        prose={false}
        contentWidth="wide"
        toc={[]}
        sidebar={sidebar}
        hideMobileBar
        mobileNavOpen
        onMobileNavOpenChange={() => {}}
        mobileSheetTopSlot={<div>Drawer switcher</div>}
      >
        <div>Custom non-prose showcase</div>
      </DocsLayout>,
    );

    expect(screen.queryByRole('button', { name: /Open navigation/, hidden: true })).toBeNull();
    expect(screen.getByText('Drawer switcher')).toBeTruthy();
  });
});

describe('ThemeSwitcher', () => {
  it('opens menu and invokes onValueChange with the chosen ThemePreference', async () => {
    const user = userEvent.setup();
    const changes: ThemePreference[] = [];

    render(
      <ThemeSwitcher
        value="system"
        labels={{
          ariaLabel: 'Color theme',
          label: 'Appearance',
          light: 'Light mode',
          dark: 'Dark mode',
          system: 'System mode',
        }}
        onValueChange={(next) => {
          changes.push(next);
        }}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Color theme' });
    await user.click(trigger);

    const darkOption = await screen.findByRole('menuitemradio', { name: 'Dark mode' });
    const lightOption = screen.getByRole('menuitemradio', { name: 'Light mode' });
    const systemOption = screen.getByRole('menuitemradio', { name: 'System mode' });

    expect(systemOption.getAttribute('aria-checked')).toBe('true');
    expect(lightOption.getAttribute('aria-checked')).toBe('false');

    await user.click(darkOption);
    expect(changes).toEqual(['dark']);
  });
});
