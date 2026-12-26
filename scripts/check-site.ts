import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseSync } from 'oxc-parser';
import {
  ALL_MARKDOWN_ROUTES,
  ALL_PRERENDER_ROUTES,
  SITE_ORIGIN,
  getMarkdownPathForRoute,
} from '../app/src/config/routes.ts';

export interface SiteCheckViolation {
  readonly rule: string;
  readonly route?: string;
  readonly file?: string;
  readonly message: string;
}

const REQUIRED_ITEM_HEADINGS = ['## Installation', '## Props', '## Accessibility'] as const;
const SHIKI_ALLOWED_ROUTES = new Set(['/blocks/live-code-block', '/preview/live-code-block']);
const SHIKI_ENGINE_MARKER = 'JavaScriptScanner';
const SHIKI_GRAMMAR_PATTERN = /scopeName\\?"\s*:\s*\\?"(?:source|text)\./;
const EXTERNAL_URL_PATTERN = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function htmlRelPathForRoute(route: string): string {
  if (route === '/') {
    return 'index.html';
  }
  if (route === '/404') {
    return '404.html';
  }
  return `${route.replace(/^\/+/, '')}/index.html`;
}

function hasMarkdownAlternateLink(html: string, expectedMdPath: string): boolean {
  const linkMatches = html.match(/<link\b[^>]*>/gi);
  if (linkMatches === null) {
    return false;
  }
  const absoluteMdUrl = `${SITE_ORIGIN}${expectedMdPath}`;
  for (const tag of linkMatches) {
    if (
      !/\brel=(?:"alternate"|'alternate')/i.test(tag) ||
      !/\btype=(?:"text\/markdown"|'text\/markdown')/i.test(tag)
    ) {
      continue;
    }
    const hrefMatch = /\bhref=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const href = hrefMatch?.[1] ?? hrefMatch?.[2];
    if (href === expectedMdPath || href === absoluteMdUrl) {
      return true;
    }
  }
  return false;
}

function hasRobotsNoindex(html: string): boolean {
  const metaMatches = html.match(/<meta\b[^>]*>/gi);
  if (metaMatches === null) {
    return false;
  }
  for (const tag of metaMatches) {
    if (!/\bname=(?:"robots"|'robots')/i.test(tag)) {
      continue;
    }
    const contentMatch = /\bcontent=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const content = contentMatch?.[1] ?? contentMatch?.[2] ?? '';
    if (/\bnoindex\b/i.test(content)) {
      return true;
    }
  }
  return false;
}

function validateHtmlRoutes(resolvedClientDir: string, violations: SiteCheckViolation[]): void {
  for (const route of ALL_PRERENDER_ROUTES) {
    const relFile = htmlRelPathForRoute(route);
    const fullPath = path.join(resolvedClientDir, relFile);
    if (!fs.existsSync(fullPath)) {
      violations.push({
        rule: 'missing-html-route',
        route,
        file: relFile,
        message: `Expected prerendered HTML for route "${route}" at "${relFile}".`,
      });
      continue;
    }

    const html = fs.readFileSync(fullPath, 'utf8');
    const mdPath = getMarkdownPathForRoute(route);
    if (mdPath !== null && !hasMarkdownAlternateLink(html, mdPath)) {
      violations.push({
        rule: 'missing-markdown-alternate-link',
        route,
        file: relFile,
        message: `HTML for "${route}" is missing <link rel="alternate" type="text/markdown" href="${mdPath}">.`,
      });
    }

    if ((route === '/404' || route.startsWith('/preview/')) && !hasRobotsNoindex(html)) {
      violations.push({
        rule: 'missing-noindex',
        route,
        file: relFile,
        message: `HTML for "${route}" must declare a robots noindex meta tag.`,
      });
    }
  }
}

function validateMarkdownMirrors(
  resolvedClientDir: string,
  violations: SiteCheckViolation[],
): void {
  for (const route of ALL_MARKDOWN_ROUTES) {
    const mdPath = getMarkdownPathForRoute(route);
    if (mdPath === null) {
      continue;
    }
    const relMdFile = mdPath.replace(/^\/+/, '');
    const fullMdPath = path.join(resolvedClientDir, relMdFile);
    if (!fs.existsSync(fullMdPath)) {
      violations.push({
        rule: 'missing-markdown-file',
        route,
        file: relMdFile,
        message: `Expected Markdown mirror for "${route}" at "${relMdFile}".`,
      });
      continue;
    }

    const content = fs.readFileSync(fullMdPath, 'utf8');
    if (!content.startsWith('# ')) {
      violations.push({
        rule: 'invalid-markdown-heading',
        route,
        file: relMdFile,
        message: `Markdown mirror "${relMdFile}" must start with an H1 heading ("# ").`,
      });
    }

    if (route.startsWith('/components/') || route.startsWith('/blocks/')) {
      for (const heading of REQUIRED_ITEM_HEADINGS) {
        if (!content.includes(heading)) {
          violations.push({
            rule: 'missing-markdown-section',
            route,
            file: relMdFile,
            message: `Markdown mirror "${relMdFile}" is missing required heading "${heading}".`,
          });
        }
      }
    }
  }
}

