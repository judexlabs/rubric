import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import { normalizeCode } from '@/lib/code-tokens/result';
import { highlightCode } from '@/lib/highlight/highlighter';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import { loadDemoEntry } from '~/catalog/demos/loaders';
import { COMPONENT_GROUPS } from '~/catalog/groups';
import type { CatalogHighlightBundle } from '~/catalog/highlight-bundle-types';
import { loadHighlightBundle } from '~/catalog/highlight-bundles';
import { BLOCK_ITEMS, COMPONENT_ITEMS, getBlockBySlug, getComponentBySlug } from '~/catalog/index';
import { getDependencyInstallCommands, getInstallCommands } from '~/catalog/install-commands';
import { ItemDetailView } from '~/components/item-detail-view';
import { buildMarkedSummary, runSiteSearch } from '~/lib/site-search';
import { SiteStateProvider } from '~/lib/site-state';
import { BlocksIndexView } from '~/routes/_site/blocks.index';
import { ComponentsIndexView } from '~/routes/_site/components.index';

function TestWrapper({ children }: { readonly children: ReactElement }): ReactElement {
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
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-preset');
  document.documentElement.removeAttribute('data-density');
  document.documentElement.style.colorScheme = '';
  window.localStorage.clear();
});

describe('ItemDetailView', () => {
  it('renders full component detail sections for button', async () => {
    const user = userEvent.setup();
    const buttonItem = getComponentBySlug('button');
    expect(buttonItem).toBeDefined();
    if (buttonItem === undefined) {
      throw new Error('Expected button catalog item to exist.');
    }

    const { container } = render(
      <TestWrapper>
        <ItemDetailView item={buttonItem} />
      </TestWrapper>,
    );

    const breadcrumbs = container.querySelector('[data-slot="docs-breadcrumbs"]');
    expect(breadcrumbs).not.toBeNull();
    expect(breadcrumbs?.textContent).toContain('Components');
    expect(breadcrumbs?.textContent).toContain('Button');

    const copyPageBtn = screen.getByRole('button', { name: /copy page/i });
    expect(copyPageBtn).toBeDefined();

    await user.click(screen.getByRole('button', { name: /more page options/i }));
    const viewMdItem = await screen.findByRole('menuitem', { name: /view as markdown/i });
    expect(viewMdItem.getAttribute('href')).toBe('/components/button.md');
    const chatGptItem = screen.getByRole('menuitem', { name: /open in chatgpt/i });
    expect(chatGptItem.getAttribute('href')).toContain('https://chatgpt.com/?hints=search&q=');
    expect(chatGptItem.getAttribute('href')).toContain(
      encodeURIComponent('https://rubric.judexlabs.com/components/button.md'),
    );
    const claudeItem = screen.getByRole('menuitem', { name: /open in claude/i });
    expect(claudeItem.getAttribute('href')).toContain('https://claude.ai/new?q=');
    expect(claudeItem.getAttribute('href')).toContain(
      encodeURIComponent('https://rubric.judexlabs.com/components/button.md'),
    );
    await user.keyboard('{Escape}');

    const previewSection = container.querySelector('#preview');
    expect(previewSection).not.toBeNull();
    expect(previewSection?.textContent).not.toContain('registry:ui');
    expect(previewSection?.querySelectorAll('[data-slot="badge"]')).toHaveLength(0);
    expect(screen.getByTestId('demo-stage-viewport')).toBeDefined();

    const installSection = container.querySelector('#installation');
    expect(installSection).not.toBeNull();
    expect(screen.getByRole('tab', { name: /^command$/i })).toBeDefined();
    expect(screen.getByRole('tab', { name: /^manual$/i })).toBeDefined();
    expect(screen.getByText(/pnpm dlx shadcn@latest add/)).toBeDefined();

    const npxTab = screen.getByRole('tab', { name: /^npx$/i });
    await user.click(npxTab);
    expect(screen.getByText(/npx shadcn@latest add/)).toBeDefined();

    const depLinks = screen
      .getAllByRole('link')
      .filter((link) => link.textContent?.includes('@rubric/'));
    expect(depLinks.length).toBeGreaterThan(0);

    expect(container.querySelector('#examples')).not.toBeNull();
    expect(container.querySelector('#props')).not.toBeNull();

    const propsRegion = screen.getByRole('region', { name: /button props/i });
    expect(within(propsRegion).getByRole('columnheader', { name: /^prop$/i })).toBeDefined();
    expect(within(propsRegion).getByRole('columnheader', { name: /^type$/i })).toBeDefined();
    expect(within(propsRegion).getByRole('columnheader', { name: /^default$/i })).toBeDefined();
    expect(within(propsRegion).getByRole('columnheader', { name: /^description$/i })).toBeDefined();

    const a11ySection = container.querySelector('#accessibility');
    expect(a11ySection).not.toBeNull();
    const specList = a11ySection?.querySelector('dl');
    expect(specList).not.toBeNull();
    expect(specList?.textContent).toContain('Roles & Landmarks');
    expect(specList?.textContent).toContain('ARIA Notes');
    expect(specList?.textContent).toContain('Focus & Reduced Motion');
    expect(specList?.textContent).toContain('Narrow Screen Behavior');
    expect(a11ySection?.textContent).toContain(buttonItem.accessibility.ariaNotes[0] ?? '');
    expect(a11ySection?.textContent).toContain(buttonItem.accessibility.focusAndMotion[0] ?? '');
    expect(a11ySection?.textContent).toContain(buttonItem.accessibility.narrowScreenNotes[0] ?? '');
    expect(
      within(a11ySection as HTMLElement).getByRole('heading', {
        level: 3,
        name: /keyboard interactions/i,
      }),
    ).toBeDefined();
    expect(screen.getByRole('region', { name: /keyboard interactions/i })).toBeDefined();

    expect(container.querySelector('[data-slot="docs-pagination"]')).not.toBeNull();
  });

  it('links @rubric/code-tokens and @rubric/highlight dependencies to /docs#code-highlighting and documents new CodeBlock props', () => {
    const codeBlockItem = getBlockBySlug('code-block');
    expect(codeBlockItem).toBeDefined();
    if (codeBlockItem === undefined) {
      throw new Error('Expected code-block catalog item to exist.');
    }

    const codeBlockApi = codeBlockItem.apis.find((api) => api.name === 'CodeBlock');
    const propNames = new Set((codeBlockApi?.props ?? []).map((prop) => prop.name));
    expect(propNames.has('tokens')).toBe(true);
    expect(propNames.has('showLineNumbers')).toBe(true);
    expect(propNames.has('highlightLines')).toBe(true);
    expect(propNames.has('wrap')).toBe(true);
    expect(propNames.has('defaultWrap')).toBe(true);
    expect(propNames.has('onWrapChange')).toBe(true);
    expect(propNames.has('showWrapToggle')).toBe(true);
    expect(propNames.has('wrapLabel')).toBe(true);
    expect(
      codeBlockItem.examples.some((example) => example.id === 'pre-tokenized-code-block'),
    ).toBe(true);
    expect(codeBlockItem.examples.some((example) => example.id === 'wrapped-code-block')).toBe(
      true,
    );

    render(
      <TestWrapper>
        <ItemDetailView item={codeBlockItem} />
      </TestWrapper>,
    );
    expect(screen.getByRole('link', { name: '@rubric/code-tokens' }).getAttribute('href')).toBe(
      '/docs#code-highlighting',
    );
    expect(screen.getByRole('link', { name: '@rubric/button' }).getAttribute('href')).toBe(
      '/components/button',
    );
    cleanup();

    const liveCodeItem = getBlockBySlug('live-code-block');
    expect(liveCodeItem).toBeDefined();
    if (liveCodeItem === undefined) {
      throw new Error('Expected live-code-block catalog item to exist.');
    }

    render(
      <TestWrapper>
        <ItemDetailView item={liveCodeItem} />
      </TestWrapper>,
    );
    expect(screen.getByRole('link', { name: '@rubric/highlight' }).getAttribute('href')).toBe(
      '/docs#code-highlighting',
    );
  });

  it('renders full block detail sections including bundledModules and @rubric/* links for docs', async () => {
    const user = userEvent.setup();
    const docsItem = getBlockBySlug('docs');
    expect(docsItem).toBeDefined();
    if (docsItem === undefined) {
      throw new Error('Expected docs catalog item to exist.');
    }

    const { container } = render(
      <TestWrapper>
        <ItemDetailView item={docsItem} />
      </TestWrapper>,
    );

    const breadcrumbs = container.querySelector('[data-slot="docs-breadcrumbs"]');
    expect(breadcrumbs).not.toBeNull();
    expect(breadcrumbs?.textContent).toContain('Blocks');
    expect(breadcrumbs?.textContent).toContain('Documentation Kit');

    await user.click(screen.getByRole('button', { name: /more page options/i }));
    const viewMdItem = await screen.findByRole('menuitem', { name: /view as markdown/i });
    expect(viewMdItem.getAttribute('href')).toBe('/blocks/docs.md');
    await user.keyboard('{Escape}');

    const docsPreview = container.querySelector('#preview');
    expect(docsPreview).not.toBeNull();
    expect(docsPreview?.textContent).not.toContain('registry:block');
    expect(docsPreview?.textContent).not.toContain('Full Page Kit');
    expect(docsPreview?.textContent).not.toContain('Standalone Module');
    expect(docsPreview?.querySelectorAll('[data-slot="badge"]')).toHaveLength(0);

    const bundledSection = container.querySelector('#bundled-modules');
    expect(bundledSection).not.toBeNull();
    for (const modulePath of docsItem.bundledModules ?? []) {
      expect(bundledSection?.textContent).toContain(modulePath);
    }

    const buttonDepLink = screen.getByRole('link', { name: '@rubric/button' });
    expect(buttonDepLink.getAttribute('href')).toBe('/components/button');

    expect(container.querySelector('[data-slot="docs-pagination"]')).not.toBeNull();
  });

  it('aligns Example 1 with primary demo and Example 2 with secondary demo for button and docs', async () => {
    const buttonItem = getComponentBySlug('button');
    const docsItem = getBlockBySlug('docs');
    if (buttonItem === undefined || docsItem === undefined) {
      throw new Error('Expected button and docs catalog items to exist.');
    }

    const [buttonDemo, docsDemo] = await Promise.all([
      loadDemoEntry('button'),
      loadDemoEntry('docs'),
    ]);

    const buttonRender = render(
      <TestWrapper>
        <ItemDetailView item={buttonItem} demoEntry={buttonDemo} />
      </TestWrapper>,
    );

    const buttonEx1 = buttonRender.container.querySelector<HTMLElement>(
      '#examples [data-example-id="variants"]',
    );
    const buttonEx2 = buttonRender.container.querySelector<HTMLElement>(
      '#examples [data-example-id="sizes-and-render"]',
    );
    expect(buttonEx1).not.toBeNull();
    expect(buttonEx2).not.toBeNull();
    if (buttonEx1 === null || buttonEx2 === null) {
      throw new Error('Expected button example cards.');
    }

    expect(within(buttonEx1).getByRole('button', { name: 'Primary' })).toBeDefined();
    expect(within(buttonEx1).getByRole('button', { name: 'Destructive' })).toBeDefined();
    expect(within(buttonEx2).getByRole('button', { name: 'Extra small' })).toBeDefined();
    expect(within(buttonEx2).getByRole('link', { name: /anchor button/i })).toBeDefined();

    buttonRender.unmount();

    const docsRender = render(
      <TestWrapper>
        <ItemDetailView item={docsItem} demoEntry={docsDemo} />
      </TestWrapper>,
    );

    const docsEx1 = docsRender.container.querySelector<HTMLElement>(
      '#examples [data-example-id="docs-shell-layout"]',
    );
    const docsEx2 = docsRender.container.querySelector<HTMLElement>(
      '#examples [data-example-id="search-and-mdx-primitives"]',
    );
    expect(docsEx1).not.toBeNull();
    expect(docsEx2).not.toBeNull();
    if (docsEx1 === null || docsEx2 === null) {
      throw new Error('Expected docs example cards.');
    }

    expect(within(docsEx1).queryByRole('button', { name: /open search/i })).toBeNull();
    expect(within(docsEx2).getByText('Launch the safe search dialog')).toBeDefined();
    expect(within(docsEx2).getByRole('button', { name: /open search/i })).toBeDefined();
  });

  it('renders syntax token classes in examples and install commands when highlights are provided', async () => {
    const buttonItem = getComponentBySlug('button');
    if (buttonItem === undefined) {
      throw new Error('Expected button catalog item to exist.');
    }

    const highlights = await buildLiveHighlightBundle(buttonItem);
    const { container } = render(
      <TestWrapper>
        <ItemDetailView item={buttonItem} highlights={highlights} />
      </TestWrapper>,
    );

    expect(container.querySelector('#examples .rc-keyword, #examples .rc-function')).not.toBeNull();
    expect(
      container.querySelector('#installation .rc-keyword, #installation .rc-function'),
    ).not.toBeNull();
  });

  it('renders plain text code without rc-* classes when highlights are omitted', () => {
    const buttonItem = getComponentBySlug('button');
    if (buttonItem === undefined) {
      throw new Error('Expected button catalog item to exist.');
    }

    const { container } = render(
      <TestWrapper>
        <ItemDetailView item={buttonItem} />
      </TestWrapper>,
    );

    expect(container.querySelector('[class*="rc-"]')).toBeNull();
    const commands = getInstallCommands(buttonItem.installUrl);
    expect(container.querySelector('#installation')?.textContent).toContain(commands.pnpm);
    for (const example of buttonItem.examples) {
      const card = container.querySelector<HTMLElement>(
        `#examples [data-example-id="${example.id}"] pre code`,
      );
      expect(card).not.toBeNull();
      expect(card?.textContent).toBe(normalizeCode(example.code));
    }
  });

  it('falls back to plain text without crashing when highlights.examples omits an example id', async () => {
    const buttonItem = getComponentBySlug('button');
    if (buttonItem === undefined) {
      throw new Error('Expected button catalog item to exist.');
    }

    const [firstExample, secondExample] = buttonItem.examples;
    if (firstExample === undefined || secondExample === undefined) {
      throw new Error('Expected button item to have at least two examples.');
    }

    const fullHighlights = await buildLiveHighlightBundle(buttonItem);
    const partialExamples: Record<string, (typeof fullHighlights.examples)[string]> = {};
    const secondTokens = fullHighlights.examples[secondExample.id];
    if (secondTokens !== undefined) {
      partialExamples[secondExample.id] = secondTokens;
    }

    const { container } = render(
      <TestWrapper>
        <ItemDetailView
          item={buttonItem}
          highlights={{
            examples: partialExamples,
            install: fullHighlights.install,
          }}
        />
      </TestWrapper>,
    );

    const firstCard = container.querySelector<HTMLElement>(
      `#examples [data-example-id="${firstExample.id}"]`,
    );
    const secondCard = container.querySelector<HTMLElement>(
      `#examples [data-example-id="${secondExample.id}"]`,
    );
    expect(firstCard).not.toBeNull();
    expect(secondCard).not.toBeNull();
    expect(firstCard?.querySelector('[class*="rc-"]')).toBeNull();
    expect(firstCard?.querySelector('pre code')?.textContent).toBe(
      normalizeCode(firstExample.code),
    );
    expect(secondCard?.querySelector('.rc-keyword, .rc-function')).not.toBeNull();
  });

  it('supports Manual install tab with dependency commands, collapsible source viewer, and multi-file switcher', async () => {
    const user = userEvent.setup();
    const buttonItem = getComponentBySlug('button');
    const kbdItem = getComponentBySlug('kbd');
    const docsItem = getBlockBySlug('docs');
    if (buttonItem === undefined || kbdItem === undefined || docsItem === undefined) {
      throw new Error('Expected button, kbd, and docs catalog items to exist.');
    }

    const [buttonBundle, kbdBundle, docsBundle] = await Promise.all([
      loadHighlightBundle('button'),
      loadHighlightBundle('kbd'),
      loadHighlightBundle('docs'),
    ]);

    const buttonRender = render(
      <TestWrapper>
        <ItemDetailView item={buttonItem} highlights={buttonBundle} />
      </TestWrapper>,
    );

    await user.click(screen.getByRole('tab', { name: /^manual$/i }));
    const buttonInstall = buttonRender.container.querySelector<HTMLElement>('#installation');
    expect(buttonInstall).not.toBeNull();
    const buttonDepCommands = getDependencyInstallCommands(buttonItem.dependencies);
    expect(buttonDepCommands).not.toBeNull();
    expect(buttonInstall?.textContent).toContain(buttonDepCommands?.pnpm ?? '');
    expect(
      within(buttonInstall as HTMLElement).getByRole('link', { name: '@rubric/utils' }),
    ).toBeDefined();
    expect(buttonInstall?.textContent).toContain('components/ui/button.tsx');

    const expandButton = within(buttonInstall as HTMLElement).getByRole('button', {
      name: /expand code/i,
    });
    await user.click(expandButton);
    expect(
      within(buttonInstall as HTMLElement).getByRole('button', { name: /collapse code/i }),
    ).toBeDefined();
    buttonRender.unmount();

    const kbdRender = render(
      <TestWrapper>
        <ItemDetailView item={kbdItem} highlights={kbdBundle} />
      </TestWrapper>,
    );

    await user.click(screen.getByRole('tab', { name: /^manual$/i }));
    const kbdInstall = kbdRender.container.querySelector<HTMLElement>('#installation');
    expect(kbdInstall?.textContent).not.toContain('Install the following dependencies');
    expect(kbdInstall?.textContent).toContain('components/ui/kbd.tsx');
    kbdRender.unmount();

    const docsRender = render(
      <TestWrapper>
        <ItemDetailView item={docsItem} highlights={docsBundle} />
      </TestWrapper>,
    );

    await user.click(screen.getByRole('tab', { name: /^manual$/i }));
    const docsInstall = docsRender.container.querySelector<HTMLElement>('#installation');
    expect(docsInstall?.textContent).toContain('16 files');
    const fileGroup = within(docsInstall as HTMLElement).getByRole('group', {
      name: /select source file/i,
    });
    const sidebarFileBtn = within(fileGroup).getByRole('button', { name: 'docs-sidebar.tsx' });
    await user.click(sidebarFileBtn);
    expect(sidebarFileBtn.getAttribute('aria-pressed')).toBe('true');
    expect(docsInstall?.textContent).toContain('components/rubric/docs/docs-sidebar.tsx');
  });
});

