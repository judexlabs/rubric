import type { ReactElement } from 'react';
import { CALLOUT_DEMO } from './blocks/callout';
import { CODE_BLOCK_DEMO } from './blocks/code-block';
import { COPY_BUTTON_DEMO } from './blocks/copy-button';
import { DOCS_DEMO } from './blocks/docs';
import { LIVE_CODE_BLOCK_DEMO } from './blocks/live-code-block';
import { ALERT_DEMO } from './components/alert';
import { BADGE_DEMO } from './components/badge';
import { BUTTON_DEMO } from './components/button';
import { CARD_DEMO } from './components/card';
import { COLLAPSIBLE_DEMO } from './components/collapsible';
import { DIALOG_DEMO } from './components/dialog';
import { DROPDOWN_MENU_DEMO } from './components/dropdown-menu';
import { INPUT_DEMO } from './components/input';
import { KBD_DEMO } from './components/kbd';
import { POPOVER_DEMO } from './components/popover';
import { RADIO_GROUP_DEMO } from './components/radio-group';
import { SCROLL_AREA_DEMO } from './components/scroll-area';
import { SEPARATOR_DEMO } from './components/separator';
import { SHEET_DEMO } from './components/sheet';
import { SKELETON_DEMO } from './components/skeleton';
import { SWITCH_DEMO } from './components/switch';
import { TABLE_DEMO } from './components/table';
import { TABS_DEMO } from './components/tabs';
import { TEXTAREA_DEMO } from './components/textarea';
import { TOOLTIP_DEMO } from './components/tooltip';

export type DemoVariantRenderer = () => ReactElement;

interface DemoEntry {
  readonly primary: DemoVariantRenderer;
  readonly examples: readonly DemoVariantRenderer[];
}

const DEMO_REGISTRY: Readonly<Record<string, DemoEntry>> = {
  alert: ALERT_DEMO,
  badge: BADGE_DEMO,
  button: BUTTON_DEMO,
  card: CARD_DEMO,
  collapsible: COLLAPSIBLE_DEMO,
  dialog: DIALOG_DEMO,
  'dropdown-menu': DROPDOWN_MENU_DEMO,
  input: INPUT_DEMO,
  kbd: KBD_DEMO,
  popover: POPOVER_DEMO,
  'radio-group': RADIO_GROUP_DEMO,
  'scroll-area': SCROLL_AREA_DEMO,
  separator: SEPARATOR_DEMO,
  sheet: SHEET_DEMO,
  skeleton: SKELETON_DEMO,
  switch: SWITCH_DEMO,
  table: TABLE_DEMO,
  tabs: TABS_DEMO,
  textarea: TEXTAREA_DEMO,
  tooltip: TOOLTIP_DEMO,
  docs: DOCS_DEMO,
  callout: CALLOUT_DEMO,
  'copy-button': COPY_BUTTON_DEMO,
  'code-block': CODE_BLOCK_DEMO,
  'live-code-block': LIVE_CODE_BLOCK_DEMO,
};

export const DEMO_SLUGS: readonly string[] = Object.keys(DEMO_REGISTRY);

export function getDemoEntry(slug: string): DemoEntry | undefined {
  return DEMO_REGISTRY[slug];
}
