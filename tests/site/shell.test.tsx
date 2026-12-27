import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider, useTheme } from '@/lib/theme';
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
  TYPOGRAPHY_SPECS,
} from '~/catalog/design-system-data';
import { CODE_SYNTAX_TOKENS } from '~/catalog/code-syntax-data';
import { BLOCK_ITEMS, COMPONENT_ITEMS } from '~/catalog/index';
import { NotFoundView } from '~/components/not-found-view';
import { SiteShell } from '~/components/site-shell';
import { SiteStateProvider } from '~/lib/site-state';
import { DesignSystemView } from '~/routes/_site/design-system';
import { DocsGuideView } from '~/routes/_site/docs';
import { PortalView } from '~/routes/_site/index';

function TestWrapper({
  children,
  initialTheme = 'light',
}: {
  readonly children: ReactElement;
  readonly initialTheme?: 'light' | 'dark';
}): ReactElement {
  return (
    <ThemeProvider storage={null} initialTheme={initialTheme}>
      <SiteStateProvider>
        <RubricMotionProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </RubricMotionProvider>
      </SiteStateProvider>
    </ThemeProvider>
  );
}

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-preset');
  document.documentElement.removeAttribute('data-density');
  document.documentElement.style.colorScheme = '';
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('PortalView (/)', () => {
  it('renders hero positioning, primary CTAs, quick-install command, architecture split, and agent links', () => {
    render(
      <TestWrapper>
        <PortalView />
      </TestWrapper>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeDefined();
    expect(screen.getByText(/https:\/\/rubric\.judexlabs\.com\/r\/style\.json/)).toBeDefined();

    const links = screen.getAllByRole('link');
    const hrefs = links.map((link) => link.getAttribute('href'));
    expect(hrefs).toContain('/components');
    expect(hrefs).toContain('/design-system');
    expect(hrefs).toContain('/blocks');
    expect(hrefs).toContain('/llms.txt');
    expect(hrefs).toContain('/index.md');

    expect(
      screen.getByText(new RegExp(`${COMPONENT_ITEMS.length}\\s+UI primitives`, 'i')),
    ).toBeDefined();
    expect(
      screen.getByText(new RegExp(`${BLOCK_ITEMS.length}\\s+composable blocks`, 'i')),
    ).toBeDefined();
  });

  it('supports interactive Switch, Tabs, and Dialog controls inside the portal bento', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <PortalView />
      </TestWrapper>,
    );

    const toggle = screen.getByRole('switch', { name: /strict token guard/i });
    const initialChecked = toggle.getAttribute('aria-checked');
    await user.click(toggle);
    expect(toggle.getAttribute('aria-checked')).not.toBe(initialChecked);

    const motionTab = screen.getByRole('tab', { name: /motion/i });
    await user.click(motionTab);
    expect(motionTab.getAttribute('aria-selected')).toBe('true');

    await user.click(screen.getByRole('button', { name: /inspect overlay/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/motion-bridged dialog/i)).toBeDefined();
  });

  it('updates the --background OKLCH readout for dark theme and Paper preset using COLOR_TOKENS', async () => {
    const user = userEvent.setup();
    const bgToken = COLOR_TOKENS.find((token) => token.token === 'background');
    if (bgToken === undefined) {
      throw new Error('Expected background token in COLOR_TOKENS.');
    }

    function ThemeSwitchHarness(): ReactElement {
      const { setTheme } = useTheme();
      return (
        <>
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
            }}
          >
            Switch dark
          </button>
          <PortalView />
        </>
      );
    }

    render(
      <TestWrapper initialTheme="light">
        <ThemeSwitchHarness />
      </TestWrapper>,
    );

    expect(screen.getByTestId('portal-bg-token').textContent).toBe(bgToken.neutralLight);
    await user.click(screen.getByRole('button', { name: /preset: neutral/i }));
    expect(screen.getByTestId('portal-bg-token').textContent).toBe(bgToken.paperLight);

    await user.click(screen.getByRole('button', { name: /switch dark/i }));
    expect(screen.getByTestId('portal-bg-token').textContent).toBe(bgToken.paperDark);

    await user.click(screen.getByRole('button', { name: /preset: paper/i }));
    expect(screen.getByTestId('portal-bg-token').textContent).toBe(bgToken.neutralDark);
  });

  it('wires the Add registry item form to update queued chips and the live install command', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <PortalView />
      </TestWrapper>,
    );

    const input = screen.getByRole('textbox', { name: /add registry item/i });
    const addButton = screen.getByRole('button', { name: /^add$/i });

    await user.clear(input);
    await user.type(input, 'dialog');
    await user.click(addButton);

    expect(screen.getByTestId('portal-add-command').textContent).toBe(
      'npx shadcn@latest add @rubric/style @rubric/dialog',
    );
    expect(screen.getByRole('button', { name: 'Remove @rubric/dialog' })).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Remove @rubric/dialog' }));
    expect(screen.getByTestId('portal-add-command').textContent).toBe(
      'npx shadcn@latest add @rubric/style',
    );
  });
});

