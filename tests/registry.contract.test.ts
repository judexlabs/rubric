import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

interface RegistryFileEntry {
  readonly path: string;
  readonly type: string;
  readonly content?: string;
}

interface RegistryItem {
  readonly name: string;
  readonly type: string;
  readonly files?: readonly RegistryFileEntry[];
}

interface RegistryManifest {
  readonly name: string;
  readonly homepage?: string;
  readonly items: readonly RegistryItem[];
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_OUT_DIR = path.join(REPO_ROOT, 'app', 'public', 'r');
const REGISTRY_MANIFEST_PATH = path.join(REGISTRY_OUT_DIR, 'registry.json');
const LLMS_TXT_PATH = path.join(REPO_ROOT, 'llms.txt');

const EXPECTED_CORE_ITEMS = [
  'style',
  'theme-paper',
  'utils',
  'motion',
  'motion-primitives',
  'icon-motion',
  'theme',
  'use-mobile',
  'code-tokens',
  'highlight',
  'rehype-code',
  'callout',
  'copy-button',
  'code-block',
  'live-code-block',
  'docs',
  'sidebar',
  'data-table',
  'icons-lucide',
] as const;

const EXPECTED_UI_ITEMS = [
  'accordion',
  'alert',
  'alert-dialog',
  'aspect-ratio',
  'attachment',
  'avatar',
  'badge',
  'banner',
  'breadcrumb',
  'bubble',
  'button',
  'button-group',
  'calendar',
  'card',
  'carousel',
  'chart',
  'checkbox',
  'citation',
  'collapsible',
  'combobox',
  'command',
  'composer',
  'context-menu',
  'date-picker',
  'dialog',
  'drawer',
  'dropdown-menu',
  'empty',
  'field',
  'filter-menu',
  'hover-card',
  'input',
  'input-group',
  'input-otp',
  'item',
  'kbd',
  'label',
  'marker',
  'menubar',
  'message',
  'message-actions',
  'message-scroller',
  'model-picker',
  'navigation-menu',
  'number-field',
  'pagination',
  'popover',
  'progress',
  'questionnaire',
  'radio-group',
  'resizable',
  'scroll-area',
  'segmented-control',
  'select',
  'separator',
  'sheet',
  'skeleton',
  'slider',
  'spinner',
  'status-pill',
  'stepper',
  'switch',
  'table',
  'tabs',
  'textarea',
  'thinking',
  'toast',
  'toggle',
  'toggle-group',
  'tool-call',
  'tooltip',
  'trace',
] as const;

function readJson<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

describe('registry contracts', () => {
  it('lists style, theme-paper, libs, all 72 ui items, and blocks in app/public/r/registry.json', () => {
    expect(fs.existsSync(REGISTRY_MANIFEST_PATH)).toBe(true);

    const manifest = readJson<RegistryManifest>(REGISTRY_MANIFEST_PATH);
    expect(manifest.name).toBe('rubric');
    expect(manifest.homepage).toBe('https://rubric.judexlabs.com');

    const itemNames = new Set(manifest.items.map((item) => item.name));
    for (const expectedName of EXPECTED_CORE_ITEMS) {
      expect(itemNames.has(expectedName)).toBe(true);
    }

    const uiItemNames = manifest.items
      .filter((item) => item.type === 'registry:ui')
      .map((item) => item.name)
      .toSorted();

    expect(uiItemNames).toEqual([...EXPECTED_UI_ITEMS].toSorted());
  });

  it('builds valid item JSON files with non-empty file contents for every manifest item', () => {
    const manifest = readJson<RegistryManifest>(REGISTRY_MANIFEST_PATH);
    expect(manifest.items.length).toBeGreaterThanOrEqual(
      EXPECTED_CORE_ITEMS.length + EXPECTED_UI_ITEMS.length,
    );

    const fileBackedItems = manifest.items.filter((item) => (item.files?.length ?? 0) > 0);
    expect(fileBackedItems).toHaveLength(120);

    const iconItems = manifest.items.filter(
      (item) => item.name.startsWith('icon-') && item.name !== 'icon-motion',
    );
    expect(iconItems).toHaveLength(32);
    for (const iconItem of iconItems) {
      expect(iconItem.type).toBe('registry:component');
    }

    const bundle = manifest.items.find((item) => item.name === 'icons-lucide') as
      | (RegistryItem & { readonly registryDependencies?: readonly string[] })
      | undefined;
    expect(bundle).toBeDefined();
    expect(bundle?.type).toBe('registry:component');
    expect(bundle?.registryDependencies).toHaveLength(32);

    for (const item of manifest.items) {
      const itemPath = path.join(REGISTRY_OUT_DIR, `${item.name}.json`);
      expect(fs.existsSync(itemPath)).toBe(true);

      const compiled = readJson<RegistryItem>(itemPath);
      expect(compiled.name).toBe(item.name);
      expect(compiled.type).toBe(item.type);
    }

    for (const item of fileBackedItems) {
      const itemPath = path.join(REGISTRY_OUT_DIR, `${item.name}.json`);
      const compiled = readJson<RegistryItem>(itemPath);
      expect(compiled.files?.length).toBe(item.files?.length);

      for (const fileEntry of compiled.files ?? []) {
        expect(typeof fileEntry.content).toBe('string');
        expect(fileEntry.content?.trim().length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it('documents packages, ui primitives, tokens, forbidden patterns, and install URLs in llms.txt', () => {
    expect(fs.existsSync(LLMS_TXT_PATH)).toBe(true);

    const content = fs.readFileSync(LLMS_TXT_PATH, 'utf8');
    const lines = content.split('\n');
    expect(lines.length).toBeLessThan(150);

    expect(content).toContain('@rubric/style');
    expect(content).toContain('@rubric/theme-paper');
    expect(content).toContain('@rubric/docs');
    expect(content).toContain('https://rubric.judexlabs.com/r/');
    expect(content).toContain('RUBRIC_MOTION');
    expect(content).toContain('ThemeProvider');
    expect(content).toContain('tw-animate-css');
    expect(content).toContain('radix-ui');
    expect(content).toContain('transition-all');
    expect(content).toContain('dangerouslySetInnerHTML');

    for (const uiName of EXPECTED_UI_ITEMS) {
      expect(content).toContain(uiName);
    }
  });
});
