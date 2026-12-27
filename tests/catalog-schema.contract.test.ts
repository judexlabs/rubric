import fs from 'node:fs';
import path from 'node:path';
import { parseSync } from 'oxc-parser';
import { describe, expect, it } from 'vite-plus/test';
import type { CatalogItemMeta } from '../app/src/catalog/catalog-types.ts';
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
} from '../app/src/catalog/design-system-data.ts';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '../app/src/catalog/groups.ts';
import {
  BLOCK_ITEMS,
  CATALOG_ITEMS,
  COMPONENT_ITEMS,
  getBlockBySlug,
  getCatalogItemBySlug,
  getComponentBySlug,
} from '../app/src/catalog/index.ts';
import { validateCatalogItemMeta } from '../app/src/catalog/schema.ts';
import {
  ALL_MARKDOWN_ROUTES,
  ALL_PRERENDER_ROUTES,
  SITE_ORIGIN,
  getMarkdownPathForRoute,
} from '../app/src/config/routes.ts';

interface RegistryStyleCssVars {
  readonly light: Readonly<Record<string, string>>;
  readonly dark: Readonly<Record<string, string>>;
}

interface RegistryFileEntry {
  readonly path: string;
}

interface RegistryItem {
  readonly name: string;
  readonly type: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly files?: readonly RegistryFileEntry[];
  readonly cssVars?: RegistryStyleCssVars;
}