async function buildLiveHighlightBundle(
  item: EnrichedCatalogItem,
): Promise<CatalogHighlightBundle> {
  const examples: Record<string, Awaited<ReturnType<typeof highlightCode>>> = {};
  for (const example of item.examples) {
    examples[example.id] = await highlightCode(example.code, 'tsx');
  }
  const commands = getInstallCommands(item.installUrl);
  const [pnpm, npm, bun] = await Promise.all([
    highlightCode(commands.pnpm, 'bash'),
    highlightCode(commands.npm, 'bash'),
    highlightCode(commands.bun, 'bash'),
  ]);
  return { examples, install: { pnpm, npm, bun } };
}

describe('ComponentsIndexView', () => {
  it('renders all 6 groups when unfiltered and omits the right TOC rail', () => {
    const { container } = render(
      <TestWrapper>
        <ComponentsIndexView />
      </TestWrapper>,
    );

    expect(container.querySelector('[data-slot="docs-toc"]')).toBeNull();

    for (const group of COMPONENT_GROUPS) {
      expect(screen.getByRole('heading', { level: 2, name: group.label })).toBeDefined();
    }

    const cardLinks = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href): href is string => href !== null && href.startsWith('/components/'));
    for (const item of COMPONENT_ITEMS) {
      expect(cardLinks).toContain(`/components/${item.slug}`);
    }
  });

  it('filters to the active group when activeGroup="overlays" is provided', () => {
    render(
      <TestWrapper>
        <ComponentsIndexView activeGroup="overlays" />
      </TestWrapper>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Overlays' })).toBeDefined();
    expect(screen.queryByRole('heading', { level: 2, name: 'Form Controls' })).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: 'Actions & Feedback' })).toBeNull();
  });
});