describe('DesignSystemView (/design-system)', () => {
  it('renders all 21 semantic color tokens, typography section, density heights, responsive rules, and forbidden patterns', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TestWrapper>
        <DesignSystemView />
      </TestWrapper>,
    );

    expect(COLOR_TOKENS).toHaveLength(21);
    const tokenRows = screen.getAllByTestId('color-token-row');
    expect(tokenRows).toHaveLength(COLOR_TOKENS.length);

    for (const token of COLOR_TOKENS) {
      expect(screen.getByText(token.cssVar)).toBeDefined();
    }

    expect(container.querySelector('#typography')).not.toBeNull();
    expect(
      screen.getByRole('heading', { level: 2, name: /typography & numeric rhythm/i }),
    ).toBeDefined();
    expect(screen.getByTestId('rubric-prose-specimen')).toBeDefined();
    expect(screen.getByTestId('rubric-numeric-specimen')).toBeDefined();
    for (const spec of TYPOGRAPHY_SPECS) {
      expect(screen.getAllByText(spec.name).length).toBeGreaterThan(0);
    }

    expect(screen.getAllByText('oklch(0.98 0.003 85)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('oklch(0.16 0.008 260)').length).toBeGreaterThan(0);

    for (const density of DENSITY_TOKENS) {
      expect(screen.getByText(density.token)).toBeDefined();
    }

    for (const rule of RESPONSIVE_RULES) {
      expect(screen.getByText(rule.title)).toBeDefined();
    }

    for (const item of FORBIDDEN_PATTERNS) {
      expect(screen.getByText(item.pattern)).toBeDefined();
    }

    const codeSyntaxSection = container.querySelector('#code-syntax');
    expect(codeSyntaxSection).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: /code syntax/i })).toBeDefined();
    expect(CODE_SYNTAX_TOKENS).toHaveLength(14);
    expect(screen.getAllByTestId('code-syntax-token-row')).toHaveLength(14);
    for (const token of CODE_SYNTAX_TOKENS) {
      expect(screen.getByText(token.cssVar)).toBeDefined();
    }
    expect(codeSyntaxSection?.querySelector('[data-theme="light"]')).not.toBeNull();
    expect(codeSyntaxSection?.querySelector('[data-theme="dark"]')).not.toBeNull();
    expect(codeSyntaxSection?.querySelector('[data-preset="paper"]')).not.toBeNull();
    expect(codeSyntaxSection?.querySelectorAll('[data-slot="code-block"]')).toHaveLength(3);
    expect(codeSyntaxSection?.querySelector('.rc-keyword')).not.toBeNull();

    expect(screen.getByRole('button', { name: /copy page/i })).toBeDefined();
    await user.click(screen.getByRole('button', { name: /more page options/i }));
    expect(
      (await screen.findByRole('menuitem', { name: /view as markdown/i })).getAttribute('href'),
    ).toBe('/design-system.md');
    expect(
      screen.getByRole('menuitem', { name: /open in chatgpt/i }).getAttribute('href'),
    ).toContain('https://chatgpt.com/');
    expect(
      screen.getByRole('menuitem', { name: /open in claude/i }).getAttribute('href'),
    ).toContain('https://claude.ai/new');
  });

  it('updates left sidebar active state on click and hashchange', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/design-system');

    render(
      <TestWrapper>
        <DesignSystemView />
      </TestWrapper>,
    );

    const sidebar = screen.getByRole('navigation', { name: /design system sections/i });
    const motionLink = within(sidebar).getByRole('link', { name: /motion system/i });
    const colorsLink = within(sidebar).getByRole('link', { name: /color & surface tokens/i });

    expect(colorsLink.getAttribute('aria-current')).toBe('page');
    await user.click(motionLink);
    expect(motionLink.getAttribute('aria-current')).toBe('page');
    expect(colorsLink.getAttribute('aria-current')).toBeNull();
    expect(
      motionLink.parentElement?.querySelector('[data-slot="docs-sidebar-active-rail"]'),
    ).not.toBeNull();

    window.location.hash = '#density';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => {
      expect(
        within(sidebar)
          .getByRole('link', { name: /density & radii/i })
          .getAttribute('aria-current'),
      ).toBe('page');
    });
  });

  it('replays all four Motion presets (snappy, tactile, sheet, fade) interactively', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <DesignSystemView />
      </TestWrapper>,
    );

    for (const spec of MOTION_SPECS) {
      const trigger = screen.getByRole('button', { name: new RegExp(`replay ${spec.name}`, 'i') });
      expect(trigger.getAttribute('data-replay-count')).toBe('0');
      await user.click(trigger);
      expect(trigger.getAttribute('data-replay-count')).toBe('1');
    }
  });
});

