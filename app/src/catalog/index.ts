import registryManifest from '../../../registry.json' with { type: 'json' };
import type { CatalogItemMeta, EnrichedCatalogItem } from './catalog-types.ts';
import { CALLOUT_META } from './meta/blocks/callout.ts';
import { CODE_BLOCK_META } from './meta/blocks/code-block.ts';
import { COPY_BUTTON_META } from './meta/blocks/copy-button.ts';
import { DATA_TABLE_META } from './meta/blocks/data-table.ts';
import { DOCS_META } from './meta/blocks/docs.ts';
import { LIVE_CODE_BLOCK_META } from './meta/blocks/live-code-block.ts';
import { SIDEBAR_META } from './meta/blocks/sidebar.ts';
import { ACCORDION_META } from './meta/components/accordion.ts';
import { ALERT_META } from './meta/components/alert.ts';
import { ALERT_DIALOG_META } from './meta/components/alert-dialog.ts';
import { ASPECT_RATIO_META } from './meta/components/aspect-ratio.ts';
import { ATTACHMENT_META } from './meta/components/attachment.ts';
import { AVATAR_META } from './meta/components/avatar.ts';
import { BADGE_META } from './meta/components/badge.ts';
import { BANNER_META } from './meta/components/banner.ts';
import { BREADCRUMB_META } from './meta/components/breadcrumb.ts';
import { BUBBLE_META } from './meta/components/bubble.ts';
import { BUTTON_META } from './meta/components/button.ts';
import { BUTTON_GROUP_META } from './meta/components/button-group.ts';
import { CALENDAR_META } from './meta/components/calendar.ts';
import { CARD_META } from './meta/components/card.ts';
import { CAROUSEL_META } from './meta/components/carousel.ts';
import { CHART_META } from './meta/components/chart.ts';
import { CHECKBOX_META } from './meta/components/checkbox.ts';
import { CITATION_META } from './meta/components/citation.ts';
import { COLLAPSIBLE_META } from './meta/components/collapsible.ts';
import { COMBOBOX_META } from './meta/components/combobox.ts';
import { COMMAND_META } from './meta/components/command.ts';
import { COMPOSER_META } from './meta/components/composer.ts';
import { CONTEXT_MENU_META } from './meta/components/context-menu.ts';
import { DATE_PICKER_META } from './meta/components/date-picker.ts';
import { DIALOG_META } from './meta/components/dialog.ts';
import { DRAWER_META } from './meta/components/drawer.ts';
import { DROPDOWN_MENU_META } from './meta/components/dropdown-menu.ts';
import { EMPTY_META } from './meta/components/empty.ts';
import { FIELD_META } from './meta/components/field.ts';
import { FILTER_MENU_META } from './meta/components/filter-menu.ts';
import { HOVER_CARD_META } from './meta/components/hover-card.ts';
import { INPUT_META } from './meta/components/input.ts';
import { INPUT_GROUP_META } from './meta/components/input-group.ts';
import { INPUT_OTP_META } from './meta/components/input-otp.ts';
import { ITEM_META } from './meta/components/item.ts';
import { KBD_META } from './meta/components/kbd.ts';
import { LABEL_META } from './meta/components/label.ts';
import { MARKER_META } from './meta/components/marker.ts';
import { MENUBAR_META } from './meta/components/menubar.ts';
import { MESSAGE_META } from './meta/components/message.ts';
import { MESSAGE_ACTIONS_META } from './meta/components/message-actions.ts';
import { MESSAGE_SCROLLER_META } from './meta/components/message-scroller.ts';
import { MODEL_PICKER_META } from './meta/components/model-picker.ts';
import { NAVIGATION_MENU_META } from './meta/components/navigation-menu.ts';
import { NUMBER_FIELD_META } from './meta/components/number-field.ts';
import { PAGINATION_META } from './meta/components/pagination.ts';
import { POPOVER_META } from './meta/components/popover.ts';
import { PROGRESS_META } from './meta/components/progress.ts';
import { QUESTIONNAIRE_META } from './meta/components/questionnaire.ts';
import { RADIO_GROUP_META } from './meta/components/radio-group.ts';
import { RESIZABLE_META } from './meta/components/resizable.ts';
import { SCROLL_AREA_META } from './meta/components/scroll-area.ts';
import { SEGMENTED_CONTROL_META } from './meta/components/segmented-control.ts';
import { SELECT_META } from './meta/components/select.ts';
import { SEPARATOR_META } from './meta/components/separator.ts';
import { SHEET_META } from './meta/components/sheet.ts';
import { SKELETON_META } from './meta/components/skeleton.ts';
import { SLIDER_META } from './meta/components/slider.ts';
import { SPINNER_META } from './meta/components/spinner.ts';
import { STATUS_PILL_META } from './meta/components/status-pill.ts';
import { STEPPER_META } from './meta/components/stepper.ts';
import { SWITCH_META } from './meta/components/switch.ts';
import { TABLE_META } from './meta/components/table.ts';
import { TABS_META } from './meta/components/tabs.ts';
import { TEXTAREA_META } from './meta/components/textarea.ts';
import { THINKING_META } from './meta/components/thinking.ts';
import { TOAST_META } from './meta/components/toast.ts';
import { TOGGLE_META } from './meta/components/toggle.ts';
import { TOGGLE_GROUP_META } from './meta/components/toggle-group.ts';
import { TOOL_CALL_META } from './meta/components/tool-call.ts';
import { TOOLTIP_META } from './meta/components/tooltip.ts';
import { TRACE_META } from './meta/components/trace.ts';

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
  BUTTON_GROUP_META,
  BADGE_META,
  ALERT_META,
  BANNER_META,
  EMPTY_META,
  SKELETON_META,
  SPINNER_META,
  PROGRESS_META,
  TOAST_META,
  TOGGLE_META,
  TOGGLE_GROUP_META,
  KBD_META,
  LABEL_META,
  FIELD_META,
  INPUT_META,
  INPUT_GROUP_META,
  INPUT_OTP_META,
  TEXTAREA_META,
  NUMBER_FIELD_META,
  FILTER_MENU_META,
  SELECT_META,
  COMBOBOX_META,
  CHECKBOX_META,
  SLIDER_META,
  SWITCH_META,
  RADIO_GROUP_META,
  CALENDAR_META,
  DATE_PICKER_META,
  CARD_META,
  ASPECT_RATIO_META,
  AVATAR_META,
  CAROUSEL_META,
  CHART_META,
  ITEM_META,
  RESIZABLE_META,
  SEPARATOR_META,
  TABLE_META,
  SCROLL_AREA_META,
  TABS_META,
  SEGMENTED_CONTROL_META,
  STEPPER_META,
  ACCORDION_META,
  BREADCRUMB_META,
  MENUBAR_META,
  NAVIGATION_MENU_META,
  PAGINATION_META,
  COLLAPSIBLE_META,
  DIALOG_META,
  ALERT_DIALOG_META,
  SHEET_META,
  DRAWER_META,
  COMMAND_META,
  DROPDOWN_MENU_META,
  CONTEXT_MENU_META,
  POPOVER_META,
  HOVER_CARD_META,
  TOOLTIP_META,
  ATTACHMENT_META,
  BUBBLE_META,
  CITATION_META,
  COMPOSER_META,
  MARKER_META,
  MESSAGE_META,
  MESSAGE_ACTIONS_META,
  MESSAGE_SCROLLER_META,
  MODEL_PICKER_META,
  QUESTIONNAIRE_META,
  STATUS_PILL_META,
  THINKING_META,
  TOOL_CALL_META,
  TRACE_META,
];

const RAW_BLOCK_METAS: readonly CatalogItemMeta[] = [
  DOCS_META,
  CALLOUT_META,
  COPY_BUTTON_META,
  CODE_BLOCK_META,
  LIVE_CODE_BLOCK_META,
  SIDEBAR_META,
  DATA_TABLE_META,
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
