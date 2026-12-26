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
import { ALERT_META } from '../app/src/catalog/meta/components/alert.ts';
import { BADGE_META } from '../app/src/catalog/meta/components/badge.ts';
import { BUTTON_META } from '../app/src/catalog/meta/components/button.ts';
import { CARD_META } from '../app/src/catalog/meta/components/card.ts';
import { INPUT_META } from '../app/src/catalog/meta/components/input.ts';
import { KBD_META } from '../app/src/catalog/meta/components/kbd.ts';
import { RADIO_GROUP_META } from '../app/src/catalog/meta/components/radio-group.ts';
import { SCROLL_AREA_META } from '../app/src/catalog/meta/components/scroll-area.ts';
import { SEPARATOR_META } from '../app/src/catalog/meta/components/separator.ts';
import { SKELETON_META } from '../app/src/catalog/meta/components/skeleton.ts';
import { SWITCH_META } from '../app/src/catalog/meta/components/switch.ts';
import { TABLE_META } from '../app/src/catalog/meta/components/table.ts';
import { TEXTAREA_META } from '../app/src/catalog/meta/components/textarea.ts';
import { validateCatalogItemMeta } from '../app/src/catalog/schema.ts';

interface RegistryStyleCssVars {
  readonly light: Readonly<Record<string, string>>;
  readonly dark: Readonly<Record<string, string>>;
}

interface RegistryItem {
  readonly name: string;
  readonly cssVars?: RegistryStyleCssVars;
}

interface RegistryManifest {
  readonly items: readonly RegistryItem[];
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const UI_DIR = path.join(REPO_ROOT, 'registry', 'default', 'ui');

const FIRST_THIRTEEN_META: readonly CatalogItemMeta[] = [
  BUTTON_META,
  BADGE_META,
  ALERT_META,
  SKELETON_META,
  KBD_META,
  INPUT_META,
  TEXTAREA_META,
  SWITCH_META,
  RADIO_GROUP_META,
  CARD_META,
  SEPARATOR_META,
  TABLE_META,
  SCROLL_AREA_META,
];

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

describe('catalog schema and first 13 atomic component specs', () => {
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

  it('validates all 13 atomic component metadata modules and matches every UI export', () => {
    const validGroupIds = new Set<string>(COMPONENT_GROUPS.map((group) => group.id));
    expect(COMPONENT_GROUPS).toHaveLength(5);
    expect(BLOCK_SCENES).toHaveLength(1);

    for (const meta of FIRST_THIRTEEN_META) {
      expect(validateCatalogItemMeta(meta)).toEqual([]);
      expect(meta.kind).toBe('component');
      expect(validGroupIds.has(meta.group)).toBe(true);
      expect(meta.examples.length).toBeGreaterThanOrEqual(2);

      const uiFile = path.join(UI_DIR, `${meta.slug}.tsx`);
      expect(fs.existsSync(uiFile)).toBe(true);

      const expectedExports = readRuntimeExports(uiFile);
      const documentedExports = meta.apis.map((api) => api.name).toSorted();
      expect(documentedExports).toEqual(expectedExports);
    }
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
    expect(MOTION_SPECS.map((spec) => spec.name)).toEqual(['snappy', 'tactile', 'sheet', 'fade']);
    expect(RESPONSIVE_RULES.length).toBeGreaterThanOrEqual(5);
    expect(FORBIDDEN_PATTERNS.length).toBeGreaterThanOrEqual(10);
  });
});
