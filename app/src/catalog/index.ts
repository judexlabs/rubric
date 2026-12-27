import registryManifest from '../../../registry.json' with { type: 'json' };
import type { CatalogItemMeta, EnrichedCatalogItem } from './catalog-types.ts';
import { CALLOUT_META } from './meta/blocks/callout.ts';
import { CODE_BLOCK_META } from './meta/blocks/code-block.ts';
import { COPY_BUTTON_META } from './meta/blocks/copy-button.ts';
import { DOCS_META } from './meta/blocks/docs.ts';
import { LIVE_CODE_BLOCK_META } from './meta/blocks/live-code-block.ts';
import { ALERT_META } from './meta/components/alert.ts';
import { BADGE_META } from './meta/components/badge.ts';
import { BUTTON_META } from './meta/components/button.ts';
import { CARD_META } from './meta/components/card.ts';
import { COLLAPSIBLE_META } from './meta/components/collapsible.ts';
import { DIALOG_META } from './meta/components/dialog.ts';
import { DROPDOWN_MENU_META } from './meta/components/dropdown-menu.ts';
import { INPUT_META } from './meta/components/input.ts';
import { KBD_META } from './meta/components/kbd.ts';
import { POPOVER_META } from './meta/components/popover.ts';
import { RADIO_GROUP_META } from './meta/components/radio-group.ts';
import { SCROLL_AREA_META } from './meta/components/scroll-area.ts';
import { SEPARATOR_META } from './meta/components/separator.ts';
import { SHEET_META } from './meta/components/sheet.ts';
import { SKELETON_META } from './meta/components/skeleton.ts';
import { SWITCH_META } from './meta/components/switch.ts';
import { TABLE_META } from './meta/components/table.ts';
import { TABS_META } from './meta/components/tabs.ts';
import { TEXTAREA_META } from './meta/components/textarea.ts';
import { TOOLTIP_META } from './meta/components/tooltip.ts';

interface RegistryFileRecord {
  readonly path: string;
  readonly target?: string;
}

function resolveManualFileTarget(file: RegistryFileRecord): string {
  if (file.target !== undefined && file.target.length > 0) {
    return file.target;
  }
  return file.path
    .replace(/^registry\/default\/ui\//, 'components/ui/')
    .replace(/^registry\/default\/blocks\//, 'components/rubric/')
    .replace(/^registry\/default\/lib\//, 'lib/');
}

interface RegistryItemRecord {
  readonly name: string;
  readonly type: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly files?: readonly RegistryFileRecord[];
}

const REGISTRY_ORIGIN = 'https://rubric.judexlabs.com';

const RAW_COMPONENT_METAS: readonly CatalogItemMeta[] = [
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
  TABS_META,
  COLLAPSIBLE_META,
  DIALOG_META,
  SHEET_META,
  DROPDOWN_MENU_META,
  POPOVER_META,
  TOOLTIP_META,
];

const RAW_BLOCK_METAS: readonly CatalogItemMeta[] = [
  DOCS_META,
  CALLOUT_META,
  COPY_BUTTON_META,
  CODE_BLOCK_META,
  LIVE_CODE_BLOCK_META,
];

const REGISTRY_ITEMS_BY_NAME = new Map<string, RegistryItemRecord>(
  (registryManifest.items as readonly RegistryItemRecord[]).map((item) => [item.name, item]),
);

function enrichCatalogMeta(meta: CatalogItemMeta): EnrichedCatalogItem {
  const registryItem = REGISTRY_ITEMS_BY_NAME.get(meta.slug);
  if (registryItem === undefined) {
    throw new Error(`Catalog item "${meta.slug}" is missing from registry.json.`);
  }

  const expectedType = meta.kind === 'component' ? 'registry:ui' : 'registry:block';
  if (registryItem.type !== expectedType) {
    throw new Error(
      `Catalog item "${meta.slug}" expected registry type "${expectedType}" but found "${registryItem.type}".`,
    );
  }

  const fileRecords = registryItem.files ?? [];
  const manualFiles: { readonly path: string; readonly target: string }[] = fileRecords.map(
    (file) => ({
      path: file.path,
      target: resolveManualFileTarget(file),
    }),
  );

  return {
    ...meta,
    registryType: registryItem.type,
    installUrl: `${REGISTRY_ORIGIN}/r/${meta.slug}.json`,
    dependencies: [...(registryItem.dependencies ?? [])],
    registryDependencies: [...(registryItem.registryDependencies ?? [])],
    files: fileRecords.map((file) => file.path),
    manualFiles,
  };
}

function assertCompleteRegistryCoverage(items: readonly EnrichedCatalogItem[]): void {
  const catalogSlugs = new Set(items.map((item) => item.slug));
  for (const item of registryManifest.items as readonly RegistryItemRecord[]) {
    if (
      (item.type === 'registry:ui' || item.type === 'registry:block') &&
      !catalogSlugs.has(item.name)
    ) {
      throw new Error(
        `Registry item "${item.name}" (${item.type}) is missing from the catalog metadata registry.`,
      );
    }
  }
}

export const COMPONENT_ITEMS: readonly EnrichedCatalogItem[] =
  RAW_COMPONENT_METAS.map(enrichCatalogMeta);

export const BLOCK_ITEMS: readonly EnrichedCatalogItem[] = RAW_BLOCK_METAS.map(enrichCatalogMeta);

export const CATALOG_ITEMS: readonly EnrichedCatalogItem[] = [...COMPONENT_ITEMS, ...BLOCK_ITEMS];

assertCompleteRegistryCoverage(CATALOG_ITEMS);

const COMPONENT_BY_SLUG = new Map<string, EnrichedCatalogItem>(
  COMPONENT_ITEMS.map((item) => [item.slug, item]),
);

const BLOCK_BY_SLUG = new Map<string, EnrichedCatalogItem>(
  BLOCK_ITEMS.map((item) => [item.slug, item]),
);

const CATALOG_BY_SLUG = new Map<string, EnrichedCatalogItem>(
  CATALOG_ITEMS.map((item) => [item.slug, item]),
);

export function getComponentBySlug(slug: string): EnrichedCatalogItem | undefined {
  return COMPONENT_BY_SLUG.get(slug);
}

export function getBlockBySlug(slug: string): EnrichedCatalogItem | undefined {
  return BLOCK_BY_SLUG.get(slug);
}

export function getCatalogItemBySlug(slug: string): EnrichedCatalogItem | undefined {
  return CATALOG_BY_SLUG.get(slug);
}
