import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import {
  ALL_MARKDOWN_ROUTES,
  ALL_PRERENDER_ROUTES,
  getMarkdownPathForRoute,
} from '../app/src/config/routes.ts';
import { validateBuiltSite } from '../scripts/check-site.ts';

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

function withTempBuiltSite(fn: (tmpDir: string) => void): void {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rubric-site-isolation-'));
  try {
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
      writeFixtureFile(
        tmpDir,
        htmlRelPathForRoute(route),
        `<!doctype html><html><head>${headTags.join('')}</head><body>${route}</body></html>`,
      );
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
      writeFixtureFile(tmpDir, mdPath.replace(/^\/+/, ''), body);
    }

    writeFixtureFile(tmpDir, 'llms.txt', '# Rubric\n');
    writeFixtureFile(
      tmpDir,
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
    writeFixtureFile(tmpDir, 'r/registry.json', '{"items":[]}\n');

    fn(tmpDir);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

describe('validateBuiltSite Shiki JS regex engine isolation', () => {
  it('flags engine-javascript chunks containing JavaScriptScanner on non-live routes', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/engine-javascript-abc.js',
        'export class JavaScriptScanner {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'components/button/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/components/button.md" />',
          '<link rel="modulepreload" href="/assets/engine-javascript-abc.js" />',
          '</head><body>button</body></html>',
        ].join(''),
      );

      const violations = validateBuiltSite(tmpDir);
      expect(
        violations.some(
          (v) =>
            v.rule === 'shiki-isolation' &&
            v.route === '/components/button' &&
            v.message.includes('engine-javascript-abc.js'),
        ),
      ).toBe(true);
    });
  });

  it('allows engine-javascript chunks on live-code-block routes', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/engine-javascript-abc.js',
        'export class JavaScriptScanner {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'blocks/live-code-block/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/blocks/live-code-block.md" />',
          '<link rel="modulepreload" href="/assets/engine-javascript-abc.js" />',
          '</head><body>live-code-block</body></html>',
        ].join(''),
      );
      writeFixtureFile(
        tmpDir,
        'preview/live-code-block/index.html',
        [
          '<!doctype html><html><head>',
          '<meta name="robots" content="noindex" />',
          '<script type="module" src="/assets/engine-javascript-abc.js"></script>',
          '</head><body>preview</body></html>',
        ].join(''),
      );

      expect(validateBuiltSite(tmpDir).filter((v) => v.rule === 'shiki-isolation')).toEqual([]);
    });
  });

  it('ignores hyphenated data-src, data-href, data-rel, and non-exact modulepreload tokens', () => {
    withTempBuiltSite((tmpDir) => {
      writeFixtureFile(
        tmpDir,
        'assets/engine-javascript-abc.js',
        'export class JavaScriptScanner {}\n',
      );
      writeFixtureFile(
        tmpDir,
        'components/button/index.html',
        [
          '<!doctype html><html><head>',
          '<link rel="alternate" type="text/markdown" href="/components/button.md" />',
          '<script type="module" data-src="/assets/engine-javascript-abc.js"></script>',
          '<link rel="modulepreload" data-href="/assets/engine-javascript-abc.js" />',
          '<link data-rel="modulepreload" href="/assets/engine-javascript-abc.js" />',
          '<link rel="x-modulepreload" href="/assets/engine-javascript-abc.js" />',
          '</head><body>button</body></html>',
        ].join(''),
      );

      expect(validateBuiltSite(tmpDir).filter((v) => v.rule === 'shiki-isolation')).toEqual([]);
    });
  });
});