function validateStaticSupportFiles(
  resolvedClientDir: string,
  violations: SiteCheckViolation[],
): void {
  const llmsPath = path.join(resolvedClientDir, 'llms.txt');
  if (!fs.existsSync(llmsPath)) {
    violations.push({
      rule: 'missing-llms-txt',
      file: 'llms.txt',
      message: 'Expected built llms.txt in client output directory.',
    });
  } else if (!fs.readFileSync(llmsPath, 'utf8').startsWith('# ')) {
    violations.push({
      rule: 'invalid-llms-txt',
      file: 'llms.txt',
      message: 'Built llms.txt must start with an H1 heading ("# ").',
    });
  }

  const headersPath = path.join(resolvedClientDir, '_headers');
  if (!fs.existsSync(headersPath)) {
    violations.push({
      rule: 'missing-headers',
      file: '_headers',
      message: 'Expected _headers file in client output directory.',
    });
  } else {
    const headers = fs.readFileSync(headersPath, 'utf8');
    if (!/Content-Type:\s*text\/markdown;\s*charset=utf-8/i.test(headers)) {
      violations.push({
        rule: 'missing-markdown-content-type',
        file: '_headers',
        message: '_headers must set "Content-Type: text/markdown; charset=utf-8" for .md files.',
      });
    }
    if (!/X-Frame-Options:\s*SAMEORIGIN/i.test(headers)) {
      violations.push({
        rule: 'missing-sameorigin-frame-header',
        file: '_headers',
        message: '_headers must set "X-Frame-Options: SAMEORIGIN".',
      });
    }
    if (/X-Frame-Options:\s*DENY/i.test(headers)) {
      violations.push({
        rule: 'forbidden-frame-deny-header',
        file: '_headers',
        message: '_headers must not set "X-Frame-Options: DENY" (breaks same-origin previews).',
      });
    }
  }

  const registryIndexPath = path.join(resolvedClientDir, 'r', 'registry.json');
  if (!fs.existsSync(registryIndexPath)) {
    violations.push({
      rule: 'missing-registry-index',
      file: 'r/registry.json',
      message: 'Expected compiled registry index at "r/registry.json".',
    });
  }
}

function stripUrlQueryAndHash(rawUrl: string): string {
  const queryIndex = rawUrl.indexOf('?');
  const hashIndex = rawUrl.indexOf('#');
  const cutIndex =
    queryIndex === -1 ? hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex);
  return cutIndex === -1 ? rawUrl : rawUrl.slice(0, cutIndex);
}

function resolveClientAssetPath(fromRelFile: string, rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || EXTERNAL_URL_PATTERN.test(trimmed)) {
    return null;
  }
  const clean = stripUrlQueryAndHash(trimmed);
  if (clean.length === 0) {
    return null;
  }
  const resolved = clean.startsWith('/')
    ? path.posix.normalize(clean.replace(/^\/+/, ''))
    : path.posix.normalize(path.posix.join(path.posix.dirname(fromRelFile), clean));
  if (resolved.startsWith('..') || !resolved.endsWith('.js')) {
    return null;
  }
  return resolved;
}

function collectAssetJsFiles(resolvedClientDir: string): string[] {
  const assetsDir = path.join(resolvedClientDir, 'assets');
  if (!fs.existsSync(assetsDir)) {
    return [];
  }
  const out: string[] = [];
  const walk = (dirPath: string): void => {
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      const absPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walk(absPath);
      } else if (entry.isFile() && entry.name.endsWith('.js')) {
        out.push(path.relative(resolvedClientDir, absPath).split(path.sep).join('/'));
      }
    }
  };
  walk(assetsDir);
  return out.toSorted();
}

function extractStaticJsImports(
  chunkRel: string,
  content: string,
  chunkSet: ReadonlySet<string>,
  violations: SiteCheckViolation[],
): string[] {
  const parsed = parseSync(chunkRel, content);
  if (parsed.errors.length > 0) {
    violations.push({
      rule: 'shiki-isolation',
      file: chunkRel,
      message: `Failed to parse JavaScript chunk "${chunkRel}" for Shiki isolation: ${parsed.errors.map((err) => err.message).join('; ')}`,
    });
    return [];
  }

  const deps = new Set<string>();
  const addSpecifier = (specifier: string): void => {
    const resolved = resolveClientAssetPath(chunkRel, specifier);
    if (resolved !== null && chunkSet.has(resolved)) {
      deps.add(resolved);
    }
  };

  for (const entry of parsed.module.staticImports) {
    addSpecifier(entry.moduleRequest.value);
  }
  for (const exportGroup of parsed.module.staticExports) {
    for (const entry of exportGroup.entries) {
      if (entry.moduleRequest !== null) {
        addSpecifier(entry.moduleRequest.value);
      }
    }
  }
  return [...deps].toSorted();
}

