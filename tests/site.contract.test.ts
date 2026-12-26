import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '../app/src/catalog/groups.ts';
import { BLOCK_ITEMS, COMPONENT_ITEMS } from '../app/src/catalog/index.ts';
import {
  renderLlmsTxt,
  renderRouteMarkdown,
  resolveMarkdownRoute,
} from '../app/src/catalog/markdown.ts';
import { ALL_MARKDOWN_ROUTES, SITE_ORIGIN } from '../app/src/config/routes.ts';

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

  it('renders all five required sections on /design-system', () => {
    const content = renderRouteMarkdown('/design-system') ?? '';
    expect(content).toContain('## Color & Surface Tokens');
    expect(content).toContain('## Density & Radii');
    expect(content).toContain('## Motion System');
    expect(content).toContain('## Responsive & Narrow-Viewport Contracts');
    expect(content).toContain('## Architectural Invariants');
  });

  it('links all primary Markdown mirrors and llms.txt from the home route', () => {
    const content = renderRouteMarkdown('/') ?? '';
    expect(content).toContain('/design-system.md');
    expect(content).toContain('/components.md');
    expect(content).toContain('/blocks.md');
    expect(content).toContain('/docs.md');
    expect(content).toContain('/llms.txt');
  });

  it('lists all 5 component groups and all 20 component .md links on /components', () => {
    const content = renderRouteMarkdown('/components') ?? '';
    for (const group of COMPONENT_GROUPS) {
      expect(content).toContain(group.label);
    }
    for (const item of COMPONENT_ITEMS) {
      expect(content).toContain(`/components/${item.slug}.md`);
    }
  });

  it('lists the Documentation scene and all 4 block .md links on /blocks', () => {
    const content = renderRouteMarkdown('/blocks') ?? '';
    for (const scene of BLOCK_SCENES) {
      expect(content).toContain(scene.label);
    }
    expect(content).toContain('Documentation');
    for (const item of BLOCK_ITEMS) {
      expect(content).toContain(`/blocks/${item.slug}.md`);
    }
  });

  it('documents CLI setup, theming/density, motion, and agent .md usage on /docs', () => {
    const content = renderRouteMarkdown('/docs') ?? '';
    expect(content).toContain('npx shadcn@latest add');
    expect(content).toContain('ThemeProvider');
    expect(content).toContain('data-density="compact"');
    expect(content).toContain('RUBRIC_MOTION');
    expect(content).toContain('/llms.txt');
    expect(content).toContain('.md');
  });

  it('keeps renderLlmsTxt() under 150 lines, lists .md mirrors, and matches tracked root llms.txt byte-for-byte', () => {
    const generated = renderLlmsTxt();
    const lines = generated.split('\n');
    expect(lines.length).toBeLessThan(150);

    expect(generated).toContain('/index.md');
    expect(generated).toContain('/design-system.md');
    expect(generated).toContain('/components.md');
    expect(generated).toContain('/blocks.md');
    expect(generated).toContain('/docs.md');
    expect(generated).toContain('/components/{slug}.md');
    expect(generated).toContain('/blocks/{slug}.md');

    const tracked = fs.readFileSync(LLMS_TXT_PATH, 'utf8');
    expect(generated).toBe(tracked);
  });
});