describe('DocsGuideView (/docs)', () => {
  it('renders inside DocsLayout with .rubric-prose enabled and covers CLI, theming, motion, and Agent mirrors', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TestWrapper>
        <DocsGuideView />
      </TestWrapper>,
    );

    expect(container.querySelector('[data-slot="docs-layout"]')).not.toBeNull();
    expect(container.querySelector('.rubric-prose')).not.toBeNull();

    expect(screen.getByRole('heading', { level: 1, name: /documentation/i })).toBeDefined();
    expect(
      screen.getAllByText(/https:\/\/rubric\.judexlabs\.com\/r\/style\.json/).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/ThemeProvider/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/data-density="compact"/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RubricMotionProvider/).length).toBeGreaterThan(0);

    const codeHighlightingHeading = container.querySelector('#code-highlighting');
    expect(codeHighlightingHeading).not.toBeNull();
    expect(screen.getAllByText(/rehypeRubricCode/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/highlightCode/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/LiveCodeBlock/).length).toBeGreaterThan(0);

    expect(screen.getByRole('button', { name: /copy page/i })).toBeDefined();
    await user.click(screen.getByRole('button', { name: /more page options/i }));
    expect(
      (await screen.findByRole('menuitem', { name: /view as markdown/i })).getAttribute('href'),
    ).toBe('/docs.md');
    expect(
      screen.getByRole('menuitem', { name: /open in chatgpt/i }).getAttribute('href'),
    ).toContain('https://chatgpt.com/');
    expect(
      screen.getByRole('menuitem', { name: /open in claude/i }).getAttribute('href'),
    ).toContain('https://claude.ai/new');
    await user.keyboard('{Escape}');

    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(links).toContain('/llms.txt');
  });

  it('updates left sidebar active state on click and hashchange', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/docs');

    render(
      <TestWrapper>
        <DocsGuideView />
      </TestWrapper>,
    );

    const sidebar = screen.getByRole('navigation', { name: /documentation sections/i });
    const cliLink = within(sidebar).getByRole('link', { name: /cli setup & installation/i });
    const highlightLink = within(sidebar).getByRole('link', { name: /code highlighting/i });

    expect(cliLink.getAttribute('aria-current')).toBe('page');
    await user.click(highlightLink);
    expect(highlightLink.getAttribute('aria-current')).toBe('page');
    expect(cliLink.getAttribute('aria-current')).toBeNull();
    expect(
      highlightLink.parentElement?.querySelector('[data-slot="docs-sidebar-active-rail"]'),
    ).not.toBeNull();

    window.location.hash = '#agent-mirrors';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => {
      expect(
        within(sidebar)
          .getByRole('link', { name: /agent markdown mirrors/i })
          .getAttribute('aria-current'),
      ).toBe('page');
    });
  });
});