function extractHtmlModuleAssets(relHtmlFile: string, html: string): string[] {
  const refs = new Set<string>();
  for (const match of html.matchAll(/<script\b[^>]*>/gi)) {
    const tag = match[0];
    const srcMatch = /(?<![\w-])src=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const rawSrc = srcMatch?.[1] ?? srcMatch?.[2];
    if (rawSrc !== undefined) {
      const resolved = resolveClientAssetPath(relHtmlFile, rawSrc);
      if (resolved !== null) {
        refs.add(resolved);
      }
    }
  }
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    if (
      !/(?<![\w-])rel=(?:"[^"]*(?<![\w-])modulepreload(?![\w-])[^"]*"|'[^']*(?<![\w-])modulepreload(?![\w-])[^']*')/i.test(
        tag,
      )
    ) {
      continue;
    }
    const hrefMatch = /(?<![\w-])href=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const rawHref = hrefMatch?.[1] ?? hrefMatch?.[2];
    if (rawHref !== undefined) {
      const resolved = resolveClientAssetPath(relHtmlFile, rawHref);
      if (resolved !== null) {
        refs.add(resolved);
      }
    }
  }
  return [...refs].toSorted();
}

function validateShikiIsolation(resolvedClientDir: string, violations: SiteCheckViolation[]): void {
  const jsFiles = collectAssetJsFiles(resolvedClientDir);
  if (jsFiles.length === 0) {
    return;
  }

  const chunkSet = new Set(jsFiles);
  const shikiChunks = new Set<string>();
  const staticDeps = new Map<string, readonly string[]>();

  for (const chunkRel of jsFiles) {
    const content = fs.readFileSync(path.join(resolvedClientDir, chunkRel), 'utf8');
    if (
      content.includes('ShikiError') ||
      content.includes(SHIKI_ENGINE_MARKER) ||
      SHIKI_GRAMMAR_PATTERN.test(content)
    ) {
      shikiChunks.add(chunkRel);
    }
    staticDeps.set(chunkRel, extractStaticJsImports(chunkRel, content, chunkSet, violations));
  }

  if (shikiChunks.size === 0) {
    return;
  }

  for (const route of ALL_PRERENDER_ROUTES) {
    if (SHIKI_ALLOWED_ROUTES.has(route)) {
      continue;
    }
    const relFile = htmlRelPathForRoute(route);
    const fullPath = path.join(resolvedClientDir, relFile);
    if (!fs.existsSync(fullPath)) {
      continue;
    }

    const html = fs.readFileSync(fullPath, 'utf8');
    const queue = extractHtmlModuleAssets(relFile, html).filter((asset) => chunkSet.has(asset));
    const visited = new Set<string>();
    const reachedShiki = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift();
      if (current === undefined || visited.has(current)) {
        continue;
      }
      visited.add(current);
      if (shikiChunks.has(current)) {
        reachedShiki.add(current);
      }
      for (const dep of staticDeps.get(current) ?? []) {
        if (!visited.has(dep)) {
          queue.push(dep);
        }
      }
    }

    for (const chunkRel of [...reachedShiki].toSorted()) {
      violations.push({
        rule: 'shiki-isolation',
        route,
        file: relFile,
        message: `Page "${route}" (${relFile}) statically loads Shiki chunk "${chunkRel}".`,
      });
    }
  }
}

export function validateBuiltSite(clientDir: string): readonly SiteCheckViolation[] {
  const resolvedClientDir = path.resolve(clientDir);
  const violations: SiteCheckViolation[] = [];

  validateHtmlRoutes(resolvedClientDir, violations);
  validateMarkdownMirrors(resolvedClientDir, violations);
  validateStaticSupportFiles(resolvedClientDir, violations);
  validateShikiIsolation(resolvedClientDir, violations);

  return violations;
}

function runCli(): void {
  const clientDir = path.resolve('dist/client');
  const violations = validateBuiltSite(clientDir);
  if (violations.length > 0) {
    console.error(`Site check failed with ${violations.length} violation(s):`);
    for (const violation of violations) {
      const scope = [violation.route, violation.file].filter(Boolean).join(' ');
      const prefix = scope.length > 0 ? `[${violation.rule}] (${scope})` : `[${violation.rule}]`;
      console.error(`  - ${prefix} ${violation.message}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `Site check passed: ${ALL_PRERENDER_ROUTES.length} HTML routes, ${ALL_MARKDOWN_ROUTES.length} Markdown mirrors, llms.txt, _headers, and r/registry.json verified.`,
  );
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runCli();
}
