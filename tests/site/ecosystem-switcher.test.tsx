import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';
import {
  EcosystemCatalogContext,
  EcosystemSwitcher,
  isExternalShellHref,
} from '~/components/ecosystem-switcher';
import { SiteHeader } from '~/components/site-header';
import { SiteShell } from '~/components/site-shell';
import {
  ECOSYSTEM_CATALOG_URL,
  STATIC_ECOSYSTEM_CATALOG,
  resolveEcosystemHref,
  resolveOrgHomeHref,
  validateEcosystemCatalog,
} from '~/lib/ecosystem/catalog';
import type { EcosystemCatalog } from '~/lib/ecosystem/types';
import {
  ECOSYSTEM_CACHE_KEY,
  ECOSYSTEM_CACHE_TTL_MS,
  type EcosystemFetcher,
  type EcosystemStorage,
} from '~/lib/ecosystem/use-ecosystem-catalog';
import { DocsGuideView } from '~/routes/_site/docs';
import { SiteStateProvider } from '~/lib/site-state';

const EXPECTED_PRODUCT_IDS = [
  'docket',
  'remand',
  'inquest',
  'rubric',
  'miter',
  'assize',
  'rostra',
] as const;

const ORIGINAL_FETCH = globalThis.fetch;

function createMemoryStorage(): EcosystemStorage & {
  readonly data: Map<string, string>;
} {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function createThrowingStorage(): EcosystemStorage {
  return {
    getItem: () => {
      throw new DOMException('Blocked', 'SecurityError');
    },
    setItem: () => {
      throw new DOMException('Blocked', 'SecurityError');
    },
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function makeUpdatedCatalog(): EcosystemCatalog {
  return {
    ...STATIC_ECOSYSTEM_CATALOG,
    items: STATIC_ECOSYSTEM_CATALOG.items.map((item) =>
      item.id === 'rostra'
        ? {
            ...item,
            status: 'live',
            href: 'https://rostra.judexlabs.com',
          }
        : item,
    ),
  };
}

function HeaderHarness({ children }: { readonly children: ReactElement }): ReactElement {
  return (
    <ThemeProvider storage={null} initialTheme="light">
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
  globalThis.fetch = ORIGINAL_FETCH;
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe('ecosystem catalog contract', () => {
  it('ships all 7 canonical products including rostra and marks miter/assize/rostra as dev', () => {
    expect(STATIC_ECOSYSTEM_CATALOG.schemaVersion).toBe(1);
    expect(STATIC_ECOSYSTEM_CATALOG.orgHomeUrl).toBe('https://judexlabs.com');
    expect(STATIC_ECOSYSTEM_CATALOG.items.map((item) => item.id)).toEqual(EXPECTED_PRODUCT_IDS);
    expect(validateEcosystemCatalog(STATIC_ECOSYSTEM_CATALOG)).toEqual(STATIC_ECOSYSTEM_CATALOG);

    const statusById = Object.fromEntries(
      STATIC_ECOSYSTEM_CATALOG.items.map((item) => [item.id, item.status]),
    );
    expect(statusById).toEqual({
      docket: 'live',
      remand: 'live',
      inquest: 'live',
      rubric: 'live',
      miter: 'dev',
      assize: 'dev',
      rostra: 'dev',
    });
  });

  it('rejects untrusted URLs, path traversal, credentials, ports, and malformed payloads', () => {
    const invalidUrls = [
      'https://evil.example',
      'http://remand.judexlabs.com',
      'https://remand.judexlabs.com:8443',
      'https://user:pass@remand.judexlabs.com',
      'https://github.com/other/repo',
      'https://github.com/judexlabs/../other',
      'https://judexlabs.com.evil.example',
      'javascript:alert(1)',
      'https://rubric.judexlabs.com/\u0000bad',
    ];

    for (const badUrl of invalidUrls) {
      const badCatalog = {
        ...STATIC_ECOSYSTEM_CATALOG,
        items: STATIC_ECOSYSTEM_CATALOG.items.map((item) =>
          item.id === 'docket' ? { ...item, href: badUrl } : item,
        ),
      };
      expect(validateEcosystemCatalog(badCatalog)).toBeNull();
    }

    expect(
      validateEcosystemCatalog({ ...STATIC_ECOSYSTEM_CATALOG, orgHomeUrl: 'https://evil.example' }),
    ).toBeNull();
    expect(validateEcosystemCatalog({ ...STATIC_ECOSYSTEM_CATALOG, schemaVersion: 2 })).toBeNull();
    expect(
      validateEcosystemCatalog({
        ...STATIC_ECOSYSTEM_CATALOG,
        items: [STATIC_ECOSYSTEM_CATALOG.items[0], STATIC_ECOSYSTEM_CATALOG.items[0]],
      }),
    ).toBeNull();
  });

  it('resolves locale-prefixed hrefs only for supporting items and distinguishes external hrefs', () => {
    const remand = STATIC_ECOSYSTEM_CATALOG.items.find((item) => item.id === 'remand');
    const rubric = STATIC_ECOSYSTEM_CATALOG.items.find((item) => item.id === 'rubric');
    if (remand === undefined || rubric === undefined) {
      throw new Error('Expected remand and rubric items in STATIC_ECOSYSTEM_CATALOG.');
    }

    expect(resolveEcosystemHref(remand, 'en')).toBe('https://remand.judexlabs.com');
    expect(resolveEcosystemHref(remand, 'zh-cn')).toBe('https://remand.judexlabs.com/zh-cn');
    expect(resolveEcosystemHref(rubric, 'zh-cn')).toBe('https://rubric.judexlabs.com');
    expect(resolveOrgHomeHref(STATIC_ECOSYSTEM_CATALOG, 'en')).toBe('https://judexlabs.com');
    expect(resolveOrgHomeHref(STATIC_ECOSYSTEM_CATALOG, 'zh-cn')).toBe(
      'https://judexlabs.com/zh-cn',
    );

    expect(isExternalShellHref('/')).toBe(false);
    expect(isExternalShellHref('/docs')).toBe(false);
    expect(isExternalShellHref('#top')).toBe(false);
    expect(isExternalShellHref('https://judexlabs.com')).toBe(true);
    expect(isExternalShellHref('//judexlabs.com')).toBe(true);
  });
});

describe('EcosystemSwitcher', () => {
  it('renders the 7-product fallback catalog with rubric current and In Dev badges on dev items', async () => {
    const user = userEvent.setup();

    render(
      <EcosystemSwitcher
        currentProductId="rubric"
        locale="en"
        catalogUrl={null}
        hrefOverrides={{ rubric: '/' }}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Rubric — Products' });
    await user.click(trigger);

    const popup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    const rubricLink = within(popup).getByRole('link', { name: /Rubric/ });
    expect(rubricLink.getAttribute('href')).toBe('/');
    expect(rubricLink.getAttribute('aria-current')).toBe('page');
    expect(rubricLink.getAttribute('target')).toBeNull();
    expect(within(rubricLink).queryByText('In Dev')).toBeNull();

    const externalItems = STATIC_ECOSYSTEM_CATALOG.items.filter((item) => item.id !== 'rubric');
    expect(externalItems).toHaveLength(6);
    for (const item of externalItems) {
      const link = within(popup).getByRole('link', { name: new RegExp(item.name) });
      expect(link.getAttribute('href')).toBe(item.href);
      expect(link.getAttribute('aria-current')).toBeNull();
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.textContent).toContain('(opens in a new tab)');
      expect(within(link).queryByText('In Dev') !== null).toBe(item.status === 'dev');
    }

    const devBadgeIds = externalItems
      .filter(
        (item) =>
          within(within(popup).getByRole('link', { name: new RegExp(item.name) })).queryByText(
            'In Dev',
          ) !== null,
      )
      .map((item) => item.id);
    expect(devBadgeIds).toEqual(['miter', 'assize', 'rostra']);
  });

  it('fetches live ecosystem.json with credentials omitted, caches valid responses, and ignores invalid payloads', async () => {
    const user = userEvent.setup();
    const storage = createMemoryStorage();
    const requests: Array<{ readonly url: string; readonly credentials?: RequestCredentials }> = [];
    const updatedCatalog = makeUpdatedCatalog();

    const fetcher: EcosystemFetcher = async (input, init) => {
      requests.push({ url: input, credentials: init?.credentials });
      return jsonResponse(updatedCatalog);
    };

    render(
      <EcosystemSwitcher
        currentProductId="rubric"
        locale="en"
        catalogUrl={ECOSYSTEM_CATALOG_URL}
        hrefOverrides={{ rubric: '/' }}
        fetcher={fetcher}
        storage={storage}
      />,
    );

    await waitFor(() => {
      expect(requests).toHaveLength(1);
      expect(storage.data.has(ECOSYSTEM_CACHE_KEY)).toBe(true);
    });
    expect(requests[0]).toEqual({ url: ECOSYSTEM_CATALOG_URL, credentials: 'omit' });

    await user.click(screen.getByRole('button', { name: 'Rubric — Products' }));
    const popup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    const rostraLink = within(popup).getByRole('link', { name: /Rostra/ });
    expect(rostraLink.getAttribute('href')).toBe('https://rostra.judexlabs.com');
    expect(within(rostraLink).queryByText('In Dev')).toBeNull();

    cleanup();

    let secondFetchCount = 0;
    const cachedFetcher: EcosystemFetcher = async () => {
      secondFetchCount += 1;
      return jsonResponse(STATIC_ECOSYSTEM_CATALOG);
    };

    render(
      <EcosystemSwitcher
        currentProductId="rubric"
        locale="en"
        catalogUrl={ECOSYSTEM_CATALOG_URL}
        hrefOverrides={{ rubric: '/' }}
        fetcher={cachedFetcher}
        storage={storage}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Rubric — Products' }));
    const cachedPopup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    expect(
      within(cachedPopup)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://rostra.judexlabs.com');
    expect(secondFetchCount).toBe(0);

    cleanup();

    storage.setItem(
      ECOSYSTEM_CACHE_KEY,
      JSON.stringify({
        url: 'https://other.judexlabs.com/ecosystem.json',
        fetchedAt: Date.now() - ECOSYSTEM_CACHE_TTL_MS / 2,
        catalog: updatedCatalog,
      }),
    );

    let badFetchCount = 0;
    const badFetcher: EcosystemFetcher = async () => {
      badFetchCount += 1;
      return jsonResponse({
        ...STATIC_ECOSYSTEM_CATALOG,
        items: STATIC_ECOSYSTEM_CATALOG.items.map((item) =>
          item.id === 'rostra' ? { ...item, href: 'https://evil.example/rostra' } : item,
        ),
      });
    };

    render(
      <EcosystemSwitcher
        currentProductId="rubric"
        locale="en"
        catalogUrl={ECOSYSTEM_CATALOG_URL}
        hrefOverrides={{ rubric: '/' }}
        fetcher={badFetcher}
        storage={storage}
      />,
    );

    await waitFor(() => {
      expect(badFetchCount).toBe(1);
    });

    await user.click(screen.getByRole('button', { name: 'Rubric — Products' }));
    const fallbackPopup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    expect(
      within(fallbackPopup)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://github.com/judexlabs/rostra');
  });

  it('survives SecurityError-throwing sessionStorage cleanly', async () => {
    const user = userEvent.setup();
    let calls = 0;
    const fetcher: EcosystemFetcher = async () => {
      calls += 1;
      return jsonResponse(makeUpdatedCatalog());
    };

    render(
      <EcosystemSwitcher
        currentProductId="rubric"
        locale="en"
        catalogUrl={ECOSYSTEM_CATALOG_URL}
        fetcher={fetcher}
        storage={createThrowingStorage()}
      />,
    );

    await waitFor(() => {
      expect(calls).toBe(1);
    });

    await user.click(screen.getByRole('button', { name: 'Rubric — Products' }));
    const popup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    expect(
      within(popup)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://rostra.judexlabs.com');
  });
});

describe('SiteHeader and SiteShell ecosystem integration', () => {
  it('renders EcosystemSwitcher beside Rubric brand in SiteHeader and skips duplicate fetches under context', async () => {
    const user = userEvent.setup();
    let fetchCount = 0;
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return jsonResponse(STATIC_ECOSYSTEM_CATALOG);
    }) as typeof globalThis.fetch;

    render(
      <HeaderHarness>
        <EcosystemCatalogContext.Provider value={STATIC_ECOSYSTEM_CATALOG}>
          <SiteHeader pathname="/components" onNavigate={() => {}} />
        </EcosystemCatalogContext.Provider>
      </HeaderHarness>,
    );

    await user.click(screen.getByRole('button', { name: 'Rubric — Products' }));
    const popup = await screen.findByRole('dialog', { name: 'Judex Labs ecosystem' });
    expect(
      within(popup)
        .getByRole('link', { name: /Judex Labs/ })
        .getAttribute('href'),
    ).toBe('https://judexlabs.com');
    expect(
      within(popup)
        .getByRole('link', { name: /Rubric/ })
        .getAttribute('href'),
    ).toBe('/');
    expect(
      within(popup)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://github.com/judexlabs/rostra');
    expect(fetchCount).toBe(0);
  });

  it('fetches once in SiteShell and surfaces all 7 ecosystem links in both fallback and DocsLayout mobile drawers', async () => {
    const user = userEvent.setup();
    let fetchCount = 0;
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return jsonResponse(makeUpdatedCatalog());
    }) as typeof globalThis.fetch;

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <SiteShell pathname="/" onNavigate={() => {}}>
            <div>Home content</div>
          </SiteShell>
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    await waitFor(() => {
      expect(fetchCount).toBe(1);
    });

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    const fallbackDrawer = await screen.findByRole('dialog');
    for (const item of STATIC_ECOSYSTEM_CATALOG.items) {
      expect(
        within(fallbackDrawer).getByRole('link', { name: new RegExp(item.name) }),
      ).toBeDefined();
    }
    expect(
      within(fallbackDrawer)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://rostra.judexlabs.com');

    cleanup();
    window.sessionStorage.clear();
    fetchCount = 0;

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <SiteShell pathname="/docs" onNavigate={() => {}}>
            <DocsGuideView />
          </SiteShell>
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    await waitFor(() => {
      expect(fetchCount).toBe(1);
    });

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    const docsDrawer = await screen.findByRole('dialog');
    expect(
      within(docsDrawer)
        .getByRole('link', { name: /Rubric/ })
        .getAttribute('href'),
    ).toBe('/');
    expect(
      within(docsDrawer)
        .getByRole('link', { name: /Rostra/ })
        .getAttribute('href'),
    ).toBe('https://rostra.judexlabs.com');
    expect(fetchCount).toBe(1);
  });
});
