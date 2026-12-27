import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '../app/src/catalog/groups.ts';
import { BLOCK_ITEMS, COMPONENT_ITEMS } from '../app/src/catalog/index.ts';
import {
  renderLlmsTxt,
  renderRouteMarkdown,
  resolveMarkdownRoute,
} from '../app/src/catalog/markdown.ts';
import {
  ALL_MARKDOWN_ROUTES,
  ALL_PRERENDER_ROUTES,
  SITE_ORIGIN,
  getMarkdownPathForRoute,
} from '../app/src/config/routes.ts';
import { RUBRIC_TOKEN_KINDS } from '../registry/default/lib/code-tokens/types.ts';
import { validateBuiltSite } from '../scripts/check-site.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const LLMS_TXT_PATH = path.join(REPO_ROOT, 'llms.txt');

describe('site markdown renderer contracts', () => {
  it('renders non-empty UTF-8 Markdown for every route in ALL_MARKDOWN_ROUTES', () => {
    for (const route of ALL_MARKDOWN_ROUTES) {
      const markdown = renderRouteMarkdown(route);
      expect(markdown, `expected markdown for ${route}`).not.toBeNull();
      const content = markdown ?? '';
      expect(content.startsWith('# '), `${route} should start with an H1 heading`).toBe(true);
      expect(content.endsWith('\n'), `${route} should end with a trailing newline`).toBe(true);
      expect(content).not.toContain('<script');
      expect(content).not.toMatch(/\/Users\/[a-zA-Z0-9._-]+/);
    }
  });

  it('returns null for preview, 404, and unknown routes', () => {
    expect(renderRouteMarkdown('/preview/button')).toBeNull();
    expect(renderRouteMarkdown('/404')).toBeNull();
    expect(renderRouteMarkdown('/components/nonexistent')).toBeNull();
    expect(renderRouteMarkdown('/blocks/nonexistent')).toBeNull();
    expect(renderRouteMarkdown('/unknown')).toBeNull();
  });

  it('resolves valid .md mirror paths and rejects invalid ones', () => {
    expect(resolveMarkdownRoute('/index.md')).toBe('/');
    expect(resolveMarkdownRoute('/design-system.md')).toBe('/design-system');
    expect(resolveMarkdownRoute('/components.md')).toBe('/components');
    expect(resolveMarkdownRoute('/components/dialog.md')).toBe('/components/dialog');
    expect(resolveMarkdownRoute('/blocks.md')).toBe('/blocks');
    expect(resolveMarkdownRoute('/blocks/docs.md')).toBe('/blocks/docs');
    expect(resolveMarkdownRoute('/icons.md')).toBe('/icons');
    expect(resolveMarkdownRoute('/docs.md')).toBe('/docs');

    expect(resolveMarkdownRoute('/components/nope.md')).toBeNull();
    expect(resolveMarkdownRoute('/preview/button.md')).toBeNull();
    expect(resolveMarkdownRoute('/404.md')).toBeNull();
    expect(resolveMarkdownRoute('/unknown')).toBeNull();
  });

  it('renders complete installation, examples, props, and accessibility sections for every component and block', () => {
    for (const item of [...COMPONENT_ITEMS, ...BLOCK_ITEMS]) {
      const route = item.kind === 'component' ? `/components/${item.slug}` : `/blocks/${item.slug}`;
      const content = renderRouteMarkdown(route) ?? '';

      expect(content).toContain(`# ${item.title}`);
      expect(content).toContain('## Installation');
      expect(content).toContain(`npx shadcn@latest add ${SITE_ORIGIN}/r/${item.slug}.json`);
      expect(content).toContain('## Examples');
      expect(content).toContain('## Props');
      expect(content).toContain('## Accessibility');
      expect(content).not.toContain('<script');
      expect(content).not.toContain('/Users/');
    }
  });

  it('renders all seven required sections including Code syntax tokens on /design-system', () => {
    const content = renderRouteMarkdown('/design-system') ?? '';
    expect(content).toContain('## Color & Surface Tokens');
    expect(content).toContain('## Typography & Numeric Rhythm');
    expect(content).toContain('Inter Variable');
    expect(content).toContain('JetBrains Mono Variable');
    expect(content).toContain('.rubric-prose');
    expect(content).toContain('.rubric-numeric');
    expect(content).toContain('## Density & Radii');
    expect(content).toContain('## Motion System');
    expect(content).toContain('## Responsive & Narrow-Viewport Contracts');
    expect(content).toContain('## Code syntax');
    expect(content).toContain('## Architectural Invariants');

    const nonPlainKinds = RUBRIC_TOKEN_KINDS.filter((kind) => kind !== 'plain');
    expect(nonPlainKinds).toHaveLength(14);
    for (const kind of nonPlainKinds) {
      expect(content).toContain(`--rubric-code-${kind}`);
    }
    expect(content).not.toContain('--rubric-code-plain');
  });

  it('links all primary Markdown mirrors and llms.txt from the home route', () => {
    const content = renderRouteMarkdown('/') ?? '';
    expect(content).toContain('/design-system.md');
    expect(content).toContain('/components.md');
    expect(content).toContain('/blocks.md');
    expect(content).toContain('/icons.md');
    expect(content).toContain('/docs.md');
    expect(content).toContain('/llms.txt');
  });

  it('lists all 6 component groups and all 60 component .md links on /components', () => {
    const content = renderRouteMarkdown('/components') ?? '';
    for (const group of COMPONENT_GROUPS) {
      expect(content).toContain(group.label);
    }
    for (const item of COMPONENT_ITEMS) {
      expect(content).toContain(`/components/${item.slug}.md`);
    }
  });

  it('lists the Documentation and Application scenes and all 7 block .md links on /blocks', () => {
    const content = renderRouteMarkdown('/blocks') ?? '';
    for (const scene of BLOCK_SCENES) {
      expect(content).toContain(scene.label);
    }
    expect(content).toContain('Documentation');
    expect(content).toContain('Application');
    for (const item of BLOCK_ITEMS) {
      expect(content).toContain(`/blocks/${item.slug}.md`);
    }
  });

  it('lists all 32 animated Lucide icon items and bundle on /icons', () => {
    const content = renderRouteMarkdown('/icons') ?? '';
    expect(content).toContain('# Rubric Animated Icons');
    expect(content).toContain('@rubric/icons-lucide');
    expect(content).toContain('@rubric/icon-bell');
    expect(content).toContain('@rubric/icon-trash');
    expect(content).toContain('trash-2');
    expect(content).toContain('@rubric/icon-volume-2');
    expect(content).toContain('@rubric/icon-loader-circle');
  });

  it('documents CLI setup, theming/density, motion, code highlighting, and agent .md usage on /docs', () => {
    const content = renderRouteMarkdown('/docs') ?? '';
    expect(content).toContain('npx shadcn@latest add');
    expect(content).toContain('ThemeProvider');
    expect(content).toContain('data-density="compact"');
    expect(content).toContain('RUBRIC_MOTION');
    expect(content).toContain('## Code highlighting');
    expect(content).toContain('rehypeRubricCode');
    expect(content).toContain('highlightCode');
    expect(content).toContain('LiveCodeBlock');
    expect(content).toContain('/llms.txt');
    expect(content).toContain('.md');
  });

  it('keeps renderLlmsTxt() under 150 lines, lists .md mirrors, and matches tracked root llms.txt byte-for-byte', () => {
    const generated = renderLlmsTxt();
    const lines = generated.split('\n');
    expect(lines.length).toBeLessThan(150);

    expect(generated).toContain('@rubric/use-mobile');
    expect(generated).toContain('@rubric/code-tokens');
    expect(generated).toContain('@rubric/highlight');
    expect(generated).toContain('@rubric/rehype-code');
    expect(generated).toContain('@rubric/sidebar');
    expect(generated).toContain('@rubric/data-table');
    expect(generated).toContain('live-code-block');
    expect(generated).toContain('/index.md');
    expect(generated).toContain('/design-system.md');
    expect(generated).toContain('/components.md');
    expect(generated).toContain('/blocks.md');
    expect(generated).toContain('/icons.md');
    expect(generated).toContain('/docs.md');
    expect(generated).toContain('@rubric/icon-motion');
    expect(generated).toContain('@rubric/icons-lucide');
    expect(generated).toContain('/components/{slug}.md');
    expect(generated).toContain('/blocks/{slug}.md');

    const tracked = fs.readFileSync(LLMS_TXT_PATH, 'utf8');
    expect(generated).toBe(tracked);
  });
});