describe('Single mobile navigation drawer ownership', () => {
  it('opens _site fallback Sheet drawer on Portal (/) with strictly 1 dialog', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <SiteShell pathname="/" onNavigate={() => {}}>
            <PortalView />
          </SiteShell>
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    await user.click(menuButton);

    const dialogs = await screen.findAllByRole('dialog');
    expect(dialogs).toHaveLength(1);
    const mobileDialog = dialogs[0];
    expect(mobileDialog).toBeDefined();
    if (mobileDialog === undefined) {
      throw new Error('Expected mobile navigation dialog to be mounted.');
    }
    expect(within(mobileDialog).getByRole('link', { name: 'Design System' })).toBeDefined();
    expect(within(mobileDialog).getByRole('link', { name: 'Components' })).toBeDefined();
    expect(within(mobileDialog).getByRole('link', { name: 'Docs' })).toBeDefined();
  });

  it('opens DocsLayout Sheet drawer on /design-system with top-level links + section sidebar and 0 duplicate mobile bars', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <SiteShell pathname="/design-system" onNavigate={() => {}}>
            <DesignSystemView />
          </SiteShell>
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    const navTriggerButtons = screen.getAllByRole('button', { name: /open navigation/i });
    expect(navTriggerButtons).toHaveLength(1);
    const headerMenuButton = navTriggerButtons[0];
    if (headerMenuButton === undefined) {
      throw new Error('Expected header navigation menu button.');
    }

    await user.click(headerMenuButton);

    const dialogs = await screen.findAllByRole('dialog');
    expect(dialogs).toHaveLength(1);
    const drawer = dialogs[0];
    if (drawer === undefined) {
      throw new Error('Expected DocsLayout mobile drawer dialog.');
    }

    expect(within(drawer).getByRole('link', { name: 'Home' })).toBeDefined();
    expect(within(drawer).getByRole('link', { name: 'Components' })).toBeDefined();
    expect(within(drawer).getByRole('link', { name: 'Blocks' })).toBeDefined();
    expect(within(drawer).getByRole('link', { name: 'Docs' })).toBeDefined();
    expect(within(drawer).getByRole('link', { name: /color & surface tokens/i })).toBeDefined();
    expect(
      within(drawer).getByRole('link', { name: /typography & numeric rhythm/i }),
    ).toBeDefined();
    expect(within(drawer).getByRole('link', { name: /motion system/i })).toBeDefined();
  });

  it('keeps Skip to content, Search dialog, and fallback mobile menu functional on /404 SiteShell', async () => {
    const user = userEvent.setup();
    const rootRoute = createRootRoute({
      component: () => (
        <RubricMotionProvider>
          <TooltipProvider>
            <SiteShell pathname="/404" onNavigate={() => {}}>
              <NotFoundView />
            </SiteShell>
          </TooltipProvider>
        </RubricMotionProvider>
      ),
    });
    const router = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ['/404'] }),
    });

    render(<RouterProvider router={router} />);

    const skipLink = await screen.findByRole('link', { name: /skip to content/i });
    expect(skipLink.getAttribute('href')).toBe('#main');
    expect(screen.getByRole('heading', { level: 1, name: /page not found/i })).toBeDefined();

    await user.click(screen.getByRole('button', { name: /open search/i }));
    const searchDialog = await screen.findByRole('dialog');
    expect(
      within(searchDialog).getByRole('combobox', { name: /search documentation/i }),
    ).toBeDefined();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    const mobileDrawer = await screen.findByRole('dialog');
    expect(within(mobileDrawer).getByRole('link', { name: 'Home' })).toBeDefined();
    expect(within(mobileDrawer).getByRole('link', { name: 'Design System' })).toBeDefined();
    expect(within(mobileDrawer).getByRole('link', { name: 'Components' })).toBeDefined();
  });
});
