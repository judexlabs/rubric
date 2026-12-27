import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';
import { DEMO_SLUGS, loadDemoEntry } from '~/catalog/demos/loaders';
import { CATALOG_ITEMS } from '~/catalog/index';
import { DemoStage } from '~/components/demo-stage';
import { SiteStateProvider } from '~/lib/site-state';
import { parsePreviewSearch } from '~/lib/theme-init';
import { PreviewCanvas } from '~/routes/preview.$slug';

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

class FakeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return [];
  }
}

const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalResizeObserver = globalThis.ResizeObserver;

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver !== 'function') {
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      configurable: true,
      writable: true,
      value: FakeObserver,
    });
  }
  if (typeof globalThis.ResizeObserver !== 'function') {
    Object.defineProperty(globalThis, 'ResizeObserver', {
      configurable: true,
      writable: true,
      value: FakeObserver,
    });
  }
});

afterAll(() => {
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: originalIntersectionObserver,
  });
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: originalResizeObserver,
  });
});

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-preset');
  document.documentElement.removeAttribute('data-density');
  document.documentElement.style.colorScheme = '';
  window.localStorage.clear();
});

describe('Demo registry coverage (79 items)', () => {
  it('covers all 79 CATALOG_ITEMS slugs 1:1 and matches metadata example counts', async () => {
    const catalogSlugs = CATALOG_ITEMS.map((item) => item.slug).toSorted();
    const demoSlugs = [...DEMO_SLUGS].toSorted();

    expect(demoSlugs).toEqual(catalogSlugs);
    expect(DEMO_SLUGS).toHaveLength(79);

    for (const item of CATALOG_ITEMS) {
      const entry = await loadDemoEntry(item.slug);
      expect(entry, `Missing demo entry for "${item.slug}"`).toBeDefined();
      const exampleCount = entry === undefined ? 0 : 1 + entry.examples.length;
      expect(exampleCount, `Example count mismatch for "${item.slug}"`).toBe(item.examples.length);
    }
  });

  it('mounts every primary and secondary example renderer cleanly in jsdom', async () => {
    for (const item of CATALOG_ITEMS) {
      const entry = await loadDemoEntry(item.slug);
      if (entry === undefined) {
        throw new Error(`Missing demo entry for "${item.slug}"`);
      }

      const Primary = entry.primary;
      const primaryRender = render(
        <TestWrapper>
          <Primary />
        </TestWrapper>,
      );
      expect(primaryRender.container.firstElementChild).not.toBeNull();
      cleanup();

      for (const Example of entry.examples) {
        const secondaryRender = render(
          <TestWrapper>
            <Example />
          </TestWrapper>,
        );
        expect(secondaryRender.container.firstElementChild).not.toBeNull();
        cleanup();
      }
    }
  });
});

describe('DemoStage', () => {
  it('toggles between Preview and Code tabs and Web / Narrow container widths', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <DemoStage
          slug="button"
          title="Button variants"
          code="<Button>Save changes</Button>"
          previewMode="container"
        >
          <div>Interactive button canvas</div>
        </DemoStage>
      </TestWrapper>,
    );

    expect(screen.getByText('Interactive button canvas')).toBeDefined();

    const stageViewport = screen.getByTestId('demo-stage-viewport');
    expect(stageViewport.className).not.toContain('w-[375px]');

    await user.click(screen.getByRole('button', { name: /narrow/i }));
    expect(stageViewport.className).toContain('w-[375px]');

    await user.click(screen.getByRole('button', { name: /web/i }));
    expect(stageViewport.className).not.toContain('w-[375px]');

    await user.click(screen.getByRole('tab', { name: 'Code' }));
    expect(screen.getByText('<Button>Save changes</Button>')).toBeDefined();
  });

  it('switches to an iframe in Narrow mode when previewMode="iframe"', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <DemoStage slug="dialog" title="Modal Dialog" code="<Dialog />" previewMode="iframe">
          <div>Inline dialog trigger</div>
        </DemoStage>
      </TestWrapper>,
    );

    expect(screen.queryByTitle('Modal Dialog preview')).toBeNull();
    expect(screen.getByText('Inline dialog trigger')).toBeDefined();

    await user.click(screen.getByRole('button', { name: /narrow/i }));

    const iframe = screen.getByTitle('Modal Dialog preview');
    expect(iframe.tagName).toBe('IFRAME');
    expect(iframe.getAttribute('src')).toBe(
      '/preview/dialog?theme=light&preset=neutral&density=default',
    );
    expect(iframe.getAttribute('sandbox')).toBe('allow-same-origin allow-scripts');
  });

  it('renders an iframe immediately in Web mode when previewMode="iframe-always"', () => {
    render(
      <TestWrapper>
        <DemoStage
          slug="docs"
          title="Documentation Shell"
          code="<DocsLayout />"
          previewMode="iframe-always"
        >
          <div>Fallback content</div>
        </DemoStage>
      </TestWrapper>,
    );

    const iframe = screen.getByTitle('Documentation Shell preview');
    expect(iframe.tagName).toBe('IFRAME');
    expect(iframe.getAttribute('src')).toBe(
      '/preview/docs?theme=light&preset=neutral&density=default',
    );
    expect(iframe.getAttribute('sandbox')).toBe('allow-same-origin allow-scripts');
  });
});

describe('PreviewCanvas (/preview/$slug)', () => {
  it('applies theme, preset, and density from search params without overwriting localStorage', async () => {
    window.localStorage.setItem('rubric-theme', 'light');
    const buttonDemo = await loadDemoEntry('button');

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <PreviewCanvas
            slug="button"
            demoEntry={buttonDemo}
            search={{ theme: 'dark', preset: 'paper', density: 'compact' }}
          />
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-preset')).toBe('paper');
    expect(document.documentElement.getAttribute('data-density')).toBe('compact');
    expect(window.localStorage.getItem('rubric-theme')).toBe('light');
  });

  it('falls back safely when malformed query params are parsed into PreviewCanvas', async () => {
    const buttonDemo = await loadDemoEntry('button');
    const safeSearch = parsePreviewSearch({
      theme: 'evil',
      preset: '<script>',
      density: 'huge',
    });

    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <PreviewCanvas slug="button" demoEntry={buttonDemo} search={safeSearch} />
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-preset')).toBeNull();
    expect(document.documentElement.getAttribute('data-density')).toBeNull();
  });

  it('renders a minimal chromeless 404 state for an unknown slug', () => {
    render(
      <RubricMotionProvider>
        <TooltipProvider>
          <PreviewCanvas
            slug="unknown-widget"
            search={{ theme: 'light', preset: 'neutral', density: 'default' }}
          />
        </TooltipProvider>
      </RubricMotionProvider>,
    );

    expect(screen.getByText(/preview not found/i)).toBeDefined();
  });
});