function writeFixtureFile(rootDir: string, relPath: string, content: string): void {
  const fullPath = path.join(rootDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

function htmlRelPathForRoute(route: string): string {
  if (route === '/') {
    return 'index.html';
  }
  if (route === '/404') {
    return '404.html';
  }
  return `${route.replace(/^\/+/, '')}/index.html`;
}

function createValidBuiltSiteFixture(rootDir: string): void {
  for (const route of ALL_PRERENDER_ROUTES) {
    const mdPath = getMarkdownPathForRoute(route);
    const isNoindex = route === '/404' || route.startsWith('/preview/');
    const headTags: string[] = [];
    if (mdPath !== null) {
      headTags.push(`<link rel="alternate" type="text/markdown" href="${mdPath}" />`);
    }
    if (isNoindex) {
      headTags.push('<meta name="robots" content="noindex" />');
    }
    const html = `<!doctype html><html><head>${headTags.join('')}</head><body>${route}</body></html>`;
    writeFixtureFile(rootDir, htmlRelPathForRoute(route), html);
  }

  for (const route of ALL_MARKDOWN_ROUTES) {
    const mdPath = getMarkdownPathForRoute(route);
    if (mdPath === null) {
      continue;
    }
    const isItemRoute = route.startsWith('/components/') || route.startsWith('/blocks/');
    const body = isItemRoute
      ? `# ${route}\n\n## Installation\n\n## Props\n\n## Accessibility\n`
      : `# ${route}\n`;
    writeFixtureFile(rootDir, mdPath.replace(/^\/+/, ''), body);
  }

  writeFixtureFile(rootDir, 'llms.txt', '# Rubric\n');
  writeFixtureFile(
    rootDir,
    '_headers',
    [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '  X-Frame-Options: SAMEORIGIN',
      '',
      '/*.md',
      '  Content-Type: text/markdown; charset=utf-8',
      '',
    ].join('\n'),
  );
  writeFixtureFile(rootDir, 'r/registry.json', '{"items":[]}\n');
}

function withTempBuiltSite(fn: (tmpDir: string) => void): void {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rubric-site-check-'));
  try {
    createValidBuiltSiteFixture(tmpDir);
    fn(tmpDir);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

describe('validateBuiltSite', () => {
  it('returns no violations for a valid built-site fixture', () => {
    withTempBuiltSite((tmpDir) => {
      expect(validateBuiltSite(tmpDir)).toEqual([]);
    });
  });

  it('reports a missing HTML route', () => {
    withTempBuiltSite((tmpDir) => {
      fs.rmSync(path.join(tmpDir, 'components/button/index.html'));
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some((v) => v.rule === 'missing-html-route' && v.route === '/components/button'),
      ).toBe(true);
    });
  });

  it('reports a missing .md file', () => {
    withTempBuiltSite((tmpDir) => {
      fs.rmSync(path.join(tmpDir, 'components/button.md'));
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) => v.rule === 'missing-markdown-file' && v.route === '/components/button',
        ),
      ).toBe(true);
    });
  });

  it('reports a missing markdown alternate link in content HTML', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'design-system/index.html',
        '<!doctype html><html><head><title>Design System</title></head><body></body></html>',
      );
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) => v.rule === 'missing-markdown-alternate-link' && v.route === '/design-system',
        ),
      ).toBe(true);
    });
  });

  it('reports a missing ## Accessibility heading in an item .md file', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(tmpDir, 'components/dialog.md', '# Dialog\n\n## Installation\n\n## Props\n');
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) =>
            v.rule === 'missing-markdown-section' &&
            v.route === '/components/dialog' &&
            v.message.includes('## Accessibility'),
        ),
      ).toBe(true);
    });
  });

  it('reports X-Frame-Options: DENY in _headers', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        '_headers',
        [
          '/*',
          '  X-Frame-Options: DENY',
          '',
          '/*.md',
          '  Content-Type: text/markdown; charset=utf-8',
          '',
        ].join('\n'),
      );
      const violations = validateBuiltSite(tmpDir);
      expect(violations.some((v) => v.rule === 'forbidden-frame-deny-header')).toBe(true);
      expect(violations.some((v) => v.rule === 'missing-sameorigin-frame-header')).toBe(true);
    });
  });

  it('reports missing noindex on preview pages and 404.html', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'preview/button/index.html',
        '<!doctype html><html><head></head><body>preview</body></html>',
      );
      writeFixtureFile(
        tmpDir,
        '404.html',
        '<!doctype html><html><head></head><body>not found</body></html>',
      );
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some((v) => v.rule === 'missing-noindex' && v.route === '/preview/button'),
      ).toBe(true);
      expect(violations.some((v) => v.rule === 'missing-noindex' && v.route === '/404')).toBe(true);
    });
  });

  it('reports missing r/registry.json', () => {
    withTempBuiltSite((tmpDir) => {
      fs.rmSync(path.join(tmpDir, 'r/registry.json'));
      const violations = validateBuiltSite(tmpDir);
      expect(violations.some((v) => v.rule === 'missing-registry-index')).toBe(true);
    });
  });

  it('reports shiki-isolation when a non-live page modulepreloads a Shiki chunk directly', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/shiki-core.js',
        'export class ShikiError extends Error {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'components/button/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/components/button.md" />',
          '<link rel="modulepreload" href="/assets/shiki-core.js" />',
          '</head><body>button</body></html>',
        ].join(''),
      );
      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) =>
            v.rule === 'shiki-isolation' &&
            v.route === '/components/button' &&
            v.message.includes('shiki-core.js'),
        ),
      ).toBe(true);
    });
  });

  it('allows Shiki chunks referenced only by /blocks/live-code-block and /preview/live-code-block', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/shiki-core.js',
        'export class ShikiError extends Error {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'blocks/live-code-block/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/blocks/live-code-block.md" />',
          '<link rel="modulepreload" href="/assets/shiki-core.js" />',
          '</head><body>live-code-block</body></html>',
        ].join(''),
      );
      writeFixtureFile(
        tmpDir,
        'preview/live-code-block/index.html',
        [
          '<!doctype html><html><head>',
          '<meta name="robots" content="noindex" />',
          '<script type="module" src="/assets/shiki-core.js"></script>',
          '</head><body>preview</body></html>',
        ].join(''),
      );
      expect(validateBuiltSite(tmpDir).filter((v) => v.rule === 'shiki-isolation')).toEqual([]);
    });
  });

  it('follows static imports transitively and ignores dynamic import() for shiki-isolation', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/shiki-core.js',
        'export class ShikiError extends Error {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'assets/shiki-lang.js',
        'export const g = {"scopeName":"source.ts"};\n',
      );
      writeFixtureFile(tmpDir, 'assets/static-entry.js', 'import"./shiki-core.js";\n');
      writeFixtureFile(
        tmpDir,
        'assets/lazy-entry.js',
        'export const load=()=>import("./shiki-lang.js");\n',
      );
      writeFixtureFile(
        tmpDir,
        'components/badge/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/components/badge.md" />',
          '<script type="module" src="/assets/static-entry.js"></script>',
          '</head><body>badge</body></html>',
        ].join(''),
      );
      writeFixtureFile(
        tmpDir,
        'components/card/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/components/card.md" />',
          '<script type="module" src="/assets/lazy-entry.js"></script>',
          '</head><body>card</body></html>',
        ].join(''),
      );

      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) =>
            v.rule === 'shiki-isolation' &&
            v.route === '/components/badge' &&
            v.message.includes('shiki-core.js'),
        ),
      ).toBe(true);
      expect(
        violations.some((v) => v.rule === 'shiki-isolation' && v.route === '/components/card'),
      ).toBe(false);
    });
  });

  const builtButtonHtmlPath = path.join(
    REPO_ROOT,
    'dist',
    'client',
    'components',
    'button',
    'index.html',
  );
  it.runIf(fs.existsSync(builtButtonHtmlPath))(
    'renders tokenized classes with zero inline color styles in built components/button HTML',
    () => {
      const html = fs.readFileSync(builtButtonHtmlPath, 'utf8');
      expect(html).toContain('rc-keyword');
      expect(html).not.toContain('style="color:');
    },
  );
});