interface RegistryManifest {
  readonly items: readonly RegistryItem[];
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const UI_DIR = path.join(REPO_ROOT, 'registry', 'default', 'ui');
const OVERLAY_SLUGS = new Set([
  'dialog',
  'sheet',
  'dropdown-menu',
  'popover',
  'tooltip',
  'alert-dialog',
  'select',
  'combobox',
  'toast',
  'hover-card',
  'context-menu',
  'drawer',
  'command',
  'menubar',
  'navigation-menu',
]);
const KIT_BLOCK_SLUGS = new Set(['docs', 'sidebar']);

function readRuntimeExports(filePath: string): string[] {
  const source = fs.readFileSync(filePath, 'utf8');
  const parsed = parseSync(filePath, source);
  const exports: string[] = [];

  for (const exportGroup of parsed.module.staticExports) {
    for (const entry of exportGroup.entries) {
      if (!entry.isType && entry.exportName.name !== null) {
        exports.push(entry.exportName.name);
      }
    }
  }

  return exports.toSorted();
}

describe('catalog schema, 79 enriched registry specs, and canonical routes', () => {
  it('flags empty summary, examples, apis, ariaNotes, and keyboard bindings', () => {
    const invalid: CatalogItemMeta = {
      slug: 'invalid-item',
      title: 'Invalid Item',
      kind: 'component',
      group: 'actions-feedback',
      summary: '   ',
      previewMode: 'container',
      examples: [],
      apis: [],
      accessibility: {
        roles: [],
        ariaNotes: [],
        keyboard: [],
        focusAndMotion: [],
        narrowScreenNotes: [],
      },
    };

    const errors = validateCatalogItemMeta(invalid);
    expect(errors.some((message) => message.includes('summary'))).toBe(true);
    expect(errors.some((message) => message.includes('examples'))).toBe(true);
    expect(errors.some((message) => message.includes('apis'))).toBe(true);
    expect(errors.some((message) => message.includes('ariaNotes'))).toBe(true);
    expect(errors.some((message) => message.includes('keyboard'))).toBe(true);
  });

  it('maintains 1:1 parity with all 72 registry:ui and 7 registry:block items in registry.json', () => {
    const manifest = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) as RegistryManifest;
    const uiItems = manifest.items.filter((item) => item.type === 'registry:ui');
    const blockItems = manifest.items.filter((item) => item.type === 'registry:block');

    expect(COMPONENT_GROUPS).toHaveLength(6);
    expect(BLOCK_SCENES).toHaveLength(2);
    expect(COMPONENT_ITEMS).toHaveLength(72);
    expect(BLOCK_ITEMS).toHaveLength(7);
    expect(CATALOG_ITEMS).toHaveLength(79);
    expect(COMPONENT_ITEMS.map((item) => item.slug).toSorted()).toEqual(
      uiItems.map((item) => item.name).toSorted(),
    );
    expect(BLOCK_ITEMS.map((item) => item.slug).toSorted()).toEqual(
      blockItems.map((item) => item.name).toSorted(),
    );

    const validComponentGroupIds = new Set<string>(COMPONENT_GROUPS.map((group) => group.id));
    const validBlockSceneIds = new Set<string>(BLOCK_SCENES.map((scene) => scene.id));

    for (const uiEntry of uiItems) {
      const item = getComponentBySlug(uiEntry.name);
      expect(item).toBeDefined();
      expect(getCatalogItemBySlug(uiEntry.name)).toBe(item);
      expect(validateCatalogItemMeta(item!)).toEqual([]);
      expect(item!.kind).toBe('component');
      expect(validComponentGroupIds.has(item!.group)).toBe(true);
      expect(item!.registryType).toBe('registry:ui');
      expect(item!.installUrl).toBe(`${SITE_ORIGIN}/r/${uiEntry.name}.json`);
      expect(item!.dependencies).toEqual(uiEntry.dependencies ?? []);
      expect(item!.registryDependencies).toEqual(uiEntry.registryDependencies ?? []);
      expect(item!.files).toEqual((uiEntry.files ?? []).map((file) => file.path));
      expect(item!.examples.length).toBeGreaterThanOrEqual(2);
      expect(item!.previewMode).toBe(OVERLAY_SLUGS.has(uiEntry.name) ? 'iframe' : 'container');

      const uiFile = path.join(UI_DIR, `${uiEntry.name}.tsx`);
      expect(fs.existsSync(uiFile)).toBe(true);

      const expectedExports = readRuntimeExports(uiFile);
      const documentedExports = item!.apis.map((api) => api.name).toSorted();
      expect(documentedExports).toEqual(expectedExports);
    }

    for (const blockEntry of blockItems) {
      const item = getBlockBySlug(blockEntry.name);
      expect(item).toBeDefined();
      expect(getCatalogItemBySlug(blockEntry.name)).toBe(item);
      expect(validateCatalogItemMeta(item!)).toEqual([]);
      expect(item!.kind).toBe('block');
      expect(validBlockSceneIds.has(item!.group)).toBe(true);
      expect(item!.registryType).toBe('registry:block');
      expect(item!.installUrl).toBe(`${SITE_ORIGIN}/r/${blockEntry.name}.json`);
      expect(item!.dependencies).toEqual(blockEntry.dependencies ?? []);
      expect(item!.registryDependencies).toEqual(blockEntry.registryDependencies ?? []);
      expect(item!.files).toEqual((blockEntry.files ?? []).map((file) => file.path));
      expect(item!.examples.length).toBeGreaterThanOrEqual(2);
      expect(item!.scope).toBe(KIT_BLOCK_SLUGS.has(blockEntry.name) ? 'kit' : 'module');
      expect(item!.previewMode).toBe(
        KIT_BLOCK_SLUGS.has(blockEntry.name) ? 'iframe-always' : 'container',
      );
    }
  });

  it('documents upgraded DocsLayout props and all 16 bundled files in blocks/docs metadata', () => {
    const docsBlock = getBlockBySlug('docs');
    expect(docsBlock).toBeDefined();

    const docsLayoutApi = docsBlock!.apis.find((api) => api.name === 'DocsLayout');
    expect(docsLayoutApi).toBeDefined();

    const documentedPropNames = new Set(docsLayoutApi!.props.map((prop) => prop.name));
    for (const requiredProp of [
      'headerActions',
      'prose',
      'contentWidth',
      'mobileNavOpen',
      'onMobileNavOpenChange',
      'hideMobileBar',
    ]) {
      expect(documentedPropNames.has(requiredProp)).toBe(true);
    }

    expect(docsBlock!.bundledModules).toHaveLength(16);
    expect(docsBlock!.bundledModules).toEqual(docsBlock!.files);
  });

  it('defines 165 canonical prerender routes and 85 markdown routes with deterministic mapping', () => {
    expect(SITE_ORIGIN).toBe('https://rubric.judexlabs.com');
    expect(ALL_PRERENDER_ROUTES).toHaveLength(165);
    expect(new Set(ALL_PRERENDER_ROUTES).size).toBe(165);
    for (const route of ALL_PRERENDER_ROUTES) {
      expect(route.startsWith('/')).toBe(true);
      expect(route === '/' || !route.endsWith('/')).toBe(true);
    }

    expect(ALL_MARKDOWN_ROUTES).toHaveLength(85);
    expect(new Set(ALL_MARKDOWN_ROUTES).size).toBe(85);
    expect(ALL_MARKDOWN_ROUTES.every((route) => !route.startsWith('/preview/'))).toBe(true);
    expect(ALL_MARKDOWN_ROUTES.includes('/404')).toBe(false);

    expect(getMarkdownPathForRoute('/')).toBe('/index.md');
    expect(getMarkdownPathForRoute('/components/button')).toBe('/components/button.md');
    expect(getMarkdownPathForRoute('/components/button/')).toBe('/components/button.md');
    expect(getMarkdownPathForRoute('/blocks/docs')).toBe('/blocks/docs.md');
    expect(getMarkdownPathForRoute('/icons')).toBe('/icons.md');
    expect(getMarkdownPathForRoute('/preview/button')).toBeNull();
    expect(getMarkdownPathForRoute('/404')).toBeNull();
    expect(getMarkdownPathForRoute('/unknown')).toBeNull();
  });

  it('covers every semantic color token from registry.json with exact Neutral and Paper values', () => {
    const manifest = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) as RegistryManifest;
    const styleItem = manifest.items.find((item) => item.name === 'style');
    const paperItem = manifest.items.find((item) => item.name === 'theme-paper');

    expect(styleItem?.cssVars).toBeDefined();
    expect(paperItem?.cssVars).toBeDefined();

    const styleLight = styleItem?.cssVars?.light ?? {};
    const styleDark = styleItem?.cssVars?.dark ?? {};
    const paperLight = paperItem?.cssVars?.light ?? {};
    const paperDark = paperItem?.cssVars?.dark ?? {};

    const expectedTokenNames = Object.keys(styleLight).filter(
      (key) => key !== 'radius' && !key.startsWith('control-h-'),
    );

    expect(COLOR_TOKENS.map((token) => token.token)).toEqual(expectedTokenNames);

    for (const token of COLOR_TOKENS) {
      expect(token.neutralLight).toBe(styleLight[token.token]);
      expect(token.neutralDark).toBe(styleDark[token.token]);
      expect(token.paperLight).toBe(paperLight[token.token] ?? styleLight[token.token]);
      expect(token.paperDark).toBe(paperDark[token.token] ?? styleDark[token.token]);
    }
  });

  it('exports complete density, motion, responsive, and forbidden pattern specs', () => {
    expect(DENSITY_TOKENS.length).toBeGreaterThanOrEqual(8);
    expect(MOTION_SPECS.map((spec) => spec.name)).toEqual([
      'snappy',
      'tactile',
      'sheet',
      'fade',
      'exit',
      'glide',
    ]);
    expect(RESPONSIVE_RULES.length).toBeGreaterThanOrEqual(5);
    expect(FORBIDDEN_PATTERNS.length).toBeGreaterThanOrEqual(10);
  });
});