describe('BlocksIndexView', () => {
  it('groups blocks under Documentation and Application scenes and distinguishes kits from modules', () => {
    const { container } = render(
      <TestWrapper>
        <BlocksIndexView />
      </TestWrapper>,
    );

    expect(container.querySelector('[data-slot="docs-toc"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: /documentation/i })).toBeDefined();
    expect(screen.getByRole('heading', { level: 2, name: /application/i })).toBeDefined();
    expect(screen.getAllByRole('heading', { level: 3, name: /full page kit/i })).toHaveLength(2);
    expect(screen.getAllByRole('heading', { level: 3, name: /standalone modules/i })).toHaveLength(
      2,
    );

    const blockLinks = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href): href is string => href !== null && href.startsWith('/blocks/'));
    for (const item of BLOCK_ITEMS) {
      expect(blockLinks).toContain(`/blocks/${item.slug}`);
    }
  });
});

describe('runSiteSearch', () => {
  it('returns canonical slashless routes for dialog, docs, and oklch queries', async () => {
    const dialogResults = await runSiteSearch('dialog');
    expect(dialogResults.map((item) => item.url)).toContain('/components/dialog');

    const docsResults = await runSiteSearch('docs');
    const docsUrls = docsResults.map((item) => item.url);
    expect(docsUrls).toContain('/blocks/docs');
    expect(docsUrls).toContain('/docs');

    const oklchResults = await runSiteSearch('oklch');
    expect(oklchResults.map((item) => item.url)).toContain('/design-system');
  });

  it('preserves escaped <kbd> entities when highlighting single-letter queries like "t"', async () => {
    const kbdItem = getComponentBySlug('kbd');
    if (kbdItem === undefined) {
      throw new Error('Expected kbd catalog item to exist.');
    }

    const markedHtml = buildMarkedSummary(kbdItem.summary, ['t']);
    expect(markedHtml).toContain('&lt;kbd&gt;');
    expect(markedHtml).not.toContain('&l<mark>t</mark>;');
    expect(markedHtml).not.toContain('&g<mark>t</mark>;');

    const results = await runSiteSearch('t');
    const kbdResult = results.find((item) => item.url === '/components/kbd');
    expect(kbdResult).toBeDefined();
    if (kbdResult === undefined) {
      throw new Error('Expected /components/kbd in search results for "t".');
    }

    const { container } = render(<p>{kbdResult.excerpt}</p>);
    expect(container.textContent).toContain('<kbd>');
    expect(container.textContent).not.toContain('&lt;');
    expect(container.textContent).not.toContain('&gt;');
  });

  it('matches raw "<kbd>" queries and wraps escaped &lt;kbd&gt; cleanly in <mark>', async () => {
    const kbdItem = getComponentBySlug('kbd');
    if (kbdItem === undefined) {
      throw new Error('Expected kbd catalog item to exist.');
    }

    const markedHtml = buildMarkedSummary(kbdItem.summary, ['<kbd>']);
    expect(markedHtml).toContain('<mark>&lt;kbd&gt;</mark>');

    const results = await runSiteSearch('<kbd>');
    const kbdResult = results.find((item) => item.url === '/components/kbd');
    expect(kbdResult).toBeDefined();
    if (kbdResult === undefined) {
      throw new Error('Expected /components/kbd in search results for "<kbd>".');
    }

    const { container } = render(<p>{kbdResult.excerpt}</p>);
    const marks = Array.from(container.querySelectorAll('mark')).map((node) => node.textContent);
    expect(marks).toContain('<kbd>');
  });
});
